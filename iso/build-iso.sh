#!/usr/bin/env bash
# Build the AEGIS live ISO (BIOS + UEFI, read-only, offline, browser kiosk).
#
# Run from a clean clone on x86_64 Linux:
#   bash iso/build-iso.sh
#
# Output:
#   dist/AEGIS-live-v1.0.iso
#   dist/AEGIS-live-v1.0.iso.sha256
#
# What the script does:
#   1. Downloads Alpine Linux v3.22 packages with apk-tools-static and makes a
#      root filesystem: kernel, Xorg, Openbox, Chromium, fonts, PulseAudio,
#      udev, and the AEGIS app under /opt/aegis (read-only at runtime).
#   2. Adds the kiosk scripts and Openbox keys/menu from iso/overlay/.
#   3. Builds a small initramfs (BusyBox + storage modules) that finds the ISO
#      filesystem on CD-ROM or USB and mounts the SquashFS root read-only.
#   4. Packs the root with mksquashfs (xz) and writes a hybrid BIOS + UEFI ISO
#      with grub-mkimage, mtools and xorriso.
#
# Requirements: x86_64 Linux, network while building (not at run time),
# root or unprivileged user namespaces (`unshare -r`), about 4 GB free disk.
# Build tools needed: xorriso, squashfs-tools, mtools, grub-pc-bin,
# grub-efi-amd64-bin, grub-common, grub2-common, cpio, gzip, awk, curl, tar.
# On Debian/Ubuntu the script can fetch missing tools with apt-get download
# (no root needed) if they are not installed.
#
# Environment overrides:
#   AEGIS_ISO_WORK=/path      work directory (default: iso/work)
#   AEGIS_ROOTFS=/path        rootfs directory (default: $WORK/rootfs)
#   AEGIS_REUSE_ROOTFS=1      keep an existing rootfs (skip package download)
#   AEGIS_ISO_TOOLS=/path     directory with usr/bin/xorriso etc. (already
#                             extracted Debian/Ubuntu packages)

set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO="$(cd "$HERE/.." && pwd)"
WORK="${AEGIS_ISO_WORK:-$HERE/work}"
ROOTFS="${AEGIS_ROOTFS:-$WORK/rootfs}"
OUTDIR="$REPO/dist"
ISO="$OUTDIR/AEGIS-live-v1.0.iso"
VERSION="1.0"

ALPINE_BRANCH="v3.22"
ALPINE_MAIN="https://dl-cdn.alpinelinux.org/alpine/$ALPINE_BRANCH/main"
ALPINE_COMMUNITY="https://dl-cdn.alpinelinux.org/alpine/$ALPINE_BRANCH/community"

# Packages installed in the live root (dependencies are added by apk).
PKGS=(
    alpine-base
    chromium
    xorg-server
    xinit
    openbox
    xf86-input-libinput
    xf86-video-vesa
    xf86-video-fbdev
    xmessage
    xset
    eudev
    kmod
    dbus
    pulseaudio
    gsettings-desktop-schemas
    shared-mime-info
    font-dejavu
    font-liberation
    linux-lts
)

# Modules loaded by the initramfs to find and read the boot medium.
BOOT_MODULES=(
    isofs loop squashfs cdrom sr_mod
    ata_piix ahci sd_mod
    usb-storage uas xhci-pci ehci-pci ohci-pci uhci-hcd
    nvme virtio_blk virtio_pci virtio_scsi
)

log() { printf '\n== %s\n' "$*"; }
die() { printf 'build-iso: %s\n' "$*" >&2; exit 1; }

as_root() {
    if [ "$(id -u)" -eq 0 ]; then
        "$@"
    elif unshare -r true 2>/dev/null; then
        unshare -r "$@"
    else
        die "need root or unprivileged user namespaces (unshare -r) for apk/chroot"
    fi
}

# The GitHub repository does not hold the large app files (the GitHub app tool
# limit is about 70 KB per file); they are in dist/AEGIS-offline-v1.0.zip. Stop
# with a clear message instead of building an image with a broken app.
require_app_files() {
    local missing=() f
    for f in \
        index.html \
        assets/css/aegis.css \
        assets/js/core.js \
        data/protocols.js \
        data/food.js \
        data/wiki.js \
        data/radio.js \
        data/maps/world.js \
        vendor/leaflet/leaflet.js \
        vendor/leaflet/leaflet.css; do
        [ -f "$REPO/aegis/$f" ] || missing+=("aegis/$f")
    done
    if [ "${#missing[@]}" -gt 0 ]; then
        {
            printf 'build-iso: the aegis/ folder is incomplete. Missing:\n'
            printf '  %s\n' "${missing[@]}"
            printf 'The GitHub repository does not hold the large app files (file size limit).\n'
            printf 'Download dist/AEGIS-offline-v1.0.zip (see DOWNLOAD.md), unpack its aegis/\n'
            printf 'folder into this repository (replacing aegis/), then run: bash iso/build-iso.sh\n'
        } >&2
        exit 1
    fi
}

bootstrap_tools() {
    TOOLS="${AEGIS_ISO_TOOLS:-}"
    local have_tools=0
    if [ -n "$TOOLS" ] && [ -x "$TOOLS/usr/bin/xorriso" ]; then
        have_tools=1
    elif command -v xorriso >/dev/null 2>&1 && command -v mksquashfs >/dev/null 2>&1 \
         && command -v grub-mkimage >/dev/null 2>&1 && command -v mformat >/dev/null 2>&1 \
         && command -v mcopy >/dev/null 2>&1; then
        TOOLS=""
        have_tools=1
    fi

    if [ "$have_tools" -eq 0 ]; then
        TOOLS="$WORK/apt-tools"
        if [ ! -x "$TOOLS/usr/bin/xorriso" ] || [ ! -x "$TOOLS/usr/bin/mksquashfs" ] \
           || [ ! -x "$TOOLS/usr/bin/grub-mkimage" ] || [ ! -x "$TOOLS/usr/bin/mcopy" ] \
           || [ ! -d "$TOOLS/usr/lib/grub/i386-pc" ] || [ ! -d "$TOOLS/usr/lib/grub/x86_64-efi" ]; then
            command -v apt-get >/dev/null 2>&1 || die "missing build tools; install xorriso squashfs-tools mtools grub-pc-bin grub-efi-amd64-bin"
            command -v dpkg-deb >/dev/null 2>&1 || die "dpkg-deb is needed to unpack build tools"
            command -v curl >/dev/null 2>&1 || die "curl is needed to fetch build tools"
            local id codename base sections sec prefix listname
            id="$(. /etc/os-release && echo "${ID:-ubuntu}")"
            codename="$(. /etc/os-release && echo "${VERSION_CODENAME:-noble}")"
            if [ "$id" = "debian" ]; then
                base="http://deb.debian.org/debian"; sections="main"
            else
                base="http://archive.ubuntu.com/ubuntu"; sections="main universe"
            fi
            prefix="$(printf '%s' "$base" | sed 's#^https\?://##; s#/#_#g')"
            mkdir -p "$WORK/apt/lists/partial" "$WORK/apt/cache/archives/partial" "$TOOLS"
            for sec in $sections; do
                listname="${prefix}_dists_${codename}_${sec}_binary-amd64_Packages"
                if [ ! -s "$WORK/apt/lists/$listname" ]; then
                    log "Fetching apt package list: $sec"
                    curl -fsSL "$base/dists/$codename/$sec/binary-amd64/Packages.gz" \
                        | gzip -dc > "$WORK/apt/lists/$listname"
                fi
            done
            printf 'deb %s %s %s\n' "$base" "$codename" "$sections" > "$WORK/apt/sources.list"
            log "Downloading build tools with apt-get (no root)"
            apt-get -y --allow-unauthenticated \
                -o Dir::State::Lists="$WORK/apt/lists" \
                -o Dir::Etc::sourcelist="$WORK/apt/sources.list" \
                -o Dir::Etc::sourceparts=- \
                -o Dir::Cache="$WORK/apt/cache" \
                -o Debug::NoLocking=1 \
                --download-only --reinstall install \
                xorriso squashfs-tools mtools grub-common grub2-common \
                grub-pc-bin grub-efi-amd64-bin cpio \
                >> "$WORK/apt-download.log" 2>&1 \
                || die "apt-get download failed; see $WORK/apt-download.log"
            local f
            for f in "$WORK"/apt/cache/archives/*.deb; do
                dpkg-deb -x "$f" "$TOOLS"
            done
        fi
    fi

    if [ -n "$TOOLS" ]; then
        export PATH="$TOOLS/usr/bin:$TOOLS/usr/sbin:$PATH"
        export LD_LIBRARY_PATH="$TOOLS/usr/lib/x86_64-linux-gnu:$TOOLS/lib/x86_64-linux-gnu${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
    fi
    for t in xorriso mksquashfs grub-mkimage mformat mcopy mmd cpio gzip awk; do
        command -v "$t" >/dev/null 2>&1 || die "required tool not found: $t"
    done
}

build_rootfs() {
    log "Building Alpine $ALPINE_BRANCH root filesystem"
    rm -rf "$WORK/rootfs-tools"
    mkdir -p "$WORK/rootfs-tools"
    local apk_file apk
    apk_file="$(curl -fsSL "$ALPINE_MAIN/x86_64/" | grep -oE 'apk-tools-static-[0-9][^"]*\.apk' | head -n 1)"
    [ -n "$apk_file" ] || die "could not find apk-tools-static"
    curl -fsSL -o "$WORK/rootfs-tools/apk.apk" "$ALPINE_MAIN/x86_64/$apk_file"
    tar -xzf "$WORK/rootfs-tools/apk.apk" -C "$WORK/rootfs-tools" 2>/dev/null || true
    apk="$WORK/rootfs-tools/sbin/apk.static"
    chmod +x "$apk"

    rm -rf "$ROOTFS"
    mkdir -p "$ROOTFS"/{etc/apk,proc,sys,dev,tmp,run,root,home,mnt,media,opt}
    printf '%s\n%s\n' "$ALPINE_MAIN" "$ALPINE_COMMUNITY" > "$ROOTFS/etc/apk/repositories"

    log "Fetching and unpacking packages (about 450 MB download)"
    as_root "$apk" --root "$ROOTFS" --initdb --arch x86_64 --allow-untrusted \
        --no-scripts add busybox musl
    as_root "$apk" --root "$ROOTFS" --arch x86_64 --allow-untrusted \
        --no-scripts add "${PKGS[@]}"

    # Install BusyBox applet links and run the cache builders that package
    # install scripts would normally run. GTK needs them to open the file
    # chooser when saving a printed PDF: schemas (Settings.FileChooser),
    # gdk-pixbuf loaders (icons) and the shared MIME database.
    as_root chroot "$ROOTFS" /bin/busybox --install -s >/dev/null 2>&1 || true
    as_root chroot "$ROOTFS" /bin/sh -c '
        [ -d /usr/share/glib-2.0/schemas ] && /usr/bin/glib-compile-schemas /usr/share/glib-2.0/schemas >/dev/null 2>&1 || true
        [ -x /usr/bin/gdk-pixbuf-query-loaders ] && /usr/bin/gdk-pixbuf-query-loaders --update-cache >/dev/null 2>&1 || true
        [ -x /usr/bin/update-mime-database ] && [ -d /usr/share/mime/packages ] && /usr/bin/update-mime-database /usr/share/mime >/dev/null 2>&1 || true
        [ -x /usr/bin/mkfontdir ] && [ -d /usr/share/fonts/misc ] && /usr/bin/mkfontdir /usr/share/fonts/misc >/dev/null 2>&1 || true
    ' || true
    # Drop the 590 MB of optional device firmware (Wi-Fi/GPU firmware is not
    # needed and inflates the image).
    rm -rf "$ROOTFS"/lib/firmware/*
    chmod 1777 "$ROOTFS/tmp"
}

inject_live_files() {
    log "Installing AEGIS app and kiosk files"
    cp -a "$HERE/overlay/." "$ROOTFS/"
    chmod 755 "$ROOTFS/sbin/aegis-init" \
        "$ROOTFS/usr/local/bin/aegis-session" \
        "$ROOTFS/usr/local/bin/aegis-close" \
        "$ROOTFS/usr/local/bin/aegis-restart" \
        "$ROOTFS/usr/local/bin/aegis-shutdown" \
        "$ROOTFS/usr/local/bin/aegis-reboot"

    chmod -R u+w "$ROOTFS/opt/aegis" 2>/dev/null || true
    rm -rf "$ROOTFS/opt/aegis"
    mkdir -p "$ROOTFS/opt/aegis"
    cp -a "$REPO/aegis/." "$ROOTFS/opt/aegis/"
    chmod -R a-w "$ROOTFS/opt/aegis"

    # Make sure the image build (often run as a normal user) can read every
    # file, including setuid helpers such as /bin/bbsuid.
    find "$ROOTFS" -type f ! -readable -exec chmod u+r {} + 2>/dev/null || true

    mkdir -p "$ROOTFS"/{tmp,run,home/aegis/Downloads,var/log,var/lib/xkb,media,mnt,proc,sys,dev}
    chmod 1777 "$ROOTFS/tmp"

    {
        printf 'AEGIS live image v%s\n' "$VERSION"
        printf 'Base: Alpine Linux %s\n' "$ALPINE_BRANCH"
        printf 'Built (UTC): %s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
        printf 'App files: %s\n' "$(find "$ROOTFS/opt/aegis" -type f | wc -l)"
    } > "$ROOTFS/etc/aegis-live-release"
}

build_initramfs() {
    local kver kernel initrd
    kver="$(ls "$ROOTFS/lib/modules" | head -n 1)"
    [ -n "$kver" ] || die "no kernel modules found in rootfs"
    kernel="$ROOTFS/boot/vmlinuz-lts"
    [ -f "$kernel" ] || kernel="$(ls "$ROOTFS"/boot/vmlinuz* | head -n 1)"

    log "Building initramfs for kernel $kver"
    as_root chroot "$ROOTFS" /sbin/depmod "$kver" >/dev/null 2>&1 || true

    initrd="$WORK/initramfs"
    rm -rf "$initrd"
    mkdir -p "$initrd"/{bin,lib/modules,sbin,dev,proc,sys,newroot,media,run}
    cp -L "$ROOTFS/bin/busybox" "$initrd/bin/busybox"
    chmod 755 "$initrd/bin/busybox"
    cp -L "$ROOTFS/lib/ld-musl-x86_64.so.1" "$initrd/lib/ld-musl-x86_64.so.1"
    ln -sf /bin/busybox "$initrd/bin/sh"
    cp "$HERE/initramfs-init" "$initrd/init"
    chmod 755 "$initrd/init"

    local mods_out="$WORK/module-deps.txt"
    : > "$mods_out"
    local m
    for m in "${BOOT_MODULES[@]}"; do
        as_root chroot "$ROOTFS" /sbin/modprobe --set-version "$kver" \
            --show-depends "$m" 2>/dev/null >> "$mods_out" || true
    done

    : > "$initrd/modules.load"
    local ko rel dest
    while IFS= read -r ko; do
        [ -n "$ko" ] || continue
        [ -f "$ROOTFS$ko" ] || continue
        case "$ko" in
            /lib/modules/"$kver"/*) ;;
            *) continue ;;
        esac
        rel="${ko#/lib/modules/$kver/}"
        rel="${rel%.gz}"
        dest="$initrd/lib/modules/$kver/$rel"
        mkdir -p "$(dirname "$dest")"
        gzip -dc "$ROOTFS$ko" > "$dest"
        printf '%s/%s\n' "$kver" "$rel" >> "$initrd/modules.load"
    done < <(awk '/^insmod /{print $2}' "$mods_out" | awk '!seen[$0]++')

    [ -s "$initrd/modules.load" ] || die "no initramfs modules resolved"
    printf 'initramfs modules: %s\n' "$(wc -l < "$initrd/modules.load")"

    ( cd "$initrd" && find . -print0 | cpio --null -o -H newc --quiet | gzip -9 ) \
        > "$WORK/initrd.img"
    cp "$kernel" "$WORK/vmlinuz"
}

build_squashfs() {
    log "Compressing root filesystem (SquashFS, xz)"
    rm -f "$WORK/rootfs.squashfs"
    mksquashfs "$ROOTFS" "$WORK/rootfs.squashfs" \
        -noappend -comp xz -Xbcj x86 -b 256K -all-root -no-xattrs \
        -quiet
}

build_iso() {
    local isodir="$WORK/iso"
    log "Building the BIOS + UEFI ISO"
    rm -rf "$isodir"
    mkdir -p "$isodir/aegis/live" "$isodir/boot/grub"
    cp "$WORK/vmlinuz" "$isodir/aegis/vmlinuz"
    cp "$WORK/initrd.img" "$isodir/aegis/initrd.img"
    cp "$WORK/rootfs.squashfs" "$isodir/aegis/live/rootfs.squashfs"
    cp "$HERE/grub.cfg" "$isodir/boot/grub/grub.cfg"
    cat > "$isodir/AEGIS-README.txt" <<'EOF'
AEGIS live USB (offline)
========================
Boot from this USB stick (UEFI or legacy BIOS). It starts AEGIS full screen in
a browser kiosk. Nothing is installed and no network is needed.

Keys:
  Ctrl+Alt+Q    close the browser (shows a menu: Start AEGIS / Shut down / Reboot)
  Ctrl+Alt+S    shut down the computer
  Ctrl+Alt+R    restart AEGIS
  Ctrl+Alt+Esc  open the menu (while the browser is open)
  Alt+F4        close the browser window (same as Ctrl+Alt+Q)

The app runs from the read-only image. Printing uses Ctrl+P or the app's Print
button; save the PDF in RAM (Downloads). Everything is erased at power off.

Full instructions, checksum and limits: USB.md in the AEGIS repository.
EOF

    # GRUB modules for both platforms (BIOS and UEFI).
    local grubdir="${TOOLS:+$TOOLS/usr/lib/grub}"
    if [ -z "$grubdir" ]; then
        for d in /usr/lib/grub /usr/lib/grub2; do
            if [ -d "$d/i386-pc" ] && [ -d "$d/x86_64-efi" ]; then grubdir="$d"; break; fi
        done
    fi
    [ -n "$grubdir" ] && [ -d "$grubdir/i386-pc" ] && [ -d "$grubdir/x86_64-efi" ] \
        || die "GRUB i386-pc and x86_64-efi modules not found"
    mkdir -p "$isodir/boot/grub/i386-pc" "$isodir/boot/grub/x86_64-efi"
    cp -a "$grubdir/i386-pc/." "$isodir/boot/grub/i386-pc/"
    cp -a "$grubdir/x86_64-efi/." "$isodir/boot/grub/x86_64-efi/"

    # BIOS El Torito image (GRUB core with the modules needed to read the ISO).
    log "Building GRUB BIOS and UEFI boot images"
    grub-mkimage -O i386-pc-eltorito -d "$grubdir/i386-pc" -p /boot/grub \
        -o "$isodir/boot/grub/i386-pc/eltorito.img" \
        biosdisk iso9660 normal configfile search search_fs_file search_fs_uuid \
        search_label part_msdos part_gpt linux halt reboot test all_video \
        >> "$WORK/grub.log" 2>&1

    # UEFI: BOOTX64.EFI inside a FAT16 El Torito image. Keep it 16 MB so
    # mformat makes FAT16: OVMF rejects a 4 MB FAT32 image.
    grub-mkimage -O x86_64-efi -d "$grubdir/x86_64-efi" -p /boot/grub \
        -o "$WORK/BOOTX64.EFI" \
        part_gpt part_msdos iso9660 normal configfile search search_fs_file \
        search_fs_uuid search_label linux halt reboot test all_video efi_gop efi_uga \
        >> "$WORK/grub.log" 2>&1
    rm -f "$isodir/boot/grub/efi.img"
    dd if=/dev/zero of="$isodir/boot/grub/efi.img" bs=1M count=16 status=none
    mformat -i "$isodir/boot/grub/efi.img" ::
    mmd -i "$isodir/boot/grub/efi.img" ::/EFI ::/EFI/BOOT
    mcopy -i "$isodir/boot/grub/efi.img" "$WORK/BOOTX64.EFI" ::/EFI/BOOT/BOOTX64.EFI
    # Also put a copy in the ISO tree (xorriso asks for it; some tools use it).
    mkdir -p "$isodir/EFI/BOOT"
    cp "$WORK/BOOTX64.EFI" "$isodir/EFI/BOOT/BOOTX64.EFI"

    mkdir -p "$OUTDIR"
    rm -f "$ISO" "$ISO.sha256"
    # Hybrid image: El Torito for CD-ROM, GRUB MBR for USB sticks (BIOS),
    # EFI El Torito + GPT/MBR 0xEF EFI partition for USB sticks and CD-ROM
    # (UEFI). -part_like_isohybrid is required for the GPT/MBR partitions.
    xorriso -as mkisofs -R -J -V AEGIS_LIVE -o "$ISO" \
        --grub2-mbr "$grubdir/i386-pc/boot_hybrid.img" \
        -b boot/grub/i386-pc/eltorito.img -no-emul-boot -boot-load-size 4 \
        -boot-info-table --grub2-boot-info \
        -eltorito-alt-boot -e boot/grub/efi.img -no-emul-boot \
        -isohybrid-gpt-basdat -part_like_isohybrid \
        "$isodir" >> "$WORK/xorriso.log" 2>&1
    rm -f "$ISO.sha256"
    ( cd "$OUTDIR" && sha256sum "$(basename "$ISO")" > "$(basename "$ISO").sha256" )
    log "Done: $ISO ($(du -h "$ISO" | cut -f1))"
    cat "$ISO.sha256"
}

require_app_files
bootstrap_tools
if [ "${AEGIS_REUSE_ROOTFS:-0}" = "1" ] && [ -x "$ROOTFS/bin/busybox" ]; then
    log "Reusing existing rootfs: $ROOTFS"
else
    build_rootfs
fi
inject_live_files
build_initramfs
build_squashfs
build_iso

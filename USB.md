# AEGIS live USB (bootable ISO)

This image starts a PC straight into the offline AEGIS app, full screen, from a
USB stick. Nothing is installed. No network is used or needed.

- **Download:** [AEGIS-live-v1.0.iso](https://anondrop.net/zlegsfwm55io3m7cbv3a) (AnonDrop)
- **Size:** 444,088,320 bytes (423.5 MiB / 424 MB)
- **Version:** v1.0 live USB image (December 2026)
- **SHA256:** `96cedfa32abda46e0514e6f037fc6e74accff28bc80b76049642edf5d1dff4aa`

The AnonDrop link opens a download page. Click the download button. AnonDrop
then asks one more click: **"I understand, download anyway"**. The file was
fetched back through that page with a browser and its SHA256 matched the value
above (see "What was tested").

Check the file after download:

```
sha256sum AEGIS-live-v1.0.iso
```

The SHA256 must match the value above. The build also writes
`dist/AEGIS-live-v1.0.iso.sha256` next to the ISO.

## What is in the image

| Part | Details |
|---|---|
| Base system | Alpine Linux v3.22 (musl, Linux 6.12 LTS kernel), x86_64. Read-only SquashFS root. |
| App | The full AEGIS v1.0 app, copied from `aegis/` to `/opt/aegis` (28 files, read-only). Same files as the tested offline build. |
| Screen | Xorg + Openbox + Chromium in kiosk mode: `chromium --kiosk file:///opt/aegis/index.html`. The user gets AEGIS, not a desktop. |
| Sound | PulseAudio (user mode, starts at boot) with a null sink, so the Web Audio radio and Morse tools work even when no sound card exists. |
| Keys and menu | Openbox key bindings and a small root menu; see "Keys and menu". |
| Boot loader | GRUB 2.12 with a 2-second menu: **AEGIS live - start AEGIS** (default), **AEGIS live - safe graphics (nomodeset)**, **Shut down**, **Reboot**. |
| Boot files | `/aegis/vmlinuz`, `/aegis/initrd.img`, `/aegis/live/rootfs.squashfs`, `/boot/grub/` (BIOS and UEFI modules). |
| Medium | Hybrid ISO: El Torito for CD-ROM, GRUB MBR for BIOS USB, and a GPT + MBR 0xEF EFI partition (FAT16, 16 MB, `EFI/BOOT/BOOTX64.EFI`) for UEFI USB. A copy of `BOOTX64.EFI` is also in the ISO tree. Boots on legacy BIOS and on UEFI. |

There is no network manager, no browser network setup and no installer. The
app is the same local HTML build as the zip and the online folder.

Everything writable is in RAM (tmpfs): `/tmp` 256 MB, `/dev/shm` 96 MB, `/run`
64 MB, `/home` 768 MB, `/var/log` 32 MB. This includes saved PDFs in
`/home/aegis/Downloads` and the browser profile. **All of it is erased at power
off. There is no persistence.**

Recommended: x86_64 PC, 2 GB RAM or more, USB stick of 1 GB or more.

## Write the ISO to a USB stick

The ISO is a disk image. Write it **as an image** (raw write, "DD mode"), not
as a copied file. Writing erases the whole USB stick.

### Linux

```
lsblk
sudo dd if=AEGIS-live-v1.0.iso of=/dev/sdX bs=4M status=progress conv=fsync
```

Replace `/dev/sdX` with the USB stick (for example `/dev/sdb`), not a partition
like `/dev/sdb1`. Check `lsblk` twice: the wrong device destroys data.
BalenaEtcher (below) is a safer choice if you are not sure.

### macOS

```
diskutil list
diskutil unmountDisk /dev/diskN
sudo dd if=AEGIS-live-v1.0.iso of=/dev/rdiskN bs=4m
sync
```

Replace `diskN` with the USB stick (for example `disk2`). Use `rdisk` for
speed. BalenaEtcher also works.

### Windows

Use **Rufus** (https://rufus.ie) or **balenaEtcher** (https://etcher.balena.io):

- Rufus: Device = your USB stick, Boot selection = the ISO file, then Start.
  If Rufus asks, choose **DD mode** (write as image). Confirm that the stick
  will be erased.
- balenaEtcher: Flash from file = the ISO file, Select target = your USB stick,
  Flash. Etcher always writes a raw image.

Do not simply copy the `.iso` file onto the stick, and do not use a tool that
only copies files ("ISO mode" with its own boot files may also work with the
hybrid image, but raw/DD mode is the tested layout).

## Boot the PC from the stick

1. Insert the USB stick and power on the PC.
2. Open the one-time boot menu. Common keys: **F12** (Dell, Lenovo), **F10** or
   **F9** (HP), **F8** (ASUS), **Esc** (many others). On some PCs press
   **F2** or **Del** to enter firmware settings and set USB first.
3. Choose the USB entry:
   - UEFI: **UEFI: `<USB name>`** or **USB HDD UEFI**.
   - Legacy BIOS: **USB HDD** or **Removable device**. If no USB entry shows
     and the PC is very old, enable **Legacy/CSM boot**. If the PC is UEFI-only,
     disable **Secure Boot** (this image is not signed).
4. The GRUB menu shows for 2 seconds and starts **AEGIS live - start AEGIS** by
   default. AEGIS fills the screen after a few seconds.
   - If the screen stays black or shows garbage, restart and pick
     **AEGIS live - safe graphics (nomodeset)**.
   - The GRUB menu also has **Shut down** and **Reboot**.
5. If Windows was hibernated or fast startup is on, do a full shutdown before
   booting from USB (this is general PC advice, not needed for AEGIS itself).

## Keys and menu

| Key or action | Result |
|---|---|
| `Ctrl+Alt+Q` or `Alt+F4` | Close the browser. An exit dialog opens: **Start AEGIS**, **Shut down**, **Reboot** (default: Start AEGIS). |
| `Ctrl+Alt+R` | Restart AEGIS (also closes the exit dialog if it is open). |
| `Ctrl+Alt+S` | Shut down the computer. |
| `Ctrl+Alt+Esc` | Openbox menu while AEGIS is open: **Open / restart AEGIS**, **Close AEGIS browser**, **Shut down**, **Reboot**. |
| `/` | In the app: move focus to the search box. |
| `Ctrl+P` | Print. In Chromium this opens the print preview; choose **Save as PDF**. |

With the exit dialog open: click a button, or press `Enter` to start AEGIS
again (the default button). The **Shut down** and **Reboot** buttons need a
mouse click; `Ctrl+Alt+S` and the Openbox menu are keyboard-only alternatives.
In the Openbox menu, use the arrow keys and `Enter`, or click an item (the first
item is highlighted when the menu opens; two Down presses reach **Shut down**).

Printing: AEGIS has no printer setup. `Ctrl+P` opens Chromium's print preview
and **Save as PDF** opens a file dialog. Save in **Downloads**
(`/home/aegis/Downloads`, in RAM). The PDF is gone at power off. Save it to a
real disk or send it before shutdown if you need to keep it.

## Build from source

The build script is `iso/build-iso.sh`. It needs x86_64 Linux, network access
**while building** (not at run time), root or unprivileged user namespaces
(`unshare -r`), and about 4 GB free disk.

```
bash iso/build-iso.sh
```

Output: `dist/AEGIS-live-v1.0.iso` and `dist/AEGIS-live-v1.0.iso.sha256`.
Each build stamps `/etc/aegis-live-release` with the build time, so a rebuild
has a new SHA256.

The script:

1. Fetches Alpine v3.22 `apk-tools-static` and installs the package set with
   `apk --root` (no root scripts): kernel `linux-lts`, Chromium, Xorg, Xinit,
   Openbox, libinput, VESA/fbdev video drivers, xmessage, xset, eudev, kmod,
   dbus, PulseAudio, fonts (DejaVu, Liberation), GTK schemas, shared MIME data.
2. Copies the app from `aegis/` to `/opt/aegis`, adds the files from
   `iso/overlay/` and writes `/etc/aegis-live-release`.
3. Builds the GTK/font/MIME caches that package install scripts would make
   (Chromium needs them to open the save dialog when printing to PDF), and
   removes the 590 MB of optional device firmware.
4. Builds a BusyBox initramfs with storage and USB modules; `iso/initramfs-init`
   finds the ISO filesystem on CD-ROM or USB, mounts the SquashFS root
   read-only and starts `/sbin/aegis-init`.
5. Packs the root with `mksquashfs` (xz) and writes the hybrid BIOS + UEFI ISO
   with `grub-mkimage`, `mtools` and `xorriso` (El Torito BIOS + EFI plus a
   hybrid MBR + GPT layout with a 0xEF EFI partition); then writes the SHA256
   file.

Build tools: `xorriso`, `squashfs-tools`, `mtools`, `grub-pc-bin`,
`grub-efi-amd64-bin`, `grub-common`, `grub2-common`, `cpio`, `gzip`, `awk`,
`curl`, `tar`. On Debian/Ubuntu the script downloads missing tools with
`apt-get download` when they are not installed (no root needed).

Environment options: `AEGIS_ISO_WORK=/path` (default `iso/work`),
`AEGIS_ROOTFS=/path`, `AEGIS_REUSE_ROOTFS=1` (reuse an existing rootfs),
`AEGIS_ISO_TOOLS=/path` (use an extracted tools directory).

**Clean clone note.** The GitHub repository does not hold the large app files
(`aegis.css`, `protocols.js`, `food.js`, `leaflet.js`, `wiki.js`, `world.js`):
they are larger than the GitHub app tool file limit (about 70 KB) and are only
in `dist/AEGIS-offline-v1.0.zip`. `iso/build-iso.sh` checks for them and stops
with a list of missing files. To build from a GitHub clone, download the zip
(see `DOWNLOAD.md`), unpack its `aegis/` folder into the clone (replacing the
old copies), then run `bash iso/build-iso.sh`. A clone of the full project
folder (the local repository, which tracks all 28 app files) builds as it is.

**About the SpallOS tools.** No SpallOS ISO build files or notes are public or
in this workspace: the SpallOS repository says its build instructions are
"coming soon" and its site is a placeholder. So this image uses the standard
free live-ISO tool chain instead: Alpine `apk-tools-static` and packages,
XORRISO, GRUB 2.12 `grub-mkimage`, SquashFS `mksquashfs`, `mtools`, `cpio`,
`gzip`, and BusyBox. Tests used QEMU/KVM with SeaBIOS and OVMF.

## What was tested

All of these were run on the final image (SHA256 above):

- **Clean build:** `bash iso/build-iso.sh` from the full project folder with the
  default work directory (fresh Alpine rootfs, fresh tool download through
  `apt-get download`, fresh SquashFS and ISO). Exit status 0.
- **Checksum:** `sha256sum -c dist/AEGIS-live-v1.0.iso.sha256` passes.
- **Image structure:** XORRISO shows the `AEGIS_LIVE` volume with ISO9660 + Joliet
  + Rock Ridge, a BIOS El Torito boot image, an EFI El Torito boot image, and a
  hybrid MBR + GPT layout (system area summary `MBR ... GPT`; MBR partition 2
  type 0xEF, 32,768 sectors, `/boot/grub/efi.img`; GPT partition for
  `/boot/grub/efi.img`); `EFI/BOOT/BOOTX64.EFI` is also in the ISO tree;
  `iso/work/xorriso.log` has no warnings. `unsquashfs` unpacks the root;
  `/opt/aegis` has 28 files and
  is byte-identical to `aegis/` in the repository (tree SHA256 compare);
  `/etc/aegis-live-release`, the kiosk scripts, the Openbox config, the fixed
  fonts.dir and the initramfs modules (storage, USB, SquashFS, ISO9660) are in
  place. The root is read-only and `/opt/aegis` files have no write bits.
- **Virtual machine boot tests** (QEMU with KVM, `-nic none`, no network card,
  2 GB RAM, 1280x800 screen), each reaches the AEGIS kiosk (serial log and
  screenshot):
  - legacy BIOS, CD-ROM (El Torito);
  - legacy BIOS, hard-disk copy of the hybrid image;
  - legacy BIOS, USB stick (USB mass storage on xHCI);
  - UEFI, CD-ROM (OVMF firmware, El Torito EFI);
  - UEFI, USB stick (OVMF, USB mass storage).
- **In-guest checks** (BIOS CD, KVM): AEGIS Overview full screen; mouse clicks
  through the sidebar: Emergency Guides, Wikipedia Library (157 articles),
  Offline AI, Offline Maps (world map, 243 places), Wilderness Food (39
  entries), Radio & Comms (85 channels); Morse tool Play → "Playing..." state;
  `/` then typing `tourniquet` and Enter gives 6 of 157 results; `Ctrl+P` →
  print preview → Save as PDF → GTK file dialog → saved
  `Overview · AEGIS.pdf` (386.9 kB) in Downloads; `Alt+F4` closes the browser
  and shows the exit dialog; `Enter` in the exit dialog (default **Start
  AEGIS**) restarts AEGIS; the mouse **Shut down** button in the exit dialog
  powers off the VM; `Ctrl+Alt+Q` shows the exit dialog (readable 10x20 font);
  `Ctrl+Alt+R` from the dialog restarts AEGIS; the `Ctrl+Alt+Esc` menu opens;
  menu **Shut down** powers off the VM and menu **Reboot** restarts the VM;
  `Ctrl+Alt+S` powers off the VM (tested in the BIOS disk, BIOS USB, UEFI CD
  and UEFI USB boots); `Ctrl+Alt+R` with the browser open restarts it
  (Chromium exits with code 0 and starts again). The ISO file SHA256 was
  unchanged after the hybrid-disk test.
- **Download check:** the uploaded ISO was fetched back from the AnonDrop page
  in a browser (`I understand, download anyway`) and its SHA256 matched the
  value above.

## What was not tested, and known limits

- **Not tested on a physical PC or laptop and not on a physical USB stick.**
  All boots were in QEMU/KVM with SeaBIOS and OVMF. Real firmware, real USB
  controllers and real graphics cards may behave differently.
- **Secure Boot is not supported.** The boot loader is not signed. Turn
  Secure Boot off to boot. 32-bit UEFI is not supported (x86_64 only).
- **Graphics:** the kernel modesetting drivers are present for Intel, AMD and
  NVIDIA cards, but there is no GPU firmware in the image. Some cards may show
  a black screen or no acceleration. Use the **safe graphics (nomodeset)** GRUB
  entry (VESA/framebuffer) if the normal entry does not display.
- **Sound:** PulseAudio starts and the Morse tool changed to "Playing...", but
  no sound was heard (the VM had no sound card and the image uses a null sink
  when no card exists). Real sound output is untested.
- **Printing:** only **Save as PDF** was tested. No printer drivers or printer
  setup exist. Saved PDFs live in RAM and are lost at power off.
- **Input:** a USB mouse and a USB keyboard were tested in the VM. PS/2 and
  laptop touchpads were not tested. The keyboard layout is US. In the exit
  dialog, `Enter` (default) and a mouse click on **Shut down** were tested;
  `Tab`/arrow navigation between the dialog buttons was not (use the mouse or
  the keys/menu above for the other actions).
- **Network:** the image has no network setup and no Wi-Fi/ethernet manager and
  was booted with no network device. It does not need one.
- **No persistence:** bookmarks, saved map marks, station log, saved PDFs and
  settings are erased at power off.
- **Memory:** 2 GB RAM or more is recommended (Chromium plus RAM disks). Less
  may fail to start.
- **Not tested:** booting from a real CD/DVD, very old BIOS without USB boot,
  hibernated Windows, dual-boot menus, screen resolutions other than 1280x800
  in the VM (the app itself was tested at other sizes in the desktop tests),
  and the `safe graphics (nomodeset)` entry (it is the same kernel with
  `nomodeset`; VESA/fbdev drivers are installed).
- The AEGIS app itself keeps its own limits (generalised 1:110m map, no live
  radio receiver, study-aid warnings). See `aegis/README.md`.
- The ISO is **not** in the git repository (gitignored; over the GitHub app
  tool limit). The download link is an anonymous AnonDrop link; its lifetime
  depends on AnonDrop. Keep the file and check the SHA256 before writing it.

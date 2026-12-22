/* Project AEGIS - offline radio reference.
 * Frequency facts checked against public sources (NOAA, USCG, eCFR, AMSA,
 * Ofcom/CEPT, ARRL and Wikipedia, December 2026). Rules change: check local law.
 * This HTML build has no live tuner. It is a reference plus working tools. */
window.AEGIS_RADIO = {
  version: "1.0",
  boundary: "No live receiver in this HTML build. A browser cannot tune an antenna. Use this page with a battery radio or a computer SDR. Here you get the frequency bank, the Mayday script, a working Morse tone tool, and a station log.",
  services: [
    {
      id: "weather",
      name: "NOAA Weather Radio (NWR) / Weatheradio",
      region: "North America",
      mode: "VHF FM · receive only",
      license: "No licence needed to listen",
      summary: "Continuous weather forecasts, watches and warnings. Many receivers have a 1050 Hz alert tone or SAME codes that wake the radio for local warnings. Get a battery or hand-crank weather radio that receives these channels.",
      wiki: "noaa-weather-radio",
      channels: [
        { label: "WX1", freq: "162.550", use: "Weather and all-hazard broadcasts (channels are assigned by area)" },
        { label: "WX2", freq: "162.400", use: "Weather and all-hazard broadcasts" },
        { label: "WX3", freq: "162.475", use: "Weather and all-hazard broadcasts" },
        { label: "WX4", freq: "162.425", use: "Weather and all-hazard broadcasts" },
        { label: "WX5", freq: "162.450", use: "Weather and all-hazard broadcasts" },
        { label: "WX6", freq: "162.500", use: "Weather and all-hazard broadcasts" },
        { label: "WX7", freq: "162.525", use: "Weather and all-hazard broadcasts" }
      ]
    },
    {
      id: "frs",
      name: "FRS (Family Radio Service)",
      region: "North America",
      mode: "UHF FM · licence-free",
      license: "No licence in the US and Canada",
      summary: "The common blister-pack walkie-talkie service. Low power, so range is usually under 1 km (about 0.5 mi) in town and a few kilometres in open country with line of sight. No official emergency channel. Channel 3 (462.6125) is widely used as an informal emergency and calling channel. Channel 20 (462.6750) is a common road-trip calling channel.",
      wiki: "family-radio-service",
      channels: [
        { label: "Ch 3", freq: "462.6125", use: "Widely used informal emergency and calling channel", priority: true },
        { label: "Ch 20", freq: "462.6750", use: "Common roadside calling channel (GMRS 20 with 141.3 Hz tone)" },
        { label: "Ch 1", freq: "462.5625", use: "Shared FRS / GMRS simplex" },
        { label: "Ch 2", freq: "462.5875", use: "Shared FRS / GMRS simplex" },
        { label: "Ch 4", freq: "462.6375", use: "Shared FRS / GMRS simplex" },
        { label: "Ch 5", freq: "462.6625", use: "Shared FRS / GMRS simplex" },
        { label: "Ch 6", freq: "462.6875", use: "Shared FRS / GMRS simplex" },
        { label: "Ch 7", freq: "462.7125", use: "Shared FRS / GMRS simplex" },
        { label: "Ch 8", freq: "467.5625", use: "FRS only · 0.5 W max" },
        { label: "Ch 9", freq: "467.5875", use: "FRS only · 0.5 W max" },
        { label: "Ch 10", freq: "467.6125", use: "FRS only · 0.5 W max" },
        { label: "Ch 11", freq: "467.6375", use: "FRS only · 0.5 W max" },
        { label: "Ch 12", freq: "467.6625", use: "FRS only · 0.5 W max" },
        { label: "Ch 13", freq: "467.6875", use: "FRS only · 0.5 W max" },
        { label: "Ch 14", freq: "467.7125", use: "FRS only · 0.5 W max" },
        { label: "Ch 15", freq: "462.5500", use: "Shared FRS / GMRS simplex" },
        { label: "Ch 16", freq: "462.5750", use: "Shared FRS / GMRS simplex" },
        { label: "Ch 17", freq: "462.6000", use: "Shared FRS / GMRS simplex" },
        { label: "Ch 18", freq: "462.6250", use: "Shared FRS / GMRS simplex" },
        { label: "Ch 19", freq: "462.6500", use: "Shared FRS / GMRS simplex" },
        { label: "Ch 21", freq: "462.7000", use: "Shared FRS / GMRS simplex" },
        { label: "Ch 22", freq: "462.7250", use: "Shared FRS / GMRS simplex" }
      ]
    },
    {
      id: "gmrs",
      name: "GMRS (General Mobile Radio Service)",
      region: "North America",
      mode: "UHF FM · licence required in the US",
      license: "FCC licence in the US (no test, covers your family). Canada: licence-free within limits.",
      summary: "Uses the same 22 simplex channels as FRS, with more power allowed and repeater access. Repeater inputs are 5 MHz above the channel 15 to 22 outputs. Repeaters can give many kilometres of range when you are in range of one.",
      wiki: "general-mobile-radio-service",
      channels: [
        { label: "Ch 20", freq: "462.6750", use: "Common emergency / travel channel; 141.3 Hz tone is often used", priority: true },
        { label: "Ch 16", freq: "462.5750", use: "Common repeater output" },
        { label: "Ch 18", freq: "462.6250", use: "Common repeater output" },
        { label: "Ch 22", freq: "462.7250", use: "Common repeater output" },
        { label: "Rpt 15", freq: "467.5500", use: "Repeater input for Ch 15" },
        { label: "Rpt 16", freq: "467.5750", use: "Repeater input for Ch 16" },
        { label: "Rpt 17", freq: "467.6000", use: "Repeater input for Ch 17" },
        { label: "Rpt 18", freq: "467.6250", use: "Repeater input for Ch 18" },
        { label: "Rpt 19", freq: "467.6500", use: "Repeater input for Ch 19" },
        { label: "Rpt 20", freq: "467.6750", use: "Repeater input for Ch 20" },
        { label: "Rpt 21", freq: "467.7000", use: "Repeater input for Ch 21" },
        { label: "Rpt 22", freq: "467.7250", use: "Repeater input for Ch 22" }
      ]
    },
    {
      id: "murs",
      name: "MURS (Multi-Use Radio Service)",
      region: "North America",
      mode: "VHF FM · licence-free in the US",
      license: "No licence in the US",
      summary: "Five VHF channels for short-range voice and data, up to 2 W. VHF works well over open ground and between hills where UHF may struggle. No official emergency channel.",
      wiki: "multi-use-radio-service",
      channels: [
        { label: "MURS 1", freq: "151.820", use: "General voice / data" },
        { label: "MURS 2", freq: "151.880", use: "General voice / data" },
        { label: "MURS 3", freq: "151.940", use: "General voice / data" },
        { label: "MURS 4", freq: "154.570", use: "General voice / data" },
        { label: "MURS 5", freq: "154.600", use: "General voice / data" }
      ]
    },
    {
      id: "pmr446",
      name: "PMR446 (Europe, UK)",
      region: "Europe / UK",
      mode: "UHF FM / digital · licence-free",
      license: "No licence across CEPT countries and the UK",
      summary: "The European licence-free handheld service. 0.5 W power, so range is usually under 1 km (about 0.5 mi) in built-up areas and a few kilometres in open country. There is no official emergency channel. Channels 1 to 8 are analog on older radios; channels 9 to 16 carry digital on newer sets. Some newer radios use 32 channels.",
      wiki: "pmr446",
      channels: [
        { label: "Ch 1", freq: "446.00625", use: "Analog · no official emergency channel" },
        { label: "Ch 2", freq: "446.01875", use: "Analog" },
        { label: "Ch 3", freq: "446.03125", use: "Analog" },
        { label: "Ch 4", freq: "446.04375", use: "Analog" },
        { label: "Ch 5", freq: "446.05625", use: "Analog" },
        { label: "Ch 6", freq: "446.06875", use: "Analog" },
        { label: "Ch 7", freq: "446.08125", use: "Analog" },
        { label: "Ch 8", freq: "446.09375", use: "Analog" },
        { label: "Ch 9", freq: "446.10625", use: "Digital on newer radios" },
        { label: "Ch 10", freq: "446.11875", use: "Digital on newer radios" },
        { label: "Ch 11", freq: "446.13125", use: "Digital on newer radios" },
        { label: "Ch 12", freq: "446.14375", use: "Digital on newer radios" },
        { label: "Ch 13", freq: "446.15625", use: "Digital on newer radios" },
        { label: "Ch 14", freq: "446.16875", use: "Digital on newer radios" },
        { label: "Ch 15", freq: "446.18125", use: "Digital on newer radios" },
        { label: "Ch 16", freq: "446.19375", use: "Digital on newer radios" }
      ]
    },
    {
      id: "cb",
      name: "CB Radio (27 MHz)",
      region: "North America / Europe",
      mode: "AM / FM / SSB · licence-free",
      license: "No licence in the US, UK and most of Europe",
      summary: "40 channels between 26.965 and 27.405 MHz. Rules and modes differ by country: AM/SSB in North America, mostly FM in Europe. In the US, channel 9 is kept for emergencies and traveler help, and channel 19 is the highway channel. European countries also commonly monitor channel 9 for emergencies, but this is not guaranteed. In the UK, some radios also have UK-specific channels (27.60125 to 27.99125 MHz).",
      wiki: "citizens-band-radio",
      channels: [
        { label: "Ch 9", freq: "27.065", use: "Emergency and traveler help (US official; widely monitored in Europe)", priority: true },
        { label: "Ch 19", freq: "27.185", use: "Highway and trucker channel (US)", priority: true },
        { label: "Ch 1", freq: "26.965", use: "First of 40 channels" },
        { label: "Ch 40", freq: "27.405", use: "Last of 40 channels" }
      ]
    },
    {
      id: "uhfcb",
      name: "UHF CB (Australia, New Zealand)",
      region: "Australia / NZ",
      mode: "UHF FM · licence-free",
      license: "No licence in Australia and New Zealand",
      summary: "80 channels from 476.4250 to 477.4125 MHz in Australia (channels 1 to 40 at 25 kHz spacing, 41 to 80 interleaved). Channel 5 is the emergency channel. In Australia, channel 5 and channel 35 are the designated emergency channels; channel 40 is widely used on highways. Range is line-of-sight: a handheld may reach a few kilometres, much more with a good antenna on high ground.",
      wiki: "uhf-cb",
      channels: [
        { label: "Ch 5", freq: "476.5250", use: "Emergency (simplex and repeater output) · Australia and New Zealand", priority: true },
        { label: "Ch 35", freq: "477.2750", use: "Emergency repeater input (Australia)", priority: true },
        { label: "Ch 11", freq: "476.6750", use: "Call channel (older convention)" },
        { label: "Ch 40", freq: "477.4000", use: "Road and highway channel (widely used, unofficial)" },
        { label: "Ch 22", freq: "476.9500", use: "Data only · no voice" },
        { label: "Ch 23", freq: "476.9750", use: "Data only · no voice" }
      ]
    },
    {
      id: "marine",
      name: "Marine VHF",
      region: "Global (coastal and inland waters)",
      mode: "VHF FM · marine radio rules apply",
      license: "Varies by country. Channel 16 and 70 are international.",
      summary: "Channel 16 (156.800 MHz) is the international distress, safety and calling channel. Channel 70 (156.525 MHz) is for digital selective calling (DSC) distress alerts and carries no voice. Distress calls on channel 16 should only be made from a marine radio when there is danger to life or property at sea. Check your national rules before transmitting.",
      wiki: "marine-vhf-radio",
      channels: [
        { label: "Ch 16", freq: "156.800", use: "Distress, safety and calling · international", priority: true },
        { label: "Ch 70", freq: "156.525", use: "DSC digital distress alert only · no voice", priority: true },
        { label: "Ch 6", freq: "156.300", use: "Intership safety communications" },
        { label: "Ch 9", freq: "156.450", use: "Boater calling channel (US and some other countries)" },
        { label: "Ch 13", freq: "156.650", use: "Bridge-to-bridge navigation safety (ships over 20 m in US waters)" },
        { label: "Ch 15", freq: "156.750", use: "Environmental · receive only in the US" }
      ]
    },
    {
      id: "aviation",
      name: "Aviation & Distress Frequencies",
      region: "Global",
      mode: "VHF AM (air band) / UHF AM (military)",
      license: "Aircraft and ground stations only",
      summary: "121.500 MHz is the international aeronautical emergency frequency (guard). 243.000 MHz is the military UHF guard frequency. These are monitored by pilots and air traffic services, not by the general public. A personal locator beacon (PLB) or emergency locator transmitter (ELT) sends a digital alert on 406 MHz to the Cospas-Sarsat satellite system; it is not a voice channel.",
      wiki: "aircraft-emergency-frequency",
      channels: [
        { label: "Guard", freq: "121.500", use: "International aeronautical emergency (voice) · listen only unless in an aircraft emergency", priority: true },
        { label: "Mil guard", freq: "243.000", use: "Military UHF emergency (voice) · listen only" },
        { label: "ELT / PLB", freq: "406 MHz", use: "Digital satellite distress alert (not voice) · Cospas-Sarsat" }
      ]
    },
    {
      id: "amateur",
      name: "Amateur (Ham) Radio Calling Frequencies",
      region: "Global (licence required)",
      mode: "FM / many modes",
      license: "Amateur licence required (in the US: FCC Technician or higher)",
      summary: "National simplex calling frequencies. Licensed operators use these to make contact, then move to another frequency. Any frequency may be used to call for help in a life-threatening emergency, even by an unlicensed person if no other means is available, but normal use needs a licence. Local repeaters give much longer range; their frequencies are listed by local clubs and cannot be bundled here for every area.",
      wiki: "amateur-radio",
      channels: [
        { label: "2 m call", freq: "146.520", use: "2-metre FM simplex calling (US / Canada)", priority: true },
        { label: "70 cm call", freq: "446.000", use: "70-centimetre FM simplex calling (US / Canada)", priority: true },
        { label: "6 m call", freq: "52.525", use: "6-metre FM calling" },
        { label: "10 m call", freq: "29.600", use: "10-metre FM calling" }
      ]
    }
  ],
  mayday: {
    title: "How to call for help on a radio",
    summary: "Speak slowly and clearly. Say who you are, where you are, what is wrong, and what you need. Give your location twice. Stay on the channel and listen.",
    lifeThreatening: {
      name: "MAYDAY",
      when: "Use when life is in immediate danger, such as a person badly hurt, a boat sinking, or a person missing in the wild.",
      script: [
        "\"MAYDAY, MAYDAY, MAYDAY.\"",
        "\"This is [your name or boat/call sign], [your name again].\"",
        "\"My location is [place, landmark, GPS coordinates or distance and direction from a known point].\"",
        "\"We have [what is wrong: for example, one person with a broken leg and heavy bleeding].\"",
        "\"We need [what you need: ambulance, helicopter, mountain rescue, tow].\"",
        "\"There are [number] people. The weather is [brief].\"",
        "\"I will listen on [channel or frequency]. Over.\""
      ],
      notes: [
        "Give your position twice, and in a way that a searcher can understand without local knowledge.",
        "Wait for an answer. If no answer comes after 1 minute, call again. Also try other channels that are legal for your radio.",
        "If using a phone is possible, call your emergency number first.",
        "Keep the channel clear for the rescue services. Use the phone or a relay to pass details."
      ]
    },
    urgent: {
      name: "PAN-PAN",
      when: "Use when someone is safe for now but needs urgent help and nothing is in immediate danger of death (for example, a boat broken down or a hiker lost but unhurt).",
      script: [
        "\"PAN-PAN, PAN-PAN, PAN-PAN.\"",
        "\"This is [your name or call sign].\"",
        "\"Our location is [position].\"",
        "\"The problem is [brief description].\"",
        "\"We need [assistance needed].\"",
        "\"I am listening on [channel]. Over.\""
      ],
      notes: ["PAN is pronounced 'pan', not 'pain'.", "If the situation turns life-threatening, switch to MAYDAY."]
    },
    plain: {
      name: "Plain-language call on a walkie-talkie",
      when: "FRS, GMRS, PMR446, CB or UHF CB. There is no official distress wording on most of these services. Use plain words.",
      script: [
        "\"Mayday. Mayday. This is [your name].\"",
        "\"I need emergency help at [location].\"",
        "\"We have [number] people. One person is [problem].\"",
        "\"Please reply on this channel. Over.\""
      ],
      notes: [
        "FRS / GMRS: try channel 3, a common informal emergency channel. Also try channel 1 and channel 20. Say where you are and what you need, even if you are not sure.",
        "UHF CB (Australia and New Zealand): use channel 5.",
        "CB: use channel 9.",
        "Walkie-talkies have short range. Get to high ground and keep the antenna up. Repeat every minute or two."
      ]
    }
  },
  guide: [
    {
      id: "basics",
      title: "Radio basics for emergencies",
      paragraphs: [
        "A radio sends and receives signals through the air. It does not need the internet or mobile towers. Range is mostly line of sight. Hills, valleys and dense forest cut it sharply. A handheld walkie-talkie may only reach 0.5 to 3 km on flat or open ground. A higher antenna and higher ground can multiply that range.",
        "There are three different jobs: listening to broadcasts (weather radio), talking to people nearby (FRS, GMRS, PMR446, CB, UHF CB, amateur), and calling rescue services (marine VHF 16, aviation emergency, satellite beacons). Pick the right tool for the job.",
        "Licence rules differ by country. FRS, MURS, PMR446, CB and UHF CB are licence-free in their regions. GMRS needs a licence in the US. Marine, aviation and amateur radio have their own rules. In a life-threatening emergency, using any available radio to call for help is generally accepted, but do not use those channels for routine talk."
      ]
    },
    {
      id: "range",
      title: "Get the best range from a handheld",
      paragraphs: [
        "Get up high with a clear view. Climb a hill or a ridge if it is safe to do so.",
        "Keep the antenna vertical and do not cover it with your hand or body. Hold the radio away from your face when transmitting.",
        "Use the highest power setting your radio allows. Full power uses batteries faster.",
        "Use a repeater if one is near. Repeaters receive on one frequency and re-transmit on another from a high point. Amateur and GMRS repeaters need the right licence and the right tones or codes.",
        "Pick a clear channel. If people are talking, wait for a gap. If the channel is noisy, move to another channel and try again.",
        "Send your location as a landmark, a distance and direction, or GPS coordinates. Say it twice."
      ]
    },
    {
      id: "weather",
      title: "Weather radio and alerts",
      paragraphs: [
        "A battery or hand-crank NOAA Weather Radio is one of the most useful emergency devices. Many models let you choose SAME location codes, so the alarm only sounds for warnings in your county or area. The radio also has a 1050 Hz tone that can wake it from standby.",
        "In the US and Canada, the seven VHF channels run from 162.400 to 162.550 MHz. Reception depends on the nearest transmitter. Try different channels to find the strongest one.",
        "Wireless Emergency Alerts (WEA) on a mobile phone can also warn you. Phones may lose mobile service in remote areas, so do not rely on them alone."
      ]
    },
    {
      id: "sdr",
      title: "Listening with a computer: software defined radio",
      paragraphs: [
        "A cheap USB RTL-SDR receiver (about the size of a USB stick, with an antenna) can turn a laptop into a wide-band receiver. It can listen to weather radio, marine VHF, aircraft, amateur bands, and many other signals.",
        "It is receive only. It cannot transmit, and it cannot be tuned from this browser page. You need the USB device, an antenna, and receiver software installed on the computer before you go offline. Common free programs include SDR++, GQRX, CubicSDR and SDRangel.",
        "An SDR needs power from the computer. Carry a battery pack and plan how long your laptop will last. A simple battery weather radio or handheld uses far less power and may be more reliable in the field."
      ]
    },
    {
      id: "beacons",
      title: "Personal locator beacons and satellite messengers",
      paragraphs: [
        "A personal locator beacon (PLB) sends a digital distress signal on 406 MHz to the Cospas-Sarsat satellite system. Rescuers get your identity and position. It is for life-threatening emergencies only. Register the beacon with the national authority and keep the registration up to date. Test it only as the manufacturer allows.",
        "An EPIRB is the marine version. A satellite messenger can also send two-way messages and an SOS with your position, but it needs a subscription, a charged battery and a clear view of the sky. It is not a substitute for a PLB if your life is at risk.",
        "A satellite phone may work where mobile phones do not. It also needs a clear sky view and a charged battery."
      ]
    }
  ]
};

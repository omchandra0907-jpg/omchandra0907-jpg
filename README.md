# Om Chandra

**B.Cyber Undergraduate @ IIT Madras** · Systems, Applied Cryptography, Security & Real-Time DSP

[![Website](https://img.shields.io/badge/Website-omchandra.me-09090b?style=flat-square&logo=googlechrome&logoColor=38bdf8)](https://omchandra.me)
[![GitHub](https://img.shields.io/badge/GitHub-omchandra0907--jpg-09090b?style=flat-square&logo=github&logoColor=f4f4f5)](https://github.com/omchandra0907-jpg)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Om_Chandra-09090b?style=flat-square&logo=linkedin&logoColor=38bdf8)](https://www.linkedin.com/in/om-chandra-198812425/)
[![Email](https://img.shields.io/badge/Email-omchandra0907%40gmail.com-09090b?style=flat-square&logo=gmail&logoColor=f4f4f5)](mailto:omchandra0907@gmail.com)

> **Portfolio & Live Labs:** **[https://omchandra.me](https://omchandra.me)**

---

### About

I'm a first-year Bachelor of Cybersecurity (B.Cyber) student at **IIT Madras** (`2026–2030`), based between Chennai and Munger. I like building things close to the metal—C99 engines, in-memory deception honeypots, steganographic tools, digital logic analyzers, and real-time audio/3D visualizers—mostly on **Arch Linux (Hyprland)** and **Neovim**.

---

### Flagship Projects & Live Web Labs

| Project | Summary | Stack | Live Lab |
|:---|:---|:---|:---|
| **[mirage-pot](https://github.com/omchandra0907-jpg/mirage-pot)** | Non-blocking `asyncssh` deception honeypot with a per-session copy-on-write in-memory POSIX VFS, dynamic canary baiting (`.env`, `id_rsa`), MITRE ATT&CK mapping (`T1082`, `T1003`, `T1105`, `T1070`), and 1x/4x keystroke replay. | `Python`, `AsyncIO`, `asyncssh`, `Rich` | [Attack HUD ↗](https://omchandra0907-jpg.github.io/mirage-pot/) |
| **[ghost-drop](https://github.com/omchandra0907-jpg/ghost-drop)** | Deniable steganographic dead-drop CLI embedding dual payloads (decoy + secret) across partitioned channels with Argon2id KDF, AES-256-GCM, and `os.urandom` entropy equalization ($\text{PSNR} > 51\text{ dB}$, drift $\le 1$). | `Python`, `Argon2id`, `AES-256-GCM`, `NumPy` | [Crypto Lab ↗](https://omchandra0907-jpg.github.io/ghost-drop/) |
| **[alchem-c](https://github.com/omchandra0907-jpg/alchem-c)** | Pure C99 terminal falling-sand and chemical reaction engine using 4-byte bit-packed cells in a flat 1D grid, alternating horizontal sweep physics, and a single-syscall ANSI TrueColor half-block (`▀`) compositor at 60 FPS. | `C99`, `POSIX`, `termios`, `ASan/UBSan` | [Sand Lab ↗](https://omchandra0907-jpg.github.io/alchem-c/) |
| **[chrono-git](https://github.com/omchandra0907-jpg/chrono-git)** | 3D git repository time-machine turning directory trees into squarified treemaps (Bruls et al.) rendered inside a single `THREE.InstancedMesh` draw call with commit-history timeline scrubbing. | `TypeScript`, `Three.js`, `WebGL`, `Vite` | [3D City ↗](https://omchandra0907-jpg.github.io/chrono-git/) |
| **[beat-lens](https://github.com/omchandra0907-jpg/beat-lens)** | Lock-free circular audio ring buffer with 2048-pt Hann-windowed rFFT across 48 logarithmic cochlear bands ($20\text{ Hz}$–$16\text{ kHz}$), 60 Hz terminal bars, and a 2 Hz worker extracting 13 MFCCs and spectral flux. | `Python`, `NumPy`, `SciPy`, `Web Audio` | [Audio Lab ↗](https://omchandra0907-jpg.github.io/beat-lens/) |
| **[Analyzer-VCD-](https://github.com/omchandra0907-jpg/Analyzer-VCD-)** | Zero-dependency browser digital logic waveform analyzer parsing IEEE 1364 `.vcd` dumps and Nand2Tetris `.out` simulation tables with dual-cursor $\Delta t$ measurement. | `ES Modules`, `Canvas 2D`, `VCD`, `HDL` | [Waveform UI ↗](https://omchandra0907-jpg.github.io/Analyzer-VCD-/) |

---

### Hardware, Hackathons & Security Work

- **[tracker](https://github.com/omchandra0907-jpg/tracker)** — Darknet threat-actor entity resolution and link analysis (`Neo4j` + `TF-IDF`) built for **Smart India Hackathon 2026 (PS SIH26151)**, qualifying through the IIT Madras internal round.
- **Drone IDS (PUSHPAK Grand Challenge, Techfest IIT Bombay)** — Live MAVLink UDP telemetry anomaly detector flagging GPS spoofing jumps, kinematic violations, and geofence breaches in a 5-member team.
- **C Crypto Suite & Nand2Tetris Toolchain** — From-scratch C implementations of `AES-CBC`, `Grain-128AEADv2`, and `SHA-256` alongside a Python Hack Assembler and VM Translator.
- **NSS IIT Madras Smart Sign Glove** — Wearable ESP32 + 5x flex-sensor + IMU gesture-to-speech translator streaming over BLE (3D mounts designed in Fusion 360).
- **CTFs & Hackathons** — Competed in **RAKSHAM AI Cybersecurity Hackathon** (`Nov 2026`) and documented a 10-challenge CTF writeup suite across Python sandbox escapes, Ghidra RE, SageMath ECC/RSA, and stack buffer overflows.

---

### Benchmarks & Verification

| System | Core Mechanism | Measured Proof |
|:---|:---|:---|
| `alchem-c` | 4-byte packed `cell_t` in 1D grid + single `write()` compositor | ASan & UBSan clean · 0 tick heap allocations · 60 FPS |
| `mirage-pot` | Copy-on-write in-memory POSIX VFS per SSH connection | 10/10 pytest suite · 0 host disk writes |
| `ghost-drop` | Dual-payload Argon2id + AES-256-GCM + noise floor equalization | Pixel drift $\le 1$ · $\text{PSNR} > 51.0\text{ dB}$ |
| `chrono-git` | Squarified treemap layout in one GPU `InstancedMesh` | 60 FPS WebGL · 1 draw call |
| `beat-lens` | Lock-free ring buffer + 48-band Hann rFFT + 2 Hz MFCC worker | Sub-ms FFT latency · 60 Hz / 2 Hz split |

---

### Stack

- **Systems & Low-Level:** `C99/C11`, `POSIX`, `termios`, `ASan/UBSan`, `Valgrind`, `GNU Make`, `Bash`
- **Security & Crypto:** `SSH Deception`, `MITRE ATT&CK`, `Ghidra`, `Argon2id`, `AES-256-GCM`, `Grain-128`, `SHA-256`, `Neo4j`
- **Graphics & DSP:** `TypeScript`, `Three.js`, `WebGL`, `HTML5 Canvas`, `rFFT`, `MFCC`, `NumPy`, `SciPy`
- **Environment & Hardware:** `Arch Linux (Hyprland)`, `RHEL 9`, `Kali`, `Neovim`, `ESP32`, `IEEE VCD`, `Fusion 360`

---

**Website:** [omchandra.me](https://omchandra.me) · **Email:** [omchandra0907@gmail.com](mailto:omchandra0907@gmail.com) · **LinkedIn:** [om-chandra](https://www.linkedin.com/in/om-chandra-198812425/)

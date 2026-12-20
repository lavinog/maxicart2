# Maxi Cart 2

A retro SNES Mode 7-inspired pet kart racer built with pure HTML5, CSS, and vanilla JavaScript — zero external JS dependencies, no build step, and 100% playable directly from `index.html` or GitHub Pages.

**Play Live:** https://lavinog.github.io/maxicart2/

---

## Features

- **Mode 7 3D Perspective Engine**: Hardware-accelerated WebGL Mode 7 ground rendering (with automatic Canvas 2D fallback), dynamic parallax skies, persistent tire skid marks, 3D billboards, and optional WebGL RGB Phosphor CRT / Scanline shaders with integer pixel snapping.
- **12 Playable Pet Racers** across 3 weight classes with custom 48×48 portraits, 8-angle 4-frame animated 56×56 kart sprites, unique stats, and synthesized pet voices:
  - **Balanced**: Maxi, Tito, Lexi, Lucy, Ditto
  - **Light**: Bruno, Frank, Bella, Tori
  - **Heavy**: Charlie, Winston, Dale
- **12 Distinct Tracks** across 3 Grand Prix Cups:
  - **Puppy Cup**: Bark Park, Kitchen Tile Dash, Sandy Paws Beach, Backyard Mudway
  - **Zoomies Cup**: Husky Snow Peaks, Midnight Cat Alley, Toybox Speedway, Rainbow Collar Road
  - **Adventure Cup**: Redwood Paws Forest, Lone Star Ranch, Metro Barkway, Lava Paws Caldera
- **5 Game Modes**:
  - **Grand Prix** (4-race cups with trophy podium & saved cup medals across 50cc / 100cc / 150cc)
  - **Quick Race** (pick any track, speed class, and custom Race Rules)
  - **Time Trial** (saved best times & local ghost playback)
  - **2-Player Local Split-Screen** (shared keyboard or gamepads)
  - **Online Multiplayer** (up to 4 human players + AI racers via WebRTC DataChannels, 5-character room codes, host pause sync, and automatic TURN relay fallback)
- **12 Arcade Power-Ups**: Biscuit Pack, Zoomies Treat, Triple Treats, Tennis Ball, Squeaky Toy, Yarn Ball, Catnip Star, Squirrel!, Flying Turkey, Retract Leash (position swap), Fresh Milk (giant mode), and Spaghetti Bowl.
- **End-of-Race Highlights ("MAXI TV")**:
  - **Race Awards** (`STANDINGS` / `AWARDS` tab on the Results screen: Fastest Lap, Sharpshooter, Drift King, Biggest Comeback, Race Dominator, Target Practice).
  - **3D Highlight Reel**: 20 Hz local replay buffer played back at 60 FPS with dynamic broadcast cameras, slow-motion impacts/finishes, live background playback behind Results, and full-screen `WATCH REEL` mode (works in Online Multiplayer too).
- **Procedural Web Audio Engine**: Sample-accurate `AudioContext.currentTime` lookahead music sequencer (Hi-Fi & Retro chiptune modes), spatial multi-kart engine audio, and synthesized sound effects.
- **Mobile & PWA Support**: Independent X/Y rectangular touch pad, dedicated pause/drift/item/rear buttons, fullscreen toggle, and "Add to Home Screen" support on Android and iOS.

---

## Running Locally

No build tools or dependencies are required:

1. Clone the repository:
   ```bash
   git clone https://github.com/lavinog/maxicart2.git
   ```
2. Open `index.html` directly in Chrome, Edge, Firefox, or Safari (or serve the folder with any static HTTP server).

---

## Controls

### 1-Player (Keyboard)
| Action | Keys |
| --- | --- |
| Drive / Steer | `Arrow Keys` or `W A S D` |
| Hop & Powerslide Drift | `Space` or `Shift` (release on Cyan / Orange / Purple sparks for mini-turbo) |
| Use / Hold Item | `X`, `E`, or `Enter` (hold `Back` + `Use` to fire Tennis Ball / Squeaky Toy rearward) |
| Rearview Camera | `V` |
| Horn | `H` or `C` |
| Pause / Mute | `Esc` or `P` / `M` |
| Debug Overlay | `F3` |

### 2-Player Split-Screen
- **P1 (Top):** `W A S D` drive, `Left Shift` / `Space` drift, `E` / `F` item, `Q` horn, `R` rearview.
- **P2 (Bottom):** `Arrow Keys` drive, `Right Shift` / `/` drift, `Enter` / `.` item, `'` horn, `\` rearview.

### Gamepad & Mobile Touch
- **Gamepad:** Stick / D-Pad steer, `A` / `RT` gas, `B` / `LT` brake, `RB` drift, `X` / `LB` item, `Y` rearview, `L3` / `R3` horn, `Start` pause.
- **Touch:** Bottom-left driving pad (independent horizontal steering & vertical throttle/brake), `DRIFT`, `USE`, `BACK`, and top-right `PAUSE` button.

---

## Project Structure

```text
MaxiCart2/
├── index.html            # Entry point, canvas shell, touch controls & PWA meta
├── styles.css            # Responsive scaling, CRT overlays & touch layout
├── manifest.json         # Web App Manifest for Android / desktop install
├── icon.svg              # Vector app icon
├── apple-touch-icon.png  # 180x180 iOS Home Screen icon
└── js/
    ├── storage.js        # LocalStorage save data, records, settings & rules
    ├── characters.js     # 12 racers & procedural pixel-art sprite generator
    ├── tracks.js         # 3 cups, 12 tracks, 2048x2048 procedural textures & props
    ├── audio.js          # Web Audio lookahead music sequencer & spatial SFX
    ├── net.js            # WebRTC multiplayer, SSE signaling & TURN ICE support
    ├── renderer.js       # WebGL/2D Mode 7 ground, 3D billboards, particles & HUD
    ├── engine.js         # Physics, AI, items, 20 Hz replay recorder & MAXI TV reel
    ├── crt.js            # WebGL RGB Phosphor CRT shader display
    ├── menus.js          # 100% canvas-rendered pixel arcade UI & Awards/Reel screens
    └── main.js           # App lifecycle, input/gamepad/touch routing & main loop
```

---

## Online Multiplayer Notes

Online rooms use WebRTC DataChannels for peer-to-peer race state with a lightweight SSE signaling relay and temporary HMAC TURN credentials for NAT traversal. Players can switch between the primary (`GCP`) and backup signaling relay in **Settings → Online Signal Relay**, or override the ICE credential endpoint via URL query parameters (`?iceUrl=...`).

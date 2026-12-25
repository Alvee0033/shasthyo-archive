# ShasthyoArchive UI Build Instructions (For Smaller Agents & Subagents)

## Reference Files
All visual & architectural references live in `docs/references/`:
- `06-ui-dashboard-reference.jpg` — **Primary visual spec (must match pixel-for-pixel in layout, palette, radii, spacing, and typography)**
- `01-admin-panel-flow.png` — Admin panel modules
- `02-nearby-healthcare-flow.png` — Nearby healthcare map/filters flow
- `03-doctor-profile-flow.png` — Doctor profile structure
- `04-application-modules-architecture.jpg` — Core application modules
- `05-public-website-flow.jpg` — Public website & Health ID auth flow

## Exact Design Tokens
- **Font**: `Plus Jakarta Sans` (400, 500, 600, 700)
- **Canvas background**: `#ECEEF3`
- **Card surface**: `#FFFFFF`, border-radius `28px`, subtle shadow `0 10px 30px -12px rgba(20, 21, 25, 0.06)`
- **Primary ink / active pill**: `#141519` (white text)
- **Muted text**: `#6B7280` / `#9CA3AF`
- **Chip / soft surface**: `#F3F4F8`
- **Violet accent (primary)**: `#9D7BFF`
- **Violet gradient**: `linear-gradient(135deg, #A78BFA 0%, #8B5CF6 100%)`
- **Violet soft (chart line)**: `#C4B5FD`
- **Critical badge**: `#F43F5E` (white text)
- **Warning dot**: `#FBBF24`

## Exact 3-Column Layout (`Test result` default view)
Outer padding: `p-4 md:p-6`, max-width `1440px`, centered.

1. **Top Navigation Bar**
   - Left pill group: `Dashboard`, **`Test result`** (active black pill), `Health plan`, `Messages`, `Doctors`, `My profile`, `Settings`
   - Right actions: Circular white `Search` button, `Bell` notification button, user avatar (all `rounded-full`)

2. **Main Grid** (`grid-cols-1 lg:grid-cols-12 gap-5`)
   - **Left (`lg:col-span-3`) — Interactive Multi-Layer Anatomy Viewer**
     - Renders `/anatomy-male.png` or `/anatomy-female.png` cleanly on `#ECEEF3`
     - Top-left vertical floating pill toggle: **Male** (purple active circle) / **Female**
     - Top-right compact **Layers** button opening animated layer toggles:
       - `Muscular` (default ON — base écorché layer)
       - `Cardiovascular` (default ON — animated pulsing arterial glow & beating heart ring)
       - `Nervous` (default OFF — glowing cyan/violet neural spine & branches SVG overlay)
       - `Skeletal` (default OFF — subtle ivory joint/ribcage highlight SVG overlay)
       - `Digestive` (default OFF — warm amber stomach/GI tract glow SVG overlay)
       - `Hotspots` (default ON — clickable frosted-glass circular organ pins)
     - Bottom-left floating circular `-` / `+` zoom buttons
     - 6 clickable frosted-glass circular hotspots: `brain`, `heart` (default active), `stomach`, `arm`, `thigh`, `knee`
   - **Center (`lg:col-span-4` or `xl:col-span-4`)**
     - **Patient Summary Card**: Avatar, `Howard Uumaki`, `28 year, male`, 4 compact gray pills: `AB+(Blood type)`, `78(Weight kg)`, `184 (Height cm)`, `23(BMI)`
     - **Biomarker & Clinical Details Card**:
       - Floating left overlapping frosted-glass card: `C-reactive protein (CRP)`, big `15`, red `25% ▲`, `mg/L` (updates dynamically when clicking any hotspot)
       - Top-right purple circular expand button (`#9D7BFF`)
       - `Clinical Details` + light gray date `03.01` + concise clinical note
     - **Heart Rate Monitoring Card**:
       - 7-day strip `Sun 26`..`Sat 01` with **`Tue 28`** as tilted black pill (`-rotate-12 bg-[#141519] text-white`)
       - Smooth light gray SVG line chart with striped vertical highlight pillar + floating purple pill `120`
       - Interactive bottom purple slider track with black triangular scrubber
   - **Right (`lg:col-span-5`)**
     - **Cardiovascular system Card**:
       - Title + coral `2 Critical issues` pill badge
       - Tabs: `♥ Heart rate` (purple underline active), `Blood pressure`, `ECG`, `CRP`
       - Smooth lavender spline SVG chart (`9:00`–`15:00`), vertical dashed guide, active purple dot at `12:00` pill, black tooltip **`85` / `avg bpm`** with pointer triangle
     - **Conditions & Blood Circulatory Bento Cluster**:
       - `Hypertension` chip
       - Featured **purple gradient** `Coronary Artery Disease` card (`Recession`, top-right arrow button, bottom-right white `+` button)
       - `2 instances` / **Blood Circulatory** white card with bottom purple `+` and doc icon buttons
       - Vertical right chips: `Vascular Aneurysm`, `Peripheral Artery Disease`
       - Bottom horizontal chips: `Nodal Tachycardia`, `Transient Amnesia`
     - **Heartbeat ECG Strip Card**:
       - Title `Heartbeat`, animated purple ECG waveform SVG
       - Right telemetry: `24 Sec` (yellow dot), `68 bpm, 2 m` (red dot)

## Rules for Subagents
- Use `'use client'` for interactive components.
- Strict TypeScript, zero `any`, clean modular props.
- Use Tailwind classes matching the tokens above — no harsh borders, no neon dark themes.
- Ensure smooth CSS transitions (`transition-all duration-300`) and subtle keyframe animations for active layers and ECG waveform.
- Never overwrite files owned by sibling subagents.

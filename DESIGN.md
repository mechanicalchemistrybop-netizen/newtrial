# DESIGN.md — Money Dashboard & Android APK (`v23.0`)

Synthesized from **`awesome-design-md`** (`VoltAgent/awesome-design-md`):
- **Primary banking shell:** `mercury` (`#171721` night, `#1E1E2A` raised, `#5266EB` indigo, `#9CB4E8` periwinkle, `#EDECFB` lavender tint, `#FBFCFD` day canvas, `#28253B` plum ink)
- **Editorial ledger structure:** `ramp` (`#F4F2F0` warm stone fills, `#DFDDDB` crisp hairlines, zero muddy shadows, two-tone headline hierarchy)
- **Financial typography:** `stripe` (`Inter`, `font-feature-settings: "tnum" 1, "ss01" 1`, lighter display weight `400`, negative tracking `-0.03em` to `-0.035em`)

## Color Tokens

### Mercury Night (Dark / Android OLED-friendly)
| Token | Value | Role |
|---|---|---|
| `--bg` | `#171721` | App canvas & desktop sidebar |
| `--surf` | `#1E1E2A` | Cards, panels, modals |
| `--surf2` | `#252534` | Secondary pills & inset wells |
| `--line` | `rgba(237, 237, 243, 0.09)` | Hairline borders & row dividers |
| `--ink` | `#EDEDF3` | Primary text & figures |
| `--muted` | `#A3A3B2` | Labels & metadata |
| `--primary` | `#5266EB` | Active pills, CTAs, primary series |
| `--peri` | `#9CB4E8` | Loans bar, chart strokes, subtle tags |
| `--up` | `#34D399` | Gains & positive deltas |
| `--dn` | `#F87171` | Dues, overdue, losses |
| `--warn` | `#EAB308` | Credit cards & liquidity |
| `--dock` | `#13131C` | Flush bottom navigation |

### Mercury Day + Ramp Stone (Light / Web Desktop)
| Token | Value | Role |
|---|---|---|
| `--bg` | `#FBFCFD` | Workspace canvas |
| `--surf` | `#FFFFFF` | Cards & ledger surface |
| `--surf2` | `#F4F2F0` | Stone headers, pill bars, secondary surfaces |
| `--lavender` | `#EDECFB` | Highlighted Portfolio summary card & soft tags |
| `--line` | `#DFDDDB` | Crisp `1px` card & row hairlines |
| `--ink` | `#28253B` | Headings, primary text, figures |
| `--muted` | `#554E7B` | Secondary labels & nav metadata |
| `--primary` | `#5266EB` | Primary CTA pill, active indicator |
| `--up` | `#008254` | Gains & positive deltas |
| `--dn` | `#C84B31` | Dues, overdue, losses |
| `--warn` | `#B7791F` | Credit cards & liquidity |

## Switchable Looks (`fdUiLook`)
1. **`mercury`** (`v23.0`, default) — Mercury Night/Day + Ramp Stone + Stripe Tabular
2. **`paper`** (`v22.1`) — Paper & Graphite Emerald
3. **`impeccable`** (`v20.1`) — Forest & Alabaster Operate Mode
4. **`joy`** (`v20.0`) — Source Serif 4 + Forest Joy Dashboards
5. **`coinbase`** (`v24.0`) — Institutional Wealth (`#0052FF`, `#FFFFFF`/`#0A0B0D`, `#05B169`/`#CF202F`, mono numerals, `24px` cards, `100px` pill CTAs)

## v24.1 · React Bits UI & Motion Layer
Pure CSS + vanilla JS adaptation of [`DavidHDev/react-bits`](https://github.com/DavidHDev/react-bits) patterns (`Aurora`, `DotGrid`, `ShinyText`, `BorderGlow`, `Counter`, `MagicBento`, `SpotlightCard`, `BellToggle`, `GlassSurface` Dock, `GradualBlur`, `RubberSegment`, `GlareHover`, `SwipeRow`, `CardSwap`/`HoloCard`, `SloshGauge`, `SpringCheck`, `AnimatedList`, `SpecularButton`, `SwipeToast`, `TiltedCard`, `ElasticSlider`, `SlideCommit`) with zero new dependencies and a persistent **Motion effects: On / Reduced** toggle in Profile Settings (`localStorage: fdRbMotion`).

## v24.2 · Full Proposal Implementation
Implemented floating `GlassSurface` pill Dock, visible mobile `ShinyText` ticker, rounded `BorderGlow` odometer hero, tinted `SpotlightCard` bento tiles, `RubberSegment` pill Portfolio tabs + `LogoLoop` live movers rail + individual 20px holding cards, `CardSwap`/`HoloCard` deck + liquid `SloshGauge` right at top of Loans & Cards, 2×2 dark Activity Realised P&L, compact Sell sheet (`TiltedCard`, `ElasticSlider`, 3-up preview, visible `SlideCommit`), and asymmetric Desktop `MagicBento` workspace.

## v24.3 · unslop-anything Treat Pass
Fixed `Retire & Liquid` double-count, stripped leaked dev badges (`BorderGlow`, `HoloCard`, `SloshGauge`, `TiltedCard`, `React Bits` copy), added keyboard/ARIA parity across custom controls, fixed `#CF202F` badge & Loans contrast, synced utilization rounding, and removed remaining Coinbase Dark green tints.

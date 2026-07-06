# AJ AI Coach — Design Brief

**Tone:** Premium, futuristic, competitive, Gen Z. Dark mode sports app with cinematic depth.

**Differentiation:** Gold accent sparingly on CTAs and active states. Luxury shadows create elevation. Space Grotesk display pairs with General Sans body. Cards float on black gradient. Live data visualization with metric-pulse animations. Sport-specific zone colors for intensity tracking, heatmaps for court tendencies, and biomechanics risk zones.

## Color Palette

| Token | OKLCH | Usage |
|-------|-------|-------|
| Background | 0.12 0 0 | Main surface (black) |
| Primary (Gold) | 0.68 0.15 70 | CTAs, active states |
| Card | 0.15 0.01 260 | Elevated card surfaces |
| Foreground | 0.92 0.01 260 | Text on dark backgrounds |
| Destructive | 0.65 0.2 25 | Warnings, errors |
| Zone Recovery | 0.60 0.12 240 | Low-intensity training zone |
| Zone Aerobic | 0.50 0.18 150 | Aerobic training zone |
| Zone Threshold | 0.68 0.15 70 | Threshold effort (gold) |
| Zone VO2 | 0.58 0.20 30 | VO2 max zone (orange) |
| Zone Max | 0.50 0.22 20 | Maximum effort (red) |
| Heatmap Cold | 0.48 0.15 240 | Low court activity (blue) |
| Heatmap Hot | 0.55 0.22 30 | High court activity (red) |
| Risk Low | 0.72 0.12 140 | Low injury risk (green) |
| Risk Critical | 0.48 0.20 20 | High asymmetry risk (red) |

## Typography

| Role | Font | Usage |
|------|------|-------|
| Display | Space Grotesk | Headlines, metrics, feature titles |
| Body | General Sans | Paragraphs, labels, descriptions |
| Mono | Geist Mono | Technical data, timings, zone values |

## Feature Screens

| Screen | Component | Interaction | Animation |
|--------|-----------|-------------|----------|
| Training Intensity | 5-zone pie chart | Hover zone → highlight segment | metric-pulse on active zone |
| Shot Patterns | Court heatmap grid | Tap zone → show attack stats | heatmap-glow on hot zones |
| Form Momentum | Trend line + confidence band | Scroll timeline → reveal streak | slide-up on chart load |
| Injury Risk | Body diagram + hot spots | Hover body area → risk detail | risk-alert pulse on critical |

## Structural Zones

| Zone | Background | Border | Shadow | Usage |
|------|-----------|--------|--------|-------|
| Header | Background | None | None | Navigation, title |
| Content | Background | None | None | Main scrollable area |
| Card | Card + 1px border | Border | elevated | Data cards, analysis |
| Zone Card | Card | Subtle zone border | zone-card | Intensity/heatmap zones |
| Risk Zone | Card | Risk color border | risk-alert | Injury risk hot spots |

## Component Patterns

- **Intensity Zones:** 5 concentric segments with zone labels (Recovery, Aerobic, Threshold, VO2, Max). Gold highlight on active zone.
- **Court Heatmap:** 9-cell grid (service boxes + baselines + net). Gradient cold→warm→hot. Shows attack patterns in warm/hot, vulnerabilities in cold.
- **Momentum Chart:** Line chart + confidence band above/below. Gold line for actual trend, lighter band for ±1 std dev. X-axis: session timeline. Y-axis: technique score.
- **Body Diagram:** Stick figure with heat zones (shoulders, elbows, knees, ankles, core). Risk color coding: green (low) → yellow (medium) → red (critical).
- **Metric Labels:** Uppercase gray (0.65rem, 700 weight, 0.12em tracking).
- **Buttons:** Gold background (primary), dark card background (secondary). No outlines.

## Motion & Animation

| Animation | Duration | Usage |
|-----------|----------|-------|
| metric-pulse | 2s infinite | Live metric updates |
| zone-pulse | 2.5s infinite | Active intensity zone emphasis |
| heatmap-glow | 3s infinite | Court activity hot zones |
| risk-alert | 2s infinite | Critical biomechanics asymmetry |
| slide-up | 0.4s | Card/chart entrance |
| fade-in | 0.3s | Text reveal |
| transition-smooth | 0.3s | All interactive state changes |

## Constraints

- No rainbow palettes. 3–4 colors max (black, gold, blues, reds for zones).
- Gold used sparingly — only primary CTAs, active states, threshold zone.
- Zone colors follow intensity semantics (cool recovery → hot max effort).
- No glow/neon shadows. Luxury shadows only.
- Mobile-first responsive. Bottom nav on small screens.

## Signature Detail

Gold metric-pulse on live data. Zone cards emerge with slide-up. Court heatmap glows on activity clusters. Risk zones pulse with alert animation. Premium sans-serif pairing feels athletic and refined. Intensity zones create competitive context visualization.

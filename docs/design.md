# Riverbank visual identity

The **Riverbank** theme draws its forest greens, cream lettering and warm wood tones from the [beaver logo](assets/damn-beavers-logo.png). The sticky header keeps the calendar, pause control and resource counts visible while you scroll.

## Typography

**Fraunces** gives panel headings their distinctive serif lettering. **DM Sans** covers controls, descriptions and statistics. The clock and resource counters use tabular figures so each digit takes up the same width as values change. The game serves both variable fonts locally as WOFF2 files.

## Color palette

| Theme token | Hex | Interface role |
| --- | --- | --- |
| `canvas` | `#111A16` | Page background |
| `panel` | `#1C2A23` | Dashboard panels and resource counters |
| `inset` | `#16221C` | Daily food balance, action backgrounds and activity log |
| `raised` | `#25372D` | Icon backgrounds and hover states |
| `line` | `#384D40` | Borders and dividers |
| `ink` | `#F6EAD4` | Headings, labels and values |
| `muted` | `#B5C2B3` | Costs, timestamps and secondary text |
| `gold` | `#F4CB85` | Gather Berries, keyboard focus, population and reserve warnings |
| `gold-ink` | `#2B2116` | Text and icons on gold backgrounds |
| `bark` | `#E8B38B` | Wood count and conversion actions |
| `moss` | `#A8D19C` | Berries, fields and health recovery |
| `river` | `#A5D2C7` | Mud counter, lodges, panel icons and informational messages |
| `danger` | `#FFAC9B` | Food shortages, low health and errors |

## Layout and feedback

On phones, **Village Actions** appears first. From 768 px, colony details and actions sit side by side above statistics and the activity log. From 1024 px, actions occupy the wider center column, with colony details on the left and the log on the right.

**Gather Berries** has a solid gold background. **Gnaw Wood**, **Berry Field** and **Lodge** gain a colored border when you can afford them. Costs and benefits stay visible while the buttons are disabled. A gold outline marks keyboard focus.

Edit the [Tailwind theme](../tailwind.config.js) for colors and font stacks, [shared styles](../src/styles/globals.css) for typography and control states, and [Home](../src/pages/Home/Home.tsx) for the responsive grid.

## Header graphics

The [source PNG](assets/damn-beavers-logo.png) is used by the README. Keep it outside `public/` so Vite ships only the optimized variants and [SVG favicon](../public/favicon.svg). If the artwork changes, regenerate the transparent WebP files from the repository root with the `cwebp` encoder.

```bash
for width in 192 384 576; do
  cwebp -quiet -q 90 -m 6 -sharp_yuv -resize "$width" 0 docs/assets/damn-beavers-logo.png -o "public/damn-beavers-$width.webp"
done
```

[AppBar](../src/components/layout/AppBar/AppBar.tsx) displays the logo at 144 or 176 CSS pixels wide. Check the icon at 16 and 32 pixels on both light and dark backgrounds.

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

The colony view fills the dashboard width below the header. Its riverbank illustration keeps the same aspect ratio at every screen size. In development, **Debug Panel** sits directly beneath it and contains Statistics and a collapsible, scrollable Game Constants table. Phones show **Village Actions** first in the panel grid. From 768 px, colony details and actions sit side by side above the activity log. From 1024 px, actions occupy the wider center column, with colony details on the left and the log on the right.

[ColonyView](../src/features/colony/components/ColonyView/ColonyView.tsx) picks the illustration from the in-game calendar and layers a transparent PixiJS canvas over it once the colony has residents. All four backgrounds share the same 3:1 framing so the beavers stay on the banks when the season or viewport changes. Each resident adds one sprite. Pausing the game or enabling reduced motion keeps the sprites still.

[RiverEffects](../src/features/colony/components/ColonyView/RiverEffects.tsx) places a transparent canvas between the panorama and the sprites. The painted foam and surface flecks follow curved paths traced along the bends. The caustic mesh brightens in the shallows and foreground. All passes are clipped to the river. Each season sets the current speed and the color and brightness of its highlights. The effects stay still when the game is paused or reduced motion is enabled.

**Gather Berries** has a solid gold background. **Gnaw Wood**, **Berry Field** and **Lodge** gain a colored border when you can afford them. Berry Field, Gnaw Wood and Convert surplus appear when first affordable, then stay visible with their costs while disabled. Obtaining wood introduces Lodge. Village Actions keeps the name, price and immediate result on each button. Tooltips hold yields, owned buildings, unlocks, food reserves and winter housing comparisons. Hover or keyboard focus reveals them, including on disabled actions. Escape dismisses them. Wood and Mud header counters appear only with positive balances. All available panels start expanded, and the browser remembers collapse choices. Your Beavers appears only while residents are present. Activity Log has its own vertical scroll area. A gold outline marks keyboard focus.

Edit the [Tailwind theme](../tailwind.config.js) for colors and font stacks, [shared styles](../src/styles/globals.css) for typography and control states, and [Home](../src/pages/Home/Home.tsx) for the responsive grid.

## Winter planning

For banks, show the mud already available and the remaining digger-days. For conversions, compare the reserve with the coming winter's deficit at current staffing. Keep the lodge forecast labeled for full housing so the two populations are easy to distinguish. Check readable prices on narrow screens and keyboard access before relying on a warning.

## Header graphics

The [source PNG](assets/damn-beavers-logo.png) is used by the README. Keep it outside `public/` so Vite ships only the optimized variants and [SVG favicon](../public/favicon.svg). If the artwork changes, regenerate the transparent WebP files from the repository root with the `cwebp` encoder.

```bash
for width in 192 384 576; do
  cwebp -quiet -q 90 -m 6 -sharp_yuv -resize "$width" 0 docs/assets/damn-beavers-logo.png -o "public/damn-beavers-$width.webp"
done
```

[AppBar](../src/components/layout/AppBar/AppBar.tsx) displays the logo at 144 or 176 CSS pixels wide. Check the icon at 16 and 32 pixels on both light and dark backgrounds.

---
name: PennyCart
description: Everyday-essentials price finder dressed in the store's own wayfinding, numbered aisle signs over a ruled, cheapest-first list.
colors:
  navy: "#123063"
  navy-deep: "#0c2450"
  on-navy: "#ffffff"
  on-navy-soft: "#c9d4ea"
  ground: "#eef1f5"
  paper: "#ffffff"
  ink: "#14213d"
  muted: "#4f5b6d"
  rule: "#cfd6e1"
  hanger: "#8b95a7"
  aisle-food: "#2e7d3a"
  aisle-household: "#b35a0c"
  aisle-cleaning: "#0f7491"
  aisle-hygiene: "#6b4a9b"
  lowest: "#ffd23f"
  heart-off: "#6b7689"
  heart-on: "#c8283f"
  focus: "#1d5bd8"
  error: "#b42318"
typography:
  sign-numeral:
    fontFamily: "Barlow Condensed, Barlow, system-ui, sans-serif"
    fontSize: "6rem"
    fontWeight: 700
    lineHeight: 0.78
    fontFeature: "tnum"
  sign-title:
    fontFamily: "Barlow Condensed, Barlow, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1
  wordmark:
    fontFamily: "Barlow Condensed, Barlow, system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.005em"
  price:
    fontFamily: "Barlow Condensed, Barlow, system-ui, sans-serif"
    fontSize: "2.1rem"
    fontWeight: 700
    lineHeight: 1
    fontFeature: "tnum"
  headline:
    fontFamily: "Barlow Condensed, Barlow, system-ui, sans-serif"
    fontSize: "1.6rem"
    fontWeight: 700
    lineHeight: 1.1
  sign-label:
    fontFamily: "Barlow Condensed, Barlow, system-ui, sans-serif"
    fontSize: "1.1rem"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "0.01em"
  tag-label:
    fontFamily: "Barlow Condensed, Barlow, system-ui, sans-serif"
    fontSize: "0.85rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.02em"
  title:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "1.05rem"
    fontWeight: 600
    lineHeight: 1.3
  body:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.45
  meta:
    fontFamily: "Barlow, system-ui, sans-serif"
    fontSize: "0.92rem"
    fontWeight: 400
    lineHeight: 1.45
rounded:
  tag: "3px"
  chip: "4px"
  control: "6px"
  panel: "8px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  gutter: "32px"
  gutter-phone: "16px"
components:
  button-primary:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.on-navy}"
    typography: "{typography.sign-label}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "46px"
  button-primary-hover:
    backgroundColor: "{colors.navy-deep}"
  button-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.navy}"
    rounded: "{rounded.control}"
    padding: "0 18px"
    height: "44px"
  button-secondary-hover:
    backgroundColor: "{colors.ground}"
  search-field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "4px"
    height: "52px"
  aisle-tab:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.on-navy-soft}"
    typography: "{typography.sign-label}"
    rounded: "{rounded.control}"
    padding: "0 16px"
    height: "46px"
  aisle-tab-hover:
    backgroundColor: "{colors.navy-deep}"
    textColor: "{colors.on-navy}"
  aisle-tab-active:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
  aisle-marker-food:
    backgroundColor: "{colors.aisle-food}"
    textColor: "{colors.on-navy}"
    rounded: "{rounded.chip}"
    size: "26px"
  aisle-marker-household:
    backgroundColor: "{colors.aisle-household}"
    textColor: "{colors.on-navy}"
    rounded: "{rounded.chip}"
    size: "26px"
  aisle-marker-cleaning:
    backgroundColor: "{colors.aisle-cleaning}"
    textColor: "{colors.on-navy}"
    rounded: "{rounded.chip}"
    size: "26px"
  aisle-marker-hygiene:
    backgroundColor: "{colors.aisle-hygiene}"
    textColor: "{colors.on-navy}"
    rounded: "{rounded.chip}"
    size: "26px"
  aisle-sign:
    textColor: "{colors.on-navy}"
    typography: "{typography.sign-title}"
    rounded: "{rounded.panel}"
    padding: "22px 22px 18px"
    width: "272px"
  shelf-list:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.panel}"
  shelf-row:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.title}"
    padding: "12px 10px 12px 16px"
  price-tag:
    textColor: "{colors.ink}"
    typography: "{typography.price}"
  price-tag-lowest:
    backgroundColor: "{colors.lowest}"
    textColor: "{colors.ink}"
    typography: "{typography.price}"
    rounded: "{rounded.tag}"
    padding: "4px 8px 3px"
  page-button:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.sign-label}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "44px"
  page-button-active:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.on-navy}"
  text-field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "46px"
  dialog:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.panel}"
    padding: "24px"
    width: "420px"
---

# Design System: PennyCart

## Overview

**Creative North Star: "Aisle Signs"**

The store's own wayfinding is the interface. The header is the store ceiling in sign navy; departments are numbered overhead aisle markers hanging from its lower edge; the open aisle hangs above the list on two wires, painted in its department colour, listing what it stocks. Below it the shelf is a single ruled list on white paper, one hairline between rows, prices set large in condensed sign lettering, and the cheapest item carrying the one piece of sale-tag yellow on the screen.

The system is dense and scannable rather than decorative. Colour is spent on wayfinding (which aisle you are in) and on one signal (which price is lowest); everything else is navy, ink, grey floor and white paper. Depth is the depth of a hung sign: a soft neutral drop under the sign panel and the dialog, nothing else lifted. The world replaced the earlier teal card-grid template look and does not return to it.

**Key Characteristics:**
- Navy shell, cool grey floor, white ruled shelf.
- One colour per department, living only on aisle markers, tab chips, row aisle chips and the hanging sign.
- Sale-tag yellow reserved for the single lowest price.
- Barlow Condensed for everything that is a sign or a price; Barlow for reading text.
- Drawn SVG icons, hairline rules, no emoji.

## Colors

A sign-shop palette: one deep navy, four saturated department paints, one reserved sale-tag yellow, and cool neutrals for floor, paper and type.

### Primary
- **Aisle-Sign Navy** (`navy`): the header ceiling, primary and search buttons, the active page button, the modal icon tile, and the sign colour for All Items and Favorites. **Sign Navy Deep** (`navy-deep`) is its hover and pressed state and the count pill on tabs.

### Secondary: department paints
Each department owns one paint. It appears on that department's numbered marker in the tab row, its chip on rows (shown in All Items, Favorites and search results), its entries in the All aisles sign, and the full hanging sign panel when that aisle is open. White text sits on every paint at 4.7:1 or better.
- **Produce Green** (`aisle-food`): Aisle 1, Food.
- **Hardware Orange** (`aisle-household`): Aisle 2, Household.
- **Rinse Aqua** (`aisle-cleaning`): Aisle 3, Cleaning Supplies.
- **Pharmacy Plum** (`aisle-hygiene`): Aisle 4, Hygiene. Plum, not rose, so the saved-heart red stays a state colour no aisle shares (2026-12-10).

### Tertiary: the reserved tag
- **Sale-Tag Yellow** (`lowest`): the background of the lowest price when the list compares one product across stores (a sign word or a search), with ink type on it. Nothing else on the page is this yellow. Text selection uses navy and the aisle-tab focus ring uses white, so the yellow stays reserved.

### Neutral
- **Ink** (`ink`): all body type, product titles, prices, retailer names, and type on the yellow tag.
- **Shelf Grey** (`muted`): status line, sizes and unit prices, placeholders, empty-state copy, the footer.
- **Floor Tile** (`ground`): page background, the active tab (so it reads as cut out of the ceiling), hover fills on light controls, image placeholders.
- **Paper** (`paper`): the shelf list, dialog, footer, search bar, secondary buttons.
- **Ruling Grey** (`rule`): every hairline, row dividers, list and pagination borders, field borders.
- **Wire Grey** (`hanger`): the two hanger wires above the sign, and the bag glyph in empty thumbnails.
- **Ceiling Mist** (`on-navy-soft`): secondary type on navy (tagline, inactive tabs, sign-out link).
- **State colours:** `focus` blue for the default focus ring, `heart-on` red and `heart-off` slate for the save heart, `error` red for form errors only.

### Named Rules
**The One Yellow Rule.** Sale-tag yellow (`#ffd23f`) marks the single lowest price on the page and nothing else, and only when the list compares one product across stores. Browse views rank unlike items (beans against bread), so they carry no tag (re-critique, 2026-12-10). No department paint may sit near it in hue, and it may never be used as an aisle colour; equally no aisle paint may be used to mark cheapness. (User correction 2026-12-10: the Food green had read as the cheapest highlight.)

**The Paint Stays On The Sign Rule.** A department colour appears only on that department's aisle marker, tab chip, row aisle chip and hanging sign. Rows, prices, buttons, links and backgrounds stay navy, ink and neutral.

**The Ink Retailer Rule.** Retailer names (Walmart, Kroger, Target, Meijer, Amazon) are set in bold ink, never in brand colours. Colour on this screen belongs to the aisles and the lowest tag.

## Typography

**Display Font:** Barlow Condensed 600/700 (with Barlow, system-ui)
**Body Font:** Barlow 400/500/600/700 (with system-ui)

**Character:** Barlow Condensed is the lettering on the store's hanging signs and shelf tags: narrow, upright, numeric. Barlow is its plain-text sibling for titles and meta, so signs and reading text share one skeleton.

### Hierarchy
- **Sign numeral** (700, 6rem, 0.78, tabular): the aisle number on the hanging sign. 2.9rem on phones.
- **Sign title** (700, 2.25rem, 1): department name on the sign. 1.65rem on phones.
- **Wordmark** (700, 2rem, 1): "PennyCart" in the header. 1.65rem on phones.
- **Price** (700, 2.1rem, 1, tabular): every price. Currency sign and cents at 0.55em, raised 0.12em like a shelf tag. 1.75rem on phones.
- **Headline** (700, 1.6rem, 1.1): dialog titles.
- **Sign label** (600, 1.05 to 1.25rem, 0.01em tracking): aisle tabs, sign contents, primary and search buttons, page numbers.
- **Tag label** (700, 0.85rem, 0.02em): the word "Lowest" above the yellow tag; the only text that announces a price state.
- **Title** (Barlow 600, 1.05rem, 1.3): product names in rows.
- **Body** (Barlow 400, 16px, 1.45): base text.
- **Meta** (Barlow 400, 0.92rem): sizes and the status line; retailer name in the same line at 700 ink.
- **Unit price** (Barlow 400, 0.85rem, muted, tabular): under the price on the tag, the way a shelf tag carries it.

### Named Rules
**The Sign Lettering Rule.** If it would be painted on a sign or printed on a shelf tag (aisle numbers, department names, prices, buttons that act like signs), it is Barlow Condensed. If it is read as a sentence, it is Barlow.

**The Tabular Price Rule.** Prices, aisle numbers and page numbers use tabular figures so columns of prices line up.

## Layout

A centred container (max 1120px, 32px side gutter) on the floor-grey ground. The header stacks three bands inside navy: wordmark with location and sign-in, a full-width white search bar, then the aisle tabs sitting on the header's bottom edge. The main area is a two-column grid: a 272px hanging sign column (sticky, 40px of wire above the panel) and the shelf column (status line, ruled list of six rows, centred pagination), 32px apart.

Rows are a four-track grid: 60px photo, flexible title and meta, right-aligned price, 44px save heart, 18px gaps.

At 760px and below the gutter drops to 16px, the tagline hides, button labels shorten ("Search", "Sign in"), and the tabs wrap to two rows. The sign collapses into a compact band above the list (wires 22px, number and name on one line), its contents becoming a single horizontally scrolling row of dark chips that fades at the right edge. Rows become three columns: 52px photo, title spanning two lines, price over heart.

## Elevation & Depth

Flat by default; depth comes from colour blocks (navy ceiling, grey floor, white paper) and hairlines. Two elements are lifted, both with neutral black shadows that fall below them like a hung object, never coloured or offset sideways.

### Shadow Vocabulary
- **Hung sign** (`box-shadow: 0 14px 28px -18px rgba(0, 0, 0, 0.5)`): the aisle sign panel only.
- **Dialog** (`box-shadow: 0 24px 48px -20px rgba(0, 0, 0, 0.5)`): the location dialog, over a navy-tinted scrim (`rgba(8, 22, 50, 0.72)`).

### Named Rules
**The Neutral Shadow Rule.** Shadows are black at reduced opacity, offset straight down, with a negative spread so they read as hang, not glow. No coloured shadows, no hard offset shadows.

## Shapes

Gently squared signage. Controls take a 6px corner; panels (sign, shelf list, dialog) 8px; small chips (aisle numbers, photos, search inner field) 4px; the yellow lowest tag a tighter 3px like a cut shelf label. Aisle tabs round only their top corners so the active tab reads as a tab cut out of the ceiling. Fully round shapes are reserved for the save heart's hit area, avatars and the favourites count pill. Borders are 1px in the ruling grey; the shelf list clips its rows to its corners.

## Components

### Buttons
- **Shape:** squared signage (6px).
- **Primary:** navy fill, white Barlow Condensed 600 at 1.1rem, 46px tall ("Use my current location"). The search submit is the same treatment at 44px inside the search bar.
- **Hover:** navy deepens; colour transitions 0.2s on the shared ease-out.
- **Secondary / ghost:** white fill, 1px navy border and navy Barlow 600 text, 44 to 46px tall; hover fills floor grey. Used for retry, "Search all aisles", "Clear search", "Save ZIP".
- **Text button:** no fill, shelf-grey Barlow 600, darkens to ink on hover (dialog Cancel).
- **On navy:** the location control is transparent with a navy-deep hover; Google sign-in is a white button with ink text and the Google mark in its own colours.

### Aisle tabs (navigation)
- **Style:** Barlow Condensed 600, 1.1rem, ceiling-mist text on navy, top corners rounded, 46px tall (44px on phones).
- **Marker:** each department tab leads with a 26px square numbered chip in its paint (22px on phones). All Items and Favorites carry no number; Favorites carries a navy-deep count pill.
- **States:** hover fills navy-deep with white text; active fills floor grey with ink text, joining the page below.

### Hanging aisle sign (signature component)
A panel in the open aisle's paint, hung from two 2px wire-grey wires. It carries the aisle number at sign-numeral size, the department name, a rule in 40% white, and the aisle's staples as quick-search buttons in Barlow Condensed (underline appears on hover and focus). All Items lists the four aisles with their numbered chips; Favorites shows a heart and a one-line note. When the aisle changes the panel swings in from slightly above with a 1.5 degree tilt (0.5s ease-out) and its paint cross-fades (0.35s).

### Shelf list and rows
- **Container:** one white panel, 1px ruling border, 8px corners, rows divided by 1px rules.
- **Row:** photo, title (whole row is the link; title underlines on row hover), meta line with bold ink retailer and size, then the price tag (price, unit price under it) and save heart. Hover tints the row a near-white blue-grey.
- **Row aisle chip:** in mixed views a 20px numbered chip in the item's department paint follows the meta line.
- **Loading:** skeleton rows share the row grid with a floor-grey shimmer.
- **Empty and error:** centred shelf-grey sentence with secondary buttons that offer the way out.

### Price tag and lowest tag
Prices are Barlow Condensed 700 with a small raised currency sign and cents. In a one-product comparison (sign word or search), the first row gets the tag: the price sits on a sale-tag yellow block (3px corners) with "Lowest" above it in the tag label style, and its accessible name adds "lowest price". Only one tag per page.

### Save heart
44px round hit area, 22px drawn heart in slate; hover tints red on a floor-grey disc, saved state is solid red, and saving pops the heart from 70% scale (0.32s).

### Inputs / Fields
- **Search:** a white bar (6px corners, 4px inner padding) holding a borderless 44px field with a drawn magnifier at left and the navy submit at right.
- **ZIP field:** 46px, 1px ruling border, 6px corners, Barlow 1rem.
- **Focus:** 3px solid focus-blue outline, 2px offset, on every button, link and input; white on the coloured sign.
- **Error:** error red text below the form at 0.92rem.

### Pagination
44px square page buttons in white with a ruling border and Barlow Condensed numerals; hover borders navy; current page is solid navy; disabled is greyed.

## Do's and Don'ts

### Do:
- **Do** keep the reserved sale-tag yellow (#ffd23f) on the single lowest price, with ink type on it and the "Lowest" label above.
- **Do** confine each department paint to its aisle marker, tab chip, row aisle chip and hanging sign.
- **Do** set retailer names in bold ink.
- **Do** use Barlow Condensed with tabular figures for prices, aisle numbers and sign text, and Barlow for titles and meta.
- **Do** separate rows with 1px ruling-grey hairlines inside one white list rather than separate cards.
- **Do** draw icons as inline SVG strokes in currentColor.
- **Do** keep touch targets at 44px or more, and collapse motion under prefers-reduced-motion.

### Don't:
- **Don't** give any aisle a hue near the sale-tag yellow, and don't mark cheapness with an aisle paint (the Food green once read as the cheapest highlight).
- **Don't** use the yellow for selection, focus rings, badges or decoration.
- **Don't** colour retailer names, prices or rows with retailer brand colours or department paints.
- **Don't** use coloured or hard offset shadows; elevation is the two neutral hang shadows above.
- **Don't** go back to the teal card-grid grocery look this world replaced.
- **Don't** use emoji as icons.

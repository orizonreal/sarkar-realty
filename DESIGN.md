# Design plan

Short version of the decisions behind the site. The brief is `PROMPT.md`.

## Idea

The site is a tool first. A buyer states one number, their budget, and sees what it reaches. Everything else stays quiet so the budget line and the 3D art carry the personality.

## Colour

White page, Mist (`#EDF5F0`) for a few full-width sections, Banyan (`#0F5A3C`) for buttons, links and the footer, Leaf (`#3E9B63`) for lines and active states, Ink (`#17231D`) for text. Lime (`#C6F000`) appears in one role: "your budget", meaning the slider handle and the figure beside it. Two functional tones sit outside the palette: a grey-green (`#4C5E54`) for secondary text and a dark red (`#A3211B`) for form errors only.

## Type

Anek Latin only, as one variable file cut down to the axes and characters we use (weight 400 to 700, width 75 to 100). Headings are 600 weight at about 84% width with line height near 1. Body is 400 at normal width, 17 to 18px, line height 1.6. Prices use tabular figures.

## Layout

12 columns, 1280px content width, text starts on the left edge. Project pictures lead: one large picture opens every project page, phones show them from edge to edge, and lists give them two thirds of the width. They are square-cornered and uneven in size. Buttons and inputs have a 6px radius. No shadows. Lists are divided by lines, not boxed into cards.

### Home, phone (390 x 844)

    [logo]                 [call] [menu]
    Find the right home in Kolkata
    or Pune, at your budget
    supporting line
              [ hero art, 240px ]
    Your budget            [ ₹1 Cr ]  <- lime
    ----o--------o-oo---(●)----------o--
    [Under 75 L][75 L to 1.5 Cr][Above 1.5 Cr]
    ======= Call | WhatsApp | Book visit =======
    4 projects start at or below ₹1 crore   (swipe row) ->

### Home, desktop (1440 x 900)

    [logo]      Projects Services Guide About Contact   +91…  [Book a site visit]
    Mist ------------------------------------------------------------
    Find the right home            |
    in Kolkata or Pune,            |       hero art, large,
    at your budget                 |       standing on the section edge
    supporting line                |
    Your budget  [₹1 Cr]           |
     |DTC  |Rhythm |Spacia |Nirvana            |Crown
    ----o----o---oo--(●)---o-------------------o---
    White: matching projects, closest first

After that: all six (two uneven pairs, one row with text beside it, one full width), areas (Mist, all four pieces of art standing on the bottom edge of the section), Madhyamgram comparison (ruled table under a picture of each project), Monotosh (name set very large), five steps (one numbered line), EMI, guide preview (Mist), visit form.

## Checked against the brief

| Risk of looking generic | What we do instead |
|---|---|
| Centred hero over a photo with a form card | Working budget line in the hero, left-aligned, art on Mist |
| Grid of identical cards | Three different project layouts: swipe row, uneven editorial, ruled list on `/projects` |
| Strip of statistics | None. We have no verified company figures to show |
| Three icon boxes for services | One long page, art at different sizes and sides, one text-only service |
| Empty grey boxes where photos are missing | Every project has pictures. A new one without any gets its name on a Mist panel |

## Art with cut edges

Two files are cut inside the picture, so they need a fixed place.

- **Train** (`area-sector-v`): the rails are cut at the bottom and left. The section ends just under the wheels, so the rails run into its edge.
- **Hands** (`service-buying-help`): both sleeves are cut. The art runs from the left screen edge to the start of the Mist area, or across the whole screen on phones.

`tool-compare` is not used. The comparison shows the two real projects, and art must not sit beside a project name.

## Behaviour

Motion only answers an action, apart from one settle of the hero image on load. The budget line works by touch, mouse and keyboard, and without JavaScript the page is a plain list of six projects.

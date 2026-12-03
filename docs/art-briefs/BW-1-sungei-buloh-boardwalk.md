# Sungei Buloh lookout boardwalk (BW-1)

The raised east–west boardwalk uses a painted deck, timber pilings and a front
rail. The deck is the walkable surface. The pilings sit under it over the water,
and the rail can cover part of a character who walks behind it.

The 1254 × 1254 source sheet has four equal cells in a 2 × 2 grid. Use the painted
`assets/world/obj-boardwalk.webp`, `assets/world/obj-boardwalk_corner.webp` and
`assets/world/obj-fence.webp` for the timber palette and ink weight.

## Prompt

```text
Draw four separate modular layers for a cosy Singapore wetland boardwalk.
Lay them out in a precise two-by-two grid with generous gutters, one layer per
cell. Match warm honey-brown mangrove wood across all four, with a clean navy
outline (#22304A), gentle two-tone cel shading and soft top-left light. Use a
plain white background. Leave out lettering, ground, water, cast shadows and
white sticker rims.

Top left: a square overhead deck surface with four wooden planks running left
to right. The module joins neatly to its neighbours on both ends.
Top right: two short front-facing pilings joined by a horizontal timber fascia.
Keep a clear open gap between the two legs. The fascia spans the tile width.
Bottom left: a low front-facing rail with a horizontal top beam and two small
uprights at its ends. Leave the gap under the beam open so the path shows
through. Match the width of the pilings.
Bottom right: the square deck module again, with two lighter wooden tread
strips to mark the bank-side ramp.
```

## Cutouts and placement

| Cell | File | Native canvas | Placement |
|---|---|---|---|
| Top left | `assets/world/buloh-boardwalk-deck.webp` | 160 × 160 | One 32 px tile, with plank joins flush to adjacent tiles |
| Top right | `assets/world/buloh-boardwalk-pilings.webp` | 160 × 70 | 32 × 14 world px, beneath the front deck edge |
| Bottom left | `assets/world/buloh-boardwalk-rail.webp` | 160 × 60 | 32 × 12 world px, feet on the front edge of the deck |
| Bottom right | `assets/world/buloh-boardwalk-ramp.webp` | 160 × 160 | One tile, lifted and stretched by the existing ramp projection |

Remove white around the layers and in the gaps between rail posts and pilings.
Save transparent WebPs. Draw the deck as terrain, the pilings below it and the
rail in depth order. Inspect the bank, deck, stairs and foreground overlap at
iPhone 13 size in flat and depth views.

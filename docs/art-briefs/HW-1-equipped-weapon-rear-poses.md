# Ninja and Sniper rear body plates (HW-1)

Equip the Ninja and Sniper with separate weapon sprites while preserving the
outfit and feet in their existing rear paintings. Use the original equipped
rear paintings in `assets/creatures/hero/puppet/` as references.

Keep the figures facing away, with matching proportions, outline, shading and
costume details. The Ninja keeps the wrapped purple hood, loose scarf, sash and
sandals. The Sniper keeps the leaf camouflage, leather straps, bedroll, belt
pouches and boots. Remove the weapons, hands and forearms. Leave the shoulders
in place for the animated arms. Fill covered areas with the existing materials.
Use a transparent background with no ground or shadow.

| File | Source | Game canvas |
|---|---|---|
| `assets/creatures/hero/puppet/ninja-unarmed-back.webp` | 1261 × 1247 | 280 × 256 |
| `assets/creatures/hero/puppet/sniper-unarmed-back.webp` | 1186 × 1326 | 172 × 256 |

Trim stray alpha and seat both plates with four transparent pixels above the
head and below the soles. Allow extra transparent room beside the Ninja's scarf
to keep the stance near the sprite's centre. The hero renderer uses these plates
for the rear view and adds hands and equipped item pictures at the joints.

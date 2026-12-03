# IC-62 — Boss signatures and champion accessories

This pack adds 24 boss signature weapons and nine painted champion accessories. The inventory, equipment panels,
codex and dropped-item renderer read the transparent 160 × 160 WebPs under `assets/icons/`. Equipped signatures
also use those same images in the hero’s attack and idle poses.

## Boss signature weapons

One weapon per class. Each keeps the base weapon’s alpha silhouette and grip while changing the material colours
and adding a boss-specific inlay. `EXPANDED_SIGS` in `src/data/bossWeapons.js` keeps the art registry aligned with
the item and drop definitions.

| Class | Art ID | Base | Treatment |
|---|---|---|---|
| Rogue | `sig_spider_queen_rogue` | `obsidian_dagger` | Violet obsidian and a silver web |
| Swordsman | `sig_kranji_buffalo_king_swordsman` | `obsidian_sword` | Smoke-dark steel and horn inlay |
| Corsair | `sig_bakau_mud_lobster_corsair` | `rune_scimitar` | Weathered copper and marine ridges |
| Paladin | `sig_lion_of_light_paladin` | `dragon_mace` | Brass and sky-blue sunburst |
| Knight | `sig_bedok_bandit_lord_knight` | `dragon_longsword` | Blackened steel and a gilt chevron |
| Berserker | `sig_hantu_tinggi_berserker` | `dragon_battleaxe` | Pale jade and wind engravings |
| Juggernaut | `sig_strangler_fig_mother_juggernaut` | `rune_warhammer` | Moss green and a leaf inlay |
| Gladiator | `sig_kranji_bullfrog_emperor_gladiator` | `dragon_2h_sword` | Lichen green and yellow freckling |
| Lancer | `sig_nian_beast_lancer` | `rune_spear` | Red lacquer and gold flame |
| Brawler | `sig_kelong_king_crab_brawler` | `dragon_claws` | Vermilion shell and brass ribs |
| Samurai | `sig_bone_colossus_samurai` | `obsidian_katana` | Ivory and patinated silver |
| Halberdier | `sig_slag_titan_halberdier` | `dragon_halberd` | Graphite and copper fissures |
| Monk | `sig_reservoir_serpent_monk` | `dragon_knuckles` | Deep jade with scale inlay |
| Merchant | `sig_kopitiam_roach_queen_merchant` | `rune_cane` | Warm bronze with shell segments |
| Archer | `sig_ubin_stone_frog_archer` | `yew_shortbow` | Sage granite with pale freckles |
| Ranger | `sig_boar_king_ranger` | `dragon_longbow` | Burnt copper and ivory bands |
| Pistoler | `sig_ubin_quarry_python_pistoler` | `rune_pistol` | Sandstone enamel and amber scales |
| Sniper | `sig_toman_tyrant_sniper` | `rune_rifle` | Silvery teal and water ripples |
| Ninja | `sig_buaya_putih_ninja` | `dragon_shuriken` | Weathered ivory and mint scale inlay |
| Wizard | `sig_sea_eagle_sovereign_wizard` | `blood_staff` | Sea blue and gilt feather |
| Sorcerer | `sig_macaque_alpha_sorcerer` | `mystic_wand` | Redwood tones and a gilded spiral |
| Priest | `sig_merlion_priest` | `obsidian_orb` | Sea glass and foam wave bands |
| Zealot | `sig_chilli_crab_zealot` | `dragon_censer` | Crimson lacquer and flame inlay |
| Dancer | `sig_tualang_treant_dancer` | `celestial_whip` | Leaf green with golden veins |

## Champion accessories

The original source is a 1254 × 1254, 3 × 3 sheet on white. Rows sort by slot and columns by combat style.
The final pieces keep the ring centres and cord loops transparent. Capes can also appear on the hero through
the Wardrobe’s **Show equipped gear** option. `CHAMPION_GEAR` in `src/data/championGear.js` registers these items.

| Row | Melee | Ranged | Magic |
|---|---|---|---|
| Ring | `champion_rattan_ring` | `champion_tailwind_ring` | `champion_lantern_ring` |
| Amulet | `champion_granite_amulet` | `champion_kingfisher_amulet` | `champion_moonpool_amulet` |
| Cape | `champion_stonecrest_cape` | `champion_monsoon_cape` | `champion_starlight_cape` |

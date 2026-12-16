# MRT coverage on the Singapore map

The service snapshot is **15 December 2026**. The game includes **146 operating MRT stations** and **49 additional preview locations**. Each interchange has one entrance, one neighbourhood and a badge for each MRT service. The 174 operating codes include shared stations. The totals exclude local game links, LRT-only stops and ferry terminals.

## Streets and landmarks

Each illustration picks out a recognisable sight, activity or historic detail from the area. The game brings these closer to the station for visibility. The green signs name a local road or approach. They do not give walking directions. The Places entry identifies the pictured landmark.

Open **Codex → Places** and select a station to see the illustration. Choose **Enlarge** on the picture for a closer view of the architecture, gardens and people. The Places list reveals a miniature after the first visit. The map, miniature and larger picture draw from the same [original artwork](../src/render/rail/landmarks.js).

The station building has its own illustration on the street, in the travel directory and under **Station architecture** in Places. Each drawing represents one approach or a view of the platform. It condenses the architecture to game scale. Some roof profiles, finishes and colours are estimates. Places labels all 49 future stops as artist’s concepts.

The reference notes cover [North–South and East–West](mrt-trunk-entrances.md), [North East and Circle](mrt-circle-entrances.md), [Downtown and Thomson–East Coast](mrt-thomson-entrances.md) and [future services](mrt-future-entrances.md). The [art generator](../tools/art/mrt-entrances.mjs) renders the individual WebP pictures and measures both sign supports against each roof.

The following notes group the illustrations by line. Each interchange appears once, under the service used for its main design.

- [North–South and North East](rail-north.md)
- [East–West, the airport branch and Yew Tee Village](rail-east-west.md)
- [Circle and Downtown](rail-central.md)
- [Thomson–East Coast and Upper Bukit Timah](rail-thomson.md)
- [Jurong Region and Cross Island](rail-future.md)

## Operating stops

The [LTA system map dated 13 July 2026](<https://www.lta.gov.sg/content/dam/ltagov/getting_around/public_transport/rail_network/image/SM_EN_(Ver130726)_CCL6.pdf>) gives the numbered codes below. The [station-by-station index](https://en.wikipedia.org/wiki/List_of_Singapore_MRT_stations) lists 146 open stations by name. [Circle Line Stage 6](https://www.lta.gov.sg/content/ltagov/en/upcoming_projects/rail_expansion/circle_line_6.html) opened on 12 July 2026. It added Keppel, Cantonment and Prince Edward Road. The map shows Marina Bay as CC33 and Bayfront as CC34. The directory also recognises their earlier CE2 and CE1 codes.

| Line | Operating codes | Count |
| --- | --- | ---: |
| [North–South](https://www.lta.gov.sg/content/ltagov/en/getting_around/public_transport/rail_network/north_south_line.html) | NS1–5, NS7–28 | 27 |
| [East–West and airport branch](https://www.lta.gov.sg/content/ltagov/en/getting_around/public_transport/rail_network/east_west_line.html) | EW1–33, CG1–2 | 35 |
| [North East](https://www.lta.gov.sg/content/ltagov/en/getting_around/public_transport/rail_network/north_east_line.html) | NE1, NE3–18 | 17 |
| [Circle](https://www.lta.gov.sg/content/ltagov/en/getting_around/public_transport/rail_network/circle_line.html) | CC1–17, CC19–34 | 33 |
| [Downtown](https://www.lta.gov.sg/content/ltagov/en/getting_around/public_transport/rail_network/downtown_line.html) | DT1–35 | 35 |
| [Thomson–East Coast](https://www.lta.gov.sg/content/ltagov/en/getting_around/public_transport/rail_network/thomson_east_coast_line.html) | TE1–9, TE11–20, TE22–29 | 27 |

Tanah Merah (EW4) is also the start of the airport branch. The Circle Line closes from Bayfront back to Promenade. Neither connection adds a station.

## How the streets reflect the railway

[`platformType`](../src/data/mrtPlatforms.js) selects the first operating service in the [catalogue](../src/data/mrtNetwork.js). If a station has only preview services it uses the first published design. This describes the platform the scenery represents. An interchange can have others below ground.

- **41 elevated entrances.** The [North–South alignment](<https://en.wikipedia.org/wiki/North%E2%80%93South_Line_(Singapore)>) runs above the streets from Jurong East to Ang Mo Kio (NS16). The [East–West alignment](<https://en.wikipedia.org/wiki/East%E2%80%93West_Line_(Singapore)>) is elevated between Pasir Ris and Kallang, between Redhill and Tuas Link, and at Expo. Jurong East is shared.
- **One surface entrance.** The North–South platforms at [Bishan](https://landtransportguru.net/bishan-station/) sit in an open cutting. The Circle Line runs underground.
- **104 underground entrances.** These include Mayflower (TE6), Braddell through Marina South Pier, Lavender through Tiong Bahru, Changi Airport and the remaining sites on the four underground lines.

## Preview locations

Preview neighbourhoods are playable. Their buildings and surroundings interpret published plans and local landmarks. Their appearance can differ from what is ultimately built. The counts below assign each new site only once.

| Expansion | Additional sites | Design and sources |
| --- | ---: | --- |
| North–South and Downtown northern extension | 3 | [Brickland](https://www.lta.gov.sg/content/ltagov/en/newsroom/2023/7/news-releases/new-brickland-station-to-enhance-rail-connectivity-in-western-si.html) and [Sungei Kadut NS6](https://www.lta.gov.sg/content/ltagov/en/upcoming_projects/rail_expansion/downtown_line_2_and_3_extensions.html) are elevated. DE1 and the connecting DE2 platform at Sungei Kadut are underground. |
| Eastern extensions | 3 | LTA's [4 November 2026 announcement](https://www.lta.gov.sg/content/ltagov/en/newsroom/2026/11/news-releases/tel5-dtl3e-passenger-service-26-dec-2026.html) schedules Xilin, Bedok South and Sungei Bedok for 26 December 2026. All three are underground. |
| Other Circle and Thomson–East Coast sites | 5 | Bukit Brown, Mount Pleasant, Marina South, Founders’ Memorial and Changi Terminal 5 are underground. See the [station index](https://en.wikipedia.org/wiki/List_of_Singapore_MRT_stations) and [Thomson–East Coast expansion](https://www.lta.gov.sg/content/ltagov/en/upcoming_projects/rail_expansion/thomson_east_coast_line.html). |
| [Jurong Region](https://www.lta.gov.sg/content/ltagov/en/upcoming_projects/rail_expansion/jurong_region_line.html) | 22 | All 25 planned stations are elevated. Three share existing sites at Choa Chu Kang, Boon Lay and Jurong East. |
| [Cross Island and Punggol extension](https://www.lta.gov.sg/content/ltagov/en/upcoming_projects/rail_expansion/cross_island_line.html) | 16 | Underground. Includes the phase 3 corridor to Gul Circle. Shared stops such as Ang Mo Kio, Jurong Pier and Changi Terminal 5 are counted with their other lines. |

Some names remain provisional. At JS2A, DE1, CR20 and CR22 the directory uses neighbourhood labels while official names are pending. An uncoded provision such as the [Tagore shell](https://landtransportguru.net/tagore-station/) has no published service date or passenger stop on the LTA map. The game omits it. The atlas uses rounded coordinates and the playable terrain adjusts distances to fit existing towns and footpaths.

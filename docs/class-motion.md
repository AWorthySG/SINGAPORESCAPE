# Class animation guide

These notes describe the starter equipment for all 56 classes. Changing equipment changes the weapon motion. The skill still controls the preparation, recovery and visual effect. Some skills share a basic motion, especially when the same tool needs to release at the same point.

Instant hits still resolve when the skill fires. A quick follow-up can share an unfinished movement so the second hand can complete its strike. Support gestures yield to an attack or a gathering action. With reduced motion enabled, the character moves less and skill symbols hold a steady pose as they fade.

The first two contact times on a paired attack belong to the main and off hands, in that order. Either hand can lead. The corresponding trail, spark and damage number follow the hand that made contact. For ordinary ranged attacks, damage numbers appear on arrival. When a number combines hits, the displayed total and hit count grow as the shots arrive.

The renderer samples the painted hand or item on the release frame, including the character’s turn, movement and camera tilt. The shot keeps that starting point when the character moves. A finishing first shot leaves the other hand in guard. Instant skills keep their immediate effects. When a support skill also strikes, the target gets its own impact symbol while the character keeps the support symbol.

## Adventuring classes

| Class | Motion | Ultimate | Technique |
| --- | --- | --- | --- |
| Rogue | Alternates quick jabs with a crossing cut. The shoulders stay forward until the second hand finishes. | Assassinate | Crippling Feint |
| Swordsman | Keeps the sword attached through the overhead arc and pulls the shield up for Parry. | Heroic Strike | High Guard |
| Corsair | Turns through the second cut with the back arm, then returns both hands to the sides. | Broadside | Deck Brace |
| Paladin | Lifts the mace above the shoulder before a weighted drop. Aegis of Dawn lifts the guard. | Divine Hammer | Aegis of Dawn |
| Knight | Extends the near elbow on the thrust while the other arm carries the shield. | Dragonbane | Squire’s Tonic |
| Berserker | Loads the axe high and follows it downward with the shoulders. | Rampage | Grim Resolve |
| Juggernaut | Bends deeper on the hammer strike, with both hands following the long grip. | Cataclysm | Plate Breaker |
| Gladiator | Takes a broad two-handed sweep and shifts weight onto the front foot. | Champion's Wrath | Ringcraft |
| Lancer | Lowers the spear from an upright guard and draws it back on the same line. | Phalanx | Spearwall |
| Brawler | Steps into the flurry once and alternates the two clawed hands. | Feral Frenzy | Roll with It |
| Samurai | Starts low, releases the cut quickly and finishes with the hands together. | Thousand Cuts | Scabbard Check |
| Halberdier | Guides the long arc with two spaced grips and a front-foot plant. | Iron Tempest | Hook the Rank |
| Monk | Alternates the punches without returning the whole body to idle between hands. | Hundred Fists | Centred Breath |
| Merchant | Flicks a coin with the free hand while the cane follows through. | More Money More Money | Cover Premium |
| Archer | Sets low for the short draw. The string springs forward as the drawing hand eases back. | Arrow Rain | Binding Shot |
| Ranger | Holds the longbow upright. Focused Draw, Steady Aim and Deadeye lift the bow to different heights without firing a shot. | Deadeye | Watch the Treeline |
| Pistoler | Alternates which hand fires first. The near hand lowers as the far wrist turns across the chest. Each shot has its own flash, recoil and return to guard. | Bullet Hell | Take Cover |
| Sniper | Settles the shoulders into a steady aim and absorbs the short recoil. | Collateral | Pinning Round |
| Ninja | Carries both throws through a single step. Shadow Stars and Thousand Blades keep their contrasting volleys. | Thousand Blades | Decoy Talisman |
| Wizard | Plants the staff, gathers the cast, then extends the hand towards the target. | Meteor | Arcane Recovery |
| Sorcerer | Uses a quick wrist flick, with the free hand opening on release. | Chaos Storm | Hexguard |
| Priest | Raises the orb with a gentle lift and eases down after the flash. | Judgement | Prayer of Respite |
| Zealot | Lets the censer follow the arm and swing past the body on release. | Pillar of Flame | Ashen Offering |
| Dancer | Pivots through a narrow side view and shows the painted back during the turn. | Grand Finale | Find Your Feet |

## Singapore professions

| Class | Motion | Ultimate | Technique |
| --- | --- | --- | --- |
| Hawker | Tosses the wok upwards and settles it back into the palm. | Dinner Rush | Wok Hei |
| Fisher | Uses different rod movements for Flick Cast, Reel In and Prize Catch. | Prize Catch | Give Line |
| Tailor | Holds the spool steady while the free hand draws the thread and pulls it back for Seam Ripper. | Seam Ripper | Mending Stitch |
| Delivery Rider | Swings a hanging bag from the hip, with the load trailing the handle. | Last Delivery | Express Lane |
| Tuition Teacher | Supports the workbook while the other hand marks, flicks and presents the page. | Full Marks | Red-Pen Corrections |
| Civil Servant | Allows the briefcase to swing below the hand as the body tilts into the stamp. | Final Approval | File a Report |
| Policeman | Steps into a short arc and keeps the far arm braced. | Clear the Square | Clear the Way |
| NS Regular | Holds a compact stance and keeps both hands aligned through the short recoil. | Section Burst | Mark the Target |
| The Unemployed | Folds the arm for a sweep and extends straight out for Umbrella Jab. | Weather the Storm | Patch Job |
| Firefighter | Raises the hose with both arms and keeps the water effect attached during rotation. | Deluge | Cool the Hotspot |
| Staff Nurse | Raises the kit for a short treatment toss and steadies it on return. | Rapid Response | Triage Screen |
| HDB Estate Technician | Keeps the wrench outside the face as the elbow lifts, then extends into the turn. | Overtime | Preventive Maintenance |
| Bus Captain | Moves both hands around the centre of the steering wheel. | Last Bus | Door Chime |
| Barber | Brings the shears forward in a short, straight movement. | Finishing Cut | Detail Cut |
| Florist | Lifts the basket with the flower cast and lowers it as petals disperse. | Full Display | Thorn Arrangement |
| Wildlife Rescuer | Sweeps the net from a raised ready pose to full extension. | Rescue Sweep | Rescue Line |
| Social Influencer | Holds the selfie stick high, tilts it outward, then brings it back for the snap. | Like, Comment, Subscribe | Close-Up |
| Financial Advisor | Taps the calculator with the free hand before presenting it. | Past Performance | Emergency Fund |
| Property Agent | Carries the sign clear of the face during the lift, then follows it down. | Close the Deal | Exclusive Listing |
| Middle Manager | Flicks the pointer from a compact stance to a fully extended arm. | Reply All | Forward the Agenda |
| Startup Founder | Raises the laptop with the second hand supporting its base. | Series A | Launch Window |
| Personal Trainer | Swings the hanging weight from a low start, then settles back into stance. | Never Skip Leg Day | Brace the Bar |
| Kopitiam Barista | Tilts the kopi sock into a pouring motion and lifts it back upright. | Morning Rush | Steady Pour |
| MRT Station Controller | Raises the signal paddle, holds the signal and returns to rest. | Last Train | Platform Screen |
| Queue Marshal | Sweeps the barrier across the front of the body. | One Straight Line | Single File |
| Durian Seller | Lets the crate hang beneath the hand until the shoulder drives it forward. | Closing-Time Crate | Ripe and Ready |
| Wedding Emcee | Lifts the microphone towards the mouth before extending it towards the crowd. | Three Yam Sengs | Call and Response |
| Carpark Attendant | Raises the coupon book and presents it with a short forward motion. | Full Enforcement | Wheel Clamp |
| Karung Guni Collector | Shifts weight before the sack swings through and trails back down. | Whole Block Pickup | Spare Parts |
| Event Photographer | Brings the camera to eye level with two hands before the flash. | Burst Mode | Wide Angle |
| Bubble Tea Barista | Alternates two short shakes and supports the cup as it tips forward. | Lunch Queue | Ice Shake |
| Karaoke Host | Lifts the remote and angles it towards the target in time with the notes. | Last Song Already | Soundproof Booth |


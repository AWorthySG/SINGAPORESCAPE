// Shared by the guide in the camera menu and the offline desktop handbook.
// Last column names an existing panel or camera action. No saved state here.
export const chapters=[
  {id:'camera',name:'Explore',title:'See your character up close',rows:[
    ['Move','Tap or click open ground to run there. Follow the gold dots. Tap at your feet to stop a route. Steer with WASD, arrows or the thumbstick. Push lightly to walk or farther to run.'],
    ['Pick a target','Tap or click once to select. Press twice on the same target to attack, talk or gather. Hold to inspect a group. You can change double taps and ground movement in Settings.'],
    ['World zoom','Use − and + below the minimap, scroll or pinch. Press the percentage to reset. For fine control, use the slider in Settings → Display. The 3D camera keeps its position and angle. Farther and Closer move the camera itself.'],
    ['Turn','Drag open ground to look around. Near the floating stick a swipe steers instead. On a computer you can also drag with the middle button. In 2.5D, release to look back at your character.'],
    ['Street','For a portrait, choose Street and turn the camera to the front. Clear view lets you see your character through nearby scenery.','street'],
    ['Explore','Look down over the streets to plan a route or find a resource. Reset points the camera north.','explore'],
    ['Follow','The camera turns along a tapped route or towards an opponent. While you steer or aim, you control the angle.','follow'],
    ['Battle','Keep your opponent in frame while you fight. Use Face target if you want to turn towards them.','battle'],
    ['Game controller','Enable Game controller in Settings and press a button. Move with the left stick and turn with the right. A interacts, X attacks, Y cycles targets and B goes back. Use the shoulder buttons and triggers for the first four skills.'],
  ]},
  {id:'skills',name:'Combat',title:'Practise a skill, then use it',rows:[
    ['Target one enemy','Select an opponent or drag Attack towards them. Press Tab to change targets or G to attack. Tap a skill to use your lock, or drag to aim. Release to commit or press Esc to cancel.'],
    ['See a move','Open your class skills and choose 3D preview. Drag the model to rotate. Slow down a move or jump straight to a release, hit or impact. Toggle the target or effects.','class'],
    ['Awakenings','Open Class awakening in Combat. Choose a path to see its opener, follow-up and empowered skill together. The preview costs no SP.','paths'],
    ['Defend','Watch for the reaction prompt. Time your parry, then respond during the counter window. Use Dodge to roll out of an area attack. Check your shortcuts if you have changed the keys.','keys'],
    ['Boss parts','Select a part on the boss card to aim for it. Study the break effects before choosing the two parts you want to disable. Look for changes to the model and attacks.'],
    ['Equipment','Open an item in your bag and choose Inspect in 3D & find. Compare the piece with your current gear. Trying a look does not equip it.'],
  ]},
  {id:'world',name:'Travel',title:'From Kampong Glam to the straits',rows:[
    ['MRT','Use the map to find a station. Compare the routes and fare before travelling. Camera changes keep your character, current goals and destination.','map'],
    ['Life skills','Open a gathering skill to see the resources by region. Inspect a species or node to see its artwork, yields and odds. Fishing conditions and tackle change your chances.','life'],
    ['Other countries','Open Raid campaign in Combat to plan a trip to Malaysia or Indonesia. Each country has its own map, quests, creatures and resources. Entering a new country loads that map.','overseas'],
    ['Town raids','Inspect streets and buildings before joining a raid. Plan what to target and where to retreat. Guards can respond to calls for help and more can arrive as buildings fall.'],
    ['Take a picture','Press O or tap the camera. Stand still outside combat and choose Pose. Turn your character, pick a skill and slide to a moment. Pick Photo only or Postcard, close the controls and snap. The world keeps moving.','photo'],
  ]},
  {id:'class',name:'Practice',title:'Try all 57 classes',rows:[
    ['Kampong Glam','Choose Practise in 3D on the welcome screen. This district has its own short quest and training bank. Leaving the district resets them.'],
    ['Try a different class','Press Q to choose any class. Press P for training targets. Use E to interact or attack, 1–6 for skills, Shift to dodge and Esc to stop. In the main adventure, Q toggles your special attack.'],
    ['Try a combo','Use the move with the gold edge within 4.8 seconds. Mint marks an opening for a class move. The Merchant and Tuition Teacher can use F to change orders or lessons.'],
    ['Camera','Drag to turn or tilt. Scroll or pinch to zoom. Z and X turn the view. R faces north. Tap the gold objective to walk to your next stop.'],
    ['Harbour Gallery','Look up a class, equipment, a resource or a creature. Rotate the model, pause an action and save a picture. Use Team to see how two classes work together. Keep look saves a gallery outfit on this device.'],
  ]},
  {id:'arena',name:'Local Arena',title:'Fight on one screen',rows:[
    ['Start a match','Choose Local Arena on the welcome screen or in Combat. Set up a duel, teams or a free-for-all. Add people or computer opponents. Local matches leave the adventure save unchanged.','arena'],
    ['Player one','Move with WASD. Use Q for attack, E and R for skills, F for the class art, G for the ultimate and left Shift to guard.'],
    ['Player two','Move with the arrow keys. Use J for attack, K and L for skills, I for the class art, O for the ultimate and right Shift to guard.'],
    ['Controller or touch','Move with the left stick. A attacks, X and B use skills, Y uses your class art, RB uses the ultimate and LB guards. On touch, drag the stick to move and a skill to aim. Space or Esc pauses.'],
  ]},
  {id:'party',name:'Co-op',title:'Face a boss together',rows:[
    ['Play online','On the account site, open Shared island. Join the same channel as your friends. Use Copy link to meet at a station or town. Select a nearby friend and choose Invite to party. Everyone can pick their own camera.','island'],
    ['Practise on one device','Open Local bosses on the welcome screen or Party boss practice in Combat. Choose a boss and up to four players. Computer allies can fill seats.','party'],
    ['Four actions','Use Attack, Technique, Guard and Aid in that order on each row. Player one uses Q W E R. Player two uses U I O P. Player three uses A S D F. Player four uses J K L and the semicolon key. Controllers use A X B Y.'],
    ['Read the warning','Wait for the guard prompt if the boss has marked you. When Break appears, hit together to interrupt the attack. Use Aid to heal or revive.'],
    ['Pair techniques','Watch the link timer. Have a teammate follow with a compatible technique before the bar empties. Use the replay after the fight to review the timing.'],
    ['Where progress counts','Practice has its own results. Online parties, live PvP, trading and shared islands need the hosted service. Desktop characters and their saves stay on your computer.'],
  ]},
];

# Table Forge

A free virtual tabletop for **Dungeons & Dragons 5th edition**. It works with both the **2014** and **2024** rules, and each game can switch between them. The DM hosts the game on their own computer, players join with a code, and nobody needs an account.

## ⬇ Download

**[Get the latest version here](https://github.com/noahhuston87-rgb/table-forge/releases/latest)**, then pick the file for your computer under **Assets**:

| Your computer | File |
|---|---|
| Windows | `Table-Forge-Setup-….exe` |
| Mac | `Table-Forge-…-Mac.dmg` |
| Linux | `Table-Forge-…-Linux.AppImage` |

**Windows:** if "Windows protected your PC" appears, click **More info → Run anyway**.
**Mac:** drag the app into Applications. The first time you open it, go to **System Settings → Privacy & Security → Open Anyway**.

These warnings show up because the app isn't signed by a paid developer account. It's the same app either way.

**No install:** once the DM switches on web joining, players can also play in a browser at **https://noahhuston87-rgb.github.io/table-forge/**.

## How to play

- **DM:** open the app, type your name, pick the **2014** or **2024** rules, click **Create new game**, then **Invite players** and send them the message it gives you. Your app is the game server: keep it open while you play. Games are saved on your computer, and you can have as many as you like.
- **Players:** open the app, type your name, paste the game code under **Join a game**, and click **Join**.

## Where things are stored

The **DM's app holds the game**: maps, tokens, every character (players' too), journal, music, homebrew and chat are saved only on the DM's computer. Players' apps only hold the game while they're playing. A player's computer keeps just their own memory of it: the list of games they joined, their private notepad, the places they've seen in the fog, their settings and look, the core rules and books they added, and their **Library**, which automatically keeps a copy of the characters they own (this can be switched off).

## Core rules vs. homebrew

- **Core rules (every game):** in the **Books** tab, click **Download the core rules** once. This gets the free D&D System Reference Document (SRD 5.1 for 2014, SRD 5.2 for 2024): spells, monsters, magic items, equipment, conditions, classes and more. It's kept on your computer and used in every game. You can also add your own PDF rulebooks; they work in every game too.
- **Homebrew (one game only):** in the **Books** tab, click **Import homebrew** and paste a link from [The Homebrewery](https://homebrewery.naturalcrit.com) (like `https://homebrewery.naturalcrit.com/share/…`), or paste the text or load a file. Each game keeps its own homebrew, so every campaign can have its own world. Homebrew starts hidden; click 🔒 to share it with players. Monster stat blocks in it become ready-to-use monsters in the **Monster library**.
- For a fully custom setting, the DM can switch the core rules off for that game.

## What's in it

- **Rules switch:** 2014 or 2024 rules per game, switchable at any time. Exhaustion, weapon mastery, concentration and the quick reference follow the chosen rules.
- **Split the party:** move each player to their own map (Maps tab → "Who is on which map", or right-click their token). The DM can view any map without moving anyone.
- **Fog of war, two kinds:** 🌫 **Draw it**: the map starts dark and the DM reveals or darkens places with a box, circle or freehand brush. 🔦 **Vision**: the DM draws walls and doors, picks daylight, dim or dark, and each player sees only what their character can see: line of sight, torches and lanterns, and darkvision (read from the sheet). Places already seen stay faintly visible, players can't walk through walls, and doors open with a click. There's a short tutorial under "📖 How it works".
- **Character sheets:** locked until you click ✏ Edit. Abilities, saves, skills (proficiency and expertise; choose each skill's ability, rename skills, add your own), AC, HP and temporary HP, death saves, exhaustion, inspiration, attacks, spell slots and spells, limited-use features, inventory and coins, short and long rests. Click anything to roll. NPC and monster sheets are DM-only.
- **Dice:** `/r 1d20+5`, advantage and disadvantage (`2d20kh1`, `2d20kl1`), `4d6dl1`, secret rolls, natural 20 and natural 1 shown.
- **Attacks on the map:** target a token, pick an attack, and the hit against AC, criticals, range and long range, cover, resistances, temporary HP, 0 HP, death saves and concentration checks are all handled.
- **Maps:** upload a map picture and one window sets it up. If the picture already has squares on it, **Find the squares for me** spots them (or drag a box over one square), with fine-tune buttons and a live preview. If it doesn't, pick how many squares across. Then choose what one square is worth (5 ft by default). Roll20-style pixels per square and the upload resolution are under "More options". **⚙ Set up size & grid** in the Maps tab reopens it for any map.
- **Tokens:** snap to the grid and show HP bars, conditions, facing and extra faces (Wild Shape, polymorph). Combat movement uses each creature's speed, with Dash. A player character has one token per map: **Put on map** a second time jumps to it instead of making another. The DM can place several numbered copies at once (Goblin 1, Goblin 2…).
- **Users (like Foundry):** the DM clicks **👥** to make a user for each player (with or without a password) and give them characters. When someone joins, they pick their user from a list, type its password if it has one, and get those characters on any computer or browser. Next time it logs them in by itself. Users can change their own password, and the DM can reset one or remove a user. Players who already joined as guests can be turned into users and keep their characters, and the DM can let people join as guests or not. Passwords never leave the player's computer: only a scrambled key is sent, and the DM's game keeps just a salted hash of it. Players never receive the user list's passwords or hashes, and nobody can take over a user's place by copying its ID. Games with no users work as before: everyone joins as themselves.
- **Connection:** the apps meet through PeerJS's free public server, then talk directly to each other. Several STUN servers help them get through home routers, and relay (TURN) servers carry the game when a direct link is impossible.
  - **Dead links:** a heartbeat every few seconds notices a dead link in about 20 seconds instead of minutes, and the app rejoins on its own, faster after the computer wakes up or the Wi-Fi comes back.
  - **Nothing lost:** every update from the DM is numbered, so if one goes missing the player's app asks for a fresh copy straight away. Every player action is kept until the DM confirms it: anything done while disconnected is sent on reconnect, and the DM ignores repeats.
  - **DM side:** players' working connections survive the DM losing the public server for a while, and players who vanish are removed after about 25 seconds.
  - **Signal bar:** four bars and the delay in ms sit next to the status at the top (green = excellent, yellow = OK, red = poor, grey = not connected). Each player's name shows their own small bars, and the DM's bar shows the weakest player.
  - **Connection window:** click the status or bars at the top to see the delay (ms) and route (same network, direct or via relay) for you or each player, reconnect, resend a player's game, run a **network test**, or add your own TURN relay server.
- **Roll20-style controls:**
  - **Moving around:** tokens glide to where they moved on everyone's screen, the map redraws in step with the screen, and the zoom buttons ease in. **+** and **−** zoom.
  - **Selecting:** drag a box on empty map to select several tokens (Shift adds or removes one). Drag any selected token to move them all, nudge them a square with the **arrow keys**, or remove them with **Delete**. Move the map with **Space + drag**, the right or middle mouse button, or touch.
  - **Waypoints:** press **Space** while dragging a token to drop a waypoint. The path and its total distance show, and combat movement is charged for the whole path. Space adds waypoints to the ruler too.
- **Spell areas (🔥):** spheres, cones, lines and cubes, sized in feet, with one-click presets (Fireball, Burning Hands, Lightning Bolt…). Click to place, drag to aim or size, drag to move. Tokens inside are outlined. **Roll saves…** rolls every creature's save against your DC and can roll the damage (half on a save). The DM can take it straight off their hit points, with resistances worked out.
- **Effects that count down:** right-click a token → ✨ Add effect, or use the spell-area panel, for Bless, Hunter's Mark, Hold Person and the like, with a duration. Rounds count down each new round, and the effect ends by itself (with a note in chat). Effects needing concentration end when the caster stops concentrating or drops to 0 HP. Effects show on the token, the token bar and the initiative list.
- **Drawing (✏️):** pen, line, arrow, box, circle and text in any colour, with rub-out and undo. The DM can draw lines only they can see. Drawings sit under the fog.
- **Encounter builder:** pick monsters from the core rules, homebrew or this game, and see how hard the fight is for your party: Easy/Medium/Hard/Deadly by the 2014 rules, or Low/Moderate/High by the 2024 rules. Then place them all at once, hidden if you like.
- **Loot & XP:** give XP (shared or each), money and items to the whole party or chosen players. It fills in the XP of monsters defeated on the map, and everything lands on their sheets with a note in chat.
- **Private messages:** pick a name in the **To** box next to chat, or type `/w Name message`. Only the sender, the person it's to and the DM see it.
- **Auras and height:** right-click a token for a glowing aura (e.g. a Paladin's 10 ft aura) or a flying height. Height shows on the token, and distances for attacks and reach include it.
- **Backups:** the Backup button downloads a copy, or turns on **automatic backups** to a folder you pick (for example inside OneDrive or Google Drive). A copy is saved every 10 minutes while the game changes and when you leave it, keeping the newest 20. This works in the Windows and Linux apps and in Brave/Chrome/Edge; elsewhere you get a reminder to download a copy every few hours of play.
- **Speed:** click a character's **Speed** box (or right-click the token → 🏃 Speed & movement) to set walk, fly, swim, climb and burrow speeds, with ±5 buttons. Quick toggles cover Haste, Slow, Boots of Speed, Longstrider, Mobile, encumbrance and the like, plus any extra bonus or penalty. Grappled, restrained and similar token markers drop speed to 0, and prone halves it. Choose how the token is moving (walking, flying, swimming…) from the bar above the map; the ruler, combat movement and Dash use that speed. Swimming or climbing without a speed for it moves at half speed.
- **Token maker:** pick, drop, paste or link a picture, drag and zoom it, and choose from 7 shapes, 16 ring styles (metal, carved, runes, vine & leaves, spikes…), colour presets, a blurred-picture background, a name banner and a number badge. It shows the token at map sizes as you go, and you can save looks you like. From a character sheet (✏ Edit → 🪙 Make token) it sets both the character's picture and their token on the map.
- **Import characters:** from Table Forge files and from **Roll20**, using Table Forge's own Roll20 exporter (VTT Enhancement Suite is no longer needed). Open [the exporter page](https://noahhuston87-rgb.github.io/table-forge/roll20-export.html) and drag its button onto your bookmarks bar. Then open your Roll20 game, click the bookmark, tick characters, and save the file. If the bookmark doesn't work, the page has a copy-and-paste console fallback. Players can export the characters they control; the GM can export every character. Import the file in **Sheets → ⇩ Import**. Stats, saves, skills, attacks, spells and slots, features, inventory, money and notes come across from the 2014 "D&D 5E by Roll20" sheet, and NPC sheets become monsters.
- **Macros & toggles:** your own roll buttons (`1d20 + @DEX + @PB`) and on/off modifiers (Bless, Rage, Hunter's Mark, Sneak Attack…) that are added automatically.
- **My Library (everyone):** a Library tab where the DM and players keep their own tokens, NPCs, monsters and characters on their computer, in folders. Save from a sheet, the token menu or the monster library, then add or place it in any game. Saving again updates the saved copy, and you can export it as a file to move to another computer or share.
- **Announcements:** the DM clicks **📣 Announce** to push pictures and text onto everyone's screen (or only chosen players). They pop up with a chime and stay in the chat. Anything can be forwarded: chat messages, journal handouts, homebrew pages, rules and pictures. The DM can let players announce too.
- **Map bar (Roll20-style, DM):** every map as a small picture across the top of the table. Drag the gold **▼ Players** ribbon onto a map to move everyone there, or drag one player's name to split them off. Click a map to look at it without moving anyone. Drag maps to reorder them; right-click to rename, duplicate, archive or delete; **+** makes a new one. Players see a short fade: "The DM moved you to …".
- **Map settings with a live preview:** units (feet, metres, miles, km or your own), how diagonals count (5e, 5-10-5 or true distance), **square or hex grids**, grid colour and strength, and "use as the default for new maps". **Line up: corner + 3×3** works like Roll20's Align to Grid: click a corner on the picture's grid and stretch the yellow box over three squares.
- **Layers (DM):** a **Map** layer for extra pictures under the tokens, the **Tokens** layer, and a **DM only** layer players never see. Switch with the layer buttons or **L**.
- **Easier to use:** a 🎲 **Game ▾** menu holds Invite, Users, Web joining, Backups and Connection; messages appear small in the corner; zoom buttons show the zoom % (click it to fit the map); resting the mouse on a token shows its HP, conditions, effects with rounds left, height and distance; the DM can **undo/redo** (Ctrl+Z / Ctrl+Y) moves, deletes, spell areas and drawings; press **?** for every control and shortcut; the sheet shows AC, HP, Temp HP, Speed and Initiative in one row.
- **Monster library:** core-rules and homebrew monsters, filtered by CR, added and placed in one click.
- **Initiative:** highest first; ties go to the higher Dexterity score.
- **Notes:** journal entries and your private notepad open in their own windows. Drag, resize or fold them, and keep several open at once while you play. Notes save every 20 words as you type, and when you press **💾 Save**. A note with unsaved words won't close until you save it. A character sheet being edited only closes with **✓ Done editing** or **💾 Save & close**, so clicking beside it doesn't lose anything. Its notes also save every 20 words.
- **Music & sound, journal, house rules:** all from Night City Table.
- **Look:** 122 preset themes (including Cottagecore), 24 overall shapes and styles (smooth, chunky, sharp, bubbly, pixel, glass, brutalist, cottagecore, stained glass…), plus a custom section with 100+ choices for every part: 150 fonts, 120 colour swatches per colour, 130 backgrounds, 120 frames, 108 button styles, 100 token rings and 120 dice styles.

## Updating

When a new version is out, the app shows an **Update available** banner on its home screen. On Windows and Mac, click **Update now**: it downloads, installs and reopens by itself. On Linux, download the new file. Your games are kept.

## For whoever changes the game

The game's source code is in `source/` (see `source/README.md`). The built game page is in `app/`. The Windows and Mac app is written in **Rust** (Tauri, in `src-tauri/`). The Linux app uses Electron (`main.js`), because Linux's built-in web engine can't make the peer-to-peer connections the game uses. Every push to `main` builds new installers and publishes them as the latest release, and everyone's app then offers the update.

## Credits

Core rules content comes from the System Reference Document 5.1 and 5.2 by Wizards of the Coast LLC, licensed under [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/), via [dnd5eapi.co](https://www.dnd5eapi.co). Table Forge isn't affiliated with or endorsed by Wizards of the Coast. Homebrew belongs to its authors.

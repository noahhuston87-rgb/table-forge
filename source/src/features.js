  // ================= LOOK: 120 PRESET THEMES + CUSTOM (100+ choices for every piece) =================
  // A "look" is every visual piece: colours, two fonts, background pattern, frames, buttons, token rings, dice, plus sliders.
  const SYS_FONTS = ['System UI', 'Georgia', 'Palatino', 'Garamond', 'Times New Roman', 'Book Antiqua', 'Arial', 'Verdana', 'Trebuchet MS', 'Tahoma', 'Courier New', 'Lucida Console'];
  const WEB_FONTS = ['Cinzel', 'Cinzel Decorative', 'MedievalSharp', 'Uncial Antiqua', 'Pirata One', 'IM Fell English', 'IM Fell English SC', 'IM Fell DW Pica', 'IM Fell Double Pica', 'Almendra', 'Almendra SC', 'Almendra Display',
    'Metamorphous', 'Grenze Gotisch', 'Grenze', 'UnifrakturMaguntia', 'UnifrakturCook', 'Eagle Lake', 'Macondo', 'Macondo Swash Caps', 'Germania One', 'New Rocker', 'Fondamento', 'Berkshire Swash', 'Spectral', 'Spectral SC',
    'EB Garamond', 'Cormorant Garamond', 'Cormorant SC', 'Crimson Text', 'Crimson Pro', 'Libre Baskerville', 'Lora', 'Merriweather', 'Playfair Display', 'Playfair Display SC', 'Philosopher', 'Marcellus', 'Marcellus SC', 'Cardo',
    'Alegreya', 'Alegreya SC', 'Alegreya Sans', 'Vollkorn', 'Vollkorn SC', 'Gentium Book Plus', 'Old Standard TT', 'Sorts Mill Goudy', 'Bellefair', 'Della Respira', 'Rosarivo', 'Pinyon Script', 'Tangerine', 'Great Vibes',
    'Dancing Script', 'Kaushan Script', 'Satisfy', 'Caveat', 'Patrick Hand', 'Kalam', 'Amatic SC', 'Special Elite', 'Share Tech Mono', 'VT323', 'Press Start 2P', 'Silkscreen', 'Orbitron', 'Audiowide', 'Bungee', 'Black Ops One',
    'Creepster', 'Nosifer', 'Butcherman', 'Eater', 'Metal Mania', 'Jacques Francois Shadow', 'Inknut Antiqua', 'Rye', 'Smokum', 'Ewert', 'Sancreek', 'Diplomata SC', 'Federant', 'Romanesco', 'Ruthie', 'Aref Ruqaa',
    'Inter', 'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Poppins', 'Nunito', 'Raleway', 'Oswald', 'Source Sans 3', 'PT Sans', 'PT Serif', 'Noto Serif', 'Noto Sans', 'Work Sans', 'Rubik', 'Karla', 'Barlow', 'Barlow Condensed',
    'Fira Sans', 'Fira Code', 'JetBrains Mono', 'IBM Plex Sans', 'IBM Plex Serif', 'IBM Plex Mono', 'Space Grotesk', 'Space Mono', 'DM Sans', 'DM Serif Display', 'Manrope', 'Quicksand', 'Comfortaa', 'Josefin Sans', 'Josefin Slab',
    'Exo 2', 'Titillium Web', 'Ubuntu', 'Cabin', 'Arvo', 'Bitter', 'Domine', 'Zilla Slab', 'Roboto Slab', 'Roboto Mono', 'Inconsolata', 'Courier Prime', 'Abril Fatface', 'Bebas Neue', 'Anton', 'Righteous', 'Lobster',
    'Pacifico', 'Permanent Marker', 'Shadows Into Light', 'Indie Flower', 'Architects Daughter', 'Gloria Hallelujah', 'Rock Salt', 'Bangers', 'Luckiest Guy', 'Fredoka', 'Baloo 2', 'Lexend', 'Atkinson Hyperlegible'];
  const FONTS = SYS_FONTS.concat(WEB_FONTS);
  const fontStack = f => SYS_FONTS.includes(f) ? (f === 'System UI' ? "system-ui,'Segoe UI',Roboto,sans-serif" : "'" + f + "'," + (/Courier|Lucida/.test(f) ? 'monospace' : /Arial|Verdana|Trebuchet|Tahoma/.test(f) ? 'sans-serif' : 'serif')) : "'" + f + "',Georgia,serif";
  const loadedFonts = new Set();
  function loadFont(f) { if (!f || SYS_FONTS.includes(f) || loadedFonts.has(f)) return; loadedFonts.add(f); document.head.appendChild(el('link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=' + encodeURIComponent(f).replace(/%20/g, '+') + '&display=swap' })); }
  // 120 colour swatches: 12 hues × 10 shades
  const SWATCHES = []; for (let h = 0; h < 12; h++) for (let l = 0; l < 10; l++) SWATCHES.push(hsl(h * 30, l < 5 ? 70 : 45, 8 + l * 9.5));
  for (let i = 0; i < 12; i++) SWATCHES[i * 10 + 9] = hsl(i * 30, 15, 92);
  function hsl(h, s, l) { s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l); const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)); return '#' + [f(0), f(8), f(4)].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join(''); }
  // background patterns: 13 kinds × 9 sizes, plus 12 textures = 129
  const PAT_KINDS = ['dots', 'grid', 'diagonal', 'crosshatch', 'checker', 'hstripes', 'vstripes', 'zigzag', 'diamonds', 'rings', 'scales', 'bricks', 'plaid'];
  const PAT_SIZES = [8, 12, 16, 20, 24, 32, 40, 56, 72];
  const TEXTURES = [['parchment', 0.9], ['vellum', 0.6], ['leather', 1.6], ['stone', 0.35], ['marble', 0.08], ['wood', 0.02], ['sand', 2.4], ['clouds', 0.012], ['smoke', 0.03], ['linen', 3.5], ['ash', 1.2], ['moss', 0.2]];
  const PATTERNS = [['none', 'Plain']].concat(TEXTURES.map(([k]) => ['tex-' + k, k[0].toUpperCase() + k.slice(1) + ' texture'])).concat(...PAT_KINDS.map(k => PAT_SIZES.map(z => [k + '-' + z, k[0].toUpperCase() + k.slice(1) + ' · ' + z + 'px'])));
  function patternCss(id) {
    if (!id || id === 'none') return 'none';
    const c = 'color-mix(in srgb,var(--p) calc(var(--pat-a)*1%),transparent)';
    if (id.startsWith('tex-')) {
      const t = TEXTURES.find(x => x[0] === id.slice(4)) || TEXTURES[0];
      const svg = "<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='" + (t[1] < 0.1 ? 'turbulence' : 'fractalNoise') + "' baseFrequency='" + t[1] + "' numOctaves='" + (t[0] === 'wood' ? 2 : 4) + "' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>";
      return 'url("data:image/svg+xml;utf8,' + svg.replace(/"/g, "'").replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E') + '")';
    }
    const [k, zs] = id.split('-'); const z = Number(zs) || 24, h = z / 2;
    switch (k) {
      case 'dots': return 'radial-gradient(' + c + ' 1.5px,transparent 1.6px) 0 0/' + z + 'px ' + z + 'px';
      case 'grid': return 'linear-gradient(' + c + ' 1px,transparent 1px) 0 0/' + z + 'px ' + z + 'px,linear-gradient(90deg,' + c + ' 1px,transparent 1px) 0 0/' + z + 'px ' + z + 'px';
      case 'diagonal': return 'repeating-linear-gradient(45deg,' + c + ' 0 1px,transparent 1px ' + h + 'px)';
      case 'crosshatch': return 'repeating-linear-gradient(45deg,' + c + ' 0 1px,transparent 1px ' + h + 'px),repeating-linear-gradient(-45deg,' + c + ' 0 1px,transparent 1px ' + h + 'px)';
      case 'checker': return 'conic-gradient(' + c + ' 25%,transparent 0 50%,' + c + ' 0 75%,transparent 0) 0 0/' + z + 'px ' + z + 'px';
      case 'hstripes': return 'repeating-linear-gradient(0deg,' + c + ' 0 2px,transparent 2px ' + z + 'px)';
      case 'vstripes': return 'repeating-linear-gradient(90deg,' + c + ' 0 2px,transparent 2px ' + z + 'px)';
      case 'zigzag': return 'linear-gradient(135deg,' + c + ' 25%,transparent 25%) -' + h + 'px 0/' + z + 'px ' + z + 'px,linear-gradient(225deg,' + c + ' 25%,transparent 25%) -' + h + 'px 0/' + z + 'px ' + z + 'px';
      case 'diamonds': return 'linear-gradient(45deg,' + c + ' 25%,transparent 25% 75%,' + c + ' 75%) 0 0/' + z + 'px ' + z + 'px,linear-gradient(45deg,' + c + ' 25%,transparent 25% 75%,' + c + ' 75%) ' + h + 'px ' + h + 'px/' + z + 'px ' + z + 'px';
      case 'rings': return 'repeating-radial-gradient(circle at 50% 50%,transparent 0 ' + (h - 1) + 'px,' + c + ' ' + (h - 1) + 'px ' + h + 'px)';
      case 'scales': return 'radial-gradient(circle at 50% 100%,transparent ' + (h - 1) + 'px,' + c + ' ' + h + 'px,transparent ' + (h + 1) + 'px) 0 0/' + z + 'px ' + h + 'px';
      case 'bricks': return 'linear-gradient(' + c + ' 1px,transparent 1px) 0 0/' + z + 'px ' + h + 'px,linear-gradient(90deg,' + c + ' 1px,transparent 1px) 0 0/' + z + 'px ' + z + 'px,linear-gradient(90deg,' + c + ' 1px,transparent 1px) ' + h + 'px ' + h + 'px/' + z + 'px ' + z + 'px';
      case 'plaid': return 'repeating-linear-gradient(0deg,' + c + ' 0 ' + (z / 6) + 'px,transparent ' + (z / 6) + 'px ' + z + 'px),repeating-linear-gradient(90deg,' + c + ' 0 ' + (z / 6) + 'px,transparent ' + (z / 6) + 'px ' + z + 'px)';
    }
    return 'none';
  }
  // frames: 10 border styles × 3 widths × 4 corner ornaments = 120
  const FRAME_STYLES = ['solid', 'double', 'dashed', 'dotted', 'groove', 'ridge', 'inset', 'outset', 'glow', 'none'];
  const CORNERS = [['none', 'no corners'], ['brackets', 'brackets'], ['diamonds', 'diamonds'], ['studs', 'studs']];
  const FRAMES = []; for (const st of FRAME_STYLES) for (const w of [1, 2, 4]) for (const [c, cl] of CORNERS) FRAMES.push([st + '-' + w + '-' + c, st[0].toUpperCase() + st.slice(1) + ' ' + w + 'px · ' + cl]);
  // buttons: 12 styles × 9 corner shapes = 108
  const BTN_STYLES = ['outline', 'filled', 'soft', 'ghost', 'gradient', 'bevel', 'underline', 'raised', 'glass', 'inverse', 'stamp', 'banner'];
  const BTN_RADII = [0, 2, 4, 6, 8, 12, 16, 22, 999];
  const BUTTONS = []; for (const st of BTN_STYLES) for (const r of BTN_RADII) BUTTONS.push([st + '-' + r, st[0].toUpperCase() + st.slice(1) + ' · ' + (r === 999 ? 'pill' : r + 'px corners')]);
  // token rings: 10 styles × 10 thicknesses = 100
  const RING_STYLES = ['solid', 'double', 'dashed', 'dotted', 'glow', 'gold', 'silver', 'bronze', 'runic', 'none'];
  const RINGS = []; for (const st of RING_STYLES) for (let w = 1; w <= 10; w++) RINGS.push([st + '-' + w, st[0].toUpperCase() + st.slice(1) + ' · thickness ' + w]);
  // dice: 12 finishes × 10 colours = 120
  const DICE_FINISH = ['plain', 'glow', 'outline', 'gem', 'metal', 'bone', 'ink', 'fire', 'ice', 'venom', 'shadow', 'rainbow'];
  const DICE_COLORS = [['gold', '#e8b923'], ['ruby', '#e0115f'], ['sapphire', '#2f6fde'], ['emerald', '#2eb872'], ['amethyst', '#9b59d0'], ['pearl', '#f2efe6'], ['obsidian', '#3a3a44'], ['copper', '#c87533'], ['teal', '#1fb5ad'], ['rose', '#ff7aa8']];
  const DICE = []; for (const f of DICE_FINISH) for (const [cn, cc] of DICE_COLORS) DICE.push([f + '-' + cn, f[0].toUpperCase() + f.slice(1) + ' ' + cn, cc]);

  // overall shape & style of the whole interface: 24 choices (smooth to chunky to pixel…)
  const SHAPES = [['classic', 'Classic', 'Balanced borders and corners'], ['smooth', 'Smooth', 'Soft rounded corners, gentle shadows'], ['chunky', 'Chunky', 'Thick borders, big buttons, heavy type'],
    ['sharp', 'Sharp', 'Hard square corners, thin lines'], ['bubbly', 'Bubbly', 'Round pill shapes everywhere'], ['minimal', 'Minimal', 'No boxes, just space and text'],
    ['compact', 'Compact', 'Tight spacing, more on screen'], ['spacious', 'Spacious', 'Roomy spacing, larger touch targets'], ['brutalist', 'Brutalist', 'Black outlines and hard offset shadows'],
    ['glass', 'Glass', 'Frosted see-through panels'], ['neumorph', 'Soft clay', 'Raised, pillowy surfaces'], ['pixel', 'Pixel 8-bit', 'Stepped pixel borders, retro type'],
    ['scroll', 'Parchment scroll', 'Rolled-paper panels with curled edges'], ['stone', 'Stone tablet', 'Carved, bevelled slabs'], ['metal', 'Forged metal', 'Riveted plates and engraved edges'],
    ['angled', 'Angled', 'Clipped diagonal corners'], ['comic', 'Comic book', 'Bold ink outlines, tilted buttons'], ['sketch', 'Hand-drawn', 'Wobbly sketched outlines'],
    ['flat', 'Flat', 'No shadows or borders, solid colour blocks'], ['elevated', 'Elevated', 'Floating cards with deep shadows'], ['outline', 'Outline only', 'Clean thin outlines, no fills'],
    ['cottagecore', 'Cottagecore', 'Soft florals, stitched edges, rounded and cosy'], ['stained', 'Stained glass', 'Dark lead lines and jewel-tone panels'], ['terminal', 'Terminal', 'Monospace, square, scanline vibe']];
  // presets: 10 signature looks + 22 colour families × 5 moods = 120
  const MOODS = {
    dungeon: { label: 'Dungeon', ui: 'Alegreya', head: 'Cinzel', pat: 'tex-stone', frame: 'solid-2-brackets', btn: 'outline-4', ring: 'solid-4', dice: 'glow', glow: 35, radius: 4, dark: true, shape: 'stone' },
    parchment: { label: 'Parchment', ui: 'EB Garamond', head: 'IM Fell English SC', pat: 'tex-parchment', frame: 'double-4-none', btn: 'stamp-2', ring: 'gold-5', dice: 'ink', glow: 0, radius: 2, dark: false, shape: 'scroll' },
    arcane: { label: 'Arcane', ui: 'Philosopher', head: 'Cinzel Decorative', pat: 'dots-24', frame: 'glow-2-diamonds', btn: 'glass-12', ring: 'glow-5', dice: 'gem', glow: 80, radius: 10, dark: true, shape: 'glass' },
    feywild: { label: 'Feywild', ui: 'Quicksand', head: 'Macondo', pat: 'scales-32', frame: 'dotted-2-studs', btn: 'soft-999', ring: 'dotted-6', dice: 'rainbow', glow: 45, radius: 16, dark: true, shape: 'bubbly' },
    ironclad: { label: 'Ironclad', ui: 'Barlow', head: 'Grenze Gotisch', pat: 'bricks-40', frame: 'ridge-4-studs', btn: 'bevel-0', ring: 'silver-6', dice: 'metal', glow: 10, radius: 0, dark: true, shape: 'metal' }
  };
  const FAMILIES = [['Crimson', 350], ['Ember', 15], ['Amber', 35], ['Gold', 46], ['Moss', 75], ['Emerald', 140], ['Jade', 160], ['Teal', 178], ['Frost', 195], ['Azure', 210], ['Sapphire', 225], ['Indigo', 245],
    ['Amethyst', 270], ['Violet', 285], ['Orchid', 305], ['Rose', 330], ['Coral', 8], ['Copper', 25], ['Bronze', 40], ['Bone', 45], ['Silver', 220], ['Obsidian', 260]];
  const PRESETS = {
    'classic-tome': { label: 'Classic Tome', p: '#7a1f1f', s: '#2b4c7e', t: '#b8860b', d: '#c9b38a', bg: '#f1e4c8', light: true, ui: 'Bookinsanity', head: 'Cinzel', pat: 'tex-parchment', frame: 'double-4-none', btn: 'stamp-2', ring: 'gold-5', dice: 'ink-ruby', glow: 0, radius: 2 },
    'dragons-hoard': { label: "Dragon's Hoard", p: '#f2c14e', s: '#d1495b', t: '#ffe8a3', d: '#5c3d0a', bg: '#1c1206', ui: 'Alegreya', head: 'Cinzel Decorative', pat: 'scales-24', frame: 'solid-2-diamonds', btn: 'gradient-6', ring: 'gold-6', dice: 'metal-gold', glow: 55, radius: 6 },
    'underdark': { label: 'Underdark', p: '#b48cff', s: '#4fd1c5', t: '#f6e05e', d: '#2d1b4e', bg: '#0b0716', ui: 'Spectral', head: 'Uncial Antiqua', pat: 'tex-smoke', frame: 'glow-1-none', btn: 'glass-8', ring: 'glow-4', dice: 'gem-amethyst', glow: 70, radius: 8 },
    'elven-court': { label: 'Elven Court', p: '#9be7a9', s: '#e8d8a8', t: '#ffffff', d: '#1f3d2a', bg: '#0c1a12', ui: 'Cormorant Garamond', head: 'Almendra Display', pat: 'tex-moss', frame: 'groove-2-diamonds', btn: 'soft-22', ring: 'silver-3', dice: 'gem-emerald', glow: 30, radius: 14 },
    'nine-hells': { label: 'Nine Hells', p: '#ff5a36', s: '#ffb000', t: '#ffe066', d: '#4a0d00', bg: '#140302', ui: 'Vollkorn', head: 'Grenze Gotisch', pat: 'tex-ash', frame: 'ridge-4-studs', btn: 'raised-4', ring: 'bronze-6', dice: 'fire-ruby', glow: 65, radius: 2 },
    'celestial': { label: 'Celestial', p: '#fff3b0', s: '#9ad1ff', t: '#ffffff', d: '#3b4a6b', bg: '#0e1424', ui: 'Marcellus', head: 'Cinzel', pat: 'dots-40', frame: 'glow-2-diamonds', btn: 'glass-999', ring: 'gold-3', dice: 'glow-pearl', glow: 75, radius: 12 },
    'necromancer': { label: "Necromancer's Crypt", p: '#a6ff4d', s: '#6b6b6b', t: '#e0ffd0', d: '#1d2b12', bg: '#070a06', ui: 'IM Fell English', head: 'UnifrakturMaguntia', pat: 'tex-stone', frame: 'dashed-2-brackets', btn: 'outline-0', ring: 'runic-5', dice: 'venom-emerald', glow: 60, radius: 0 },
    'druid-grove': { label: 'Druid Grove', p: '#d9c27a', s: '#6fbf73', t: '#f5f1d0', d: '#2e3b1f', bg: '#121a0c', ui: 'Alegreya Sans', head: 'Eagle Lake', pat: 'tex-wood', frame: 'groove-4-none', btn: 'bevel-8', ring: 'bronze-5', dice: 'bone-gold', glow: 15, radius: 8 },
    'dwarven-forge': { label: 'Dwarven Forge', p: '#ff9d3a', s: '#c0c7cc', t: '#ffd38a', d: '#3a2a1a', bg: '#15100b', ui: 'Barlow Condensed', head: 'Metamorphous', pat: 'bricks-56', frame: 'outset-4-studs', btn: 'bevel-0', ring: 'bronze-8', dice: 'metal-copper', glow: 40, radius: 0 },
    'pirate-seas': { label: 'Pirate Seas', p: '#f4e1b0', s: '#3fa7d6', t: '#ffcf56', d: '#1d3a4a', bg: '#08161f', ui: 'Fondamento', head: 'Pirata One', pat: 'rings-56', frame: 'double-2-brackets', btn: 'stamp-6', ring: 'gold-4', dice: 'bone-pearl', glow: 20, radius: 6 }
  };
  for (const [fam, hue] of FAMILIES) for (const [mk, md] of Object.entries(MOODS)) {
    const grey = /Bone|Silver|Obsidian/.test(fam) ? 12 : null;
    const sat = grey !== null ? grey : mk === 'ironclad' ? 30 : mk === 'feywild' ? 85 : 70;
    const light = !md.dark;
    PRESETS[fam.toLowerCase() + '-' + mk] = { label: fam + ' ' + md.label,
      p: light ? hsl(hue, Math.min(sat + 5, 80), 28) : hsl(hue, sat, fam === 'Obsidian' ? 75 : 62), s: hsl((hue + 150) % 360, light ? 45 : sat, light ? 32 : 60), t: hsl((hue + 40) % 360, light ? 60 : 90, light ? 35 : 72),
      d: light ? hsl(hue, 25, 75) : hsl(hue, Math.max(10, sat - 30), 18), bg: light ? hsl(hue, 30, 91) : hsl(hue, Math.max(8, sat - 40), fam === 'Obsidian' ? 4 : 7), light,
      ui: md.ui, head: md.head, pat: md.pat, frame: md.frame, btn: md.btn, ring: md.ring, shape: md.shape, dice: md.dice + '-' + DICE_COLORS[FAMILIES.findIndex(f => f[0] === fam) % DICE_COLORS.length][0], glow: md.glow, radius: md.radius };
  }
  PRESETS['classic-tome'].ui = 'Libre Baskerville';
  PRESETS['cottagecore'] = { label: 'Cottagecore Meadow', p: '#6b4f3a', s: '#7a9a5b', t: '#d98c8c', d: '#d9cbb0', bg: '#f6efe0', light: true, ui: 'Lora', head: 'Dancing Script', pat: 'tex-linen', frame: 'dashed-2-studs', btn: 'soft-999', ring: 'dotted-5', dice: 'bone-rose', glow: 0, radius: 18, shape: 'cottagecore', patA: 18 };
  PRESETS['cottage-dusk'] = { label: 'Cottagecore Dusk', p: '#e9d8b8', s: '#a7c48b', t: '#f2a7a7', d: '#4a3a2c', bg: '#2a2119', ui: 'Lora', head: 'Dancing Script', pat: 'tex-linen', frame: 'dashed-2-studs', btn: 'soft-999', ring: 'dotted-5', dice: 'bone-rose', glow: 15, radius: 18, shape: 'cottagecore', patA: 10 };
  for (const [k, sh] of [['classic-tome', 'scroll'], ['dragons-hoard', 'metal'], ['underdark', 'glass'], ['elven-court', 'smooth'], ['nine-hells', 'angled'], ['celestial', 'elevated'], ['necromancer', 'sharp'], ['druid-grove', 'cottagecore'], ['dwarven-forge', 'chunky'], ['pirate-seas', 'sketch']]) PRESETS[k].shape = sh;
  const SET_DEFAULT = { preset: 'classic-tome', look: null, fontSize: 16, side: 400, followDM: true, crt: false, motion: true, showNpcHp: false };
  let settings = Object.assign({}, SET_DEFAULT, LS.get('tf-settings', {}));
  settings.look = Object.assign({}, PRESETS[settings.preset] || PRESETS['classic-tome'], settings.look || {});
  let TH = { p: '#7a1f1f', s: '#2b4c7e', t: '#b8860b', d: '#c9b38a', bg: '#f1e4c8' };
  const saveSettings = () => LS.set('tf-settings', Object.assign({}, settings));
  function hexA(hex, a) { const n = parseInt(String(hex).slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }
  function lum(hex) { const n = parseInt(String(hex).slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; }
  function currentLook() {
    if (S && S.theme && S.theme.look && settings.followDM && !isGM()) return Object.assign({}, PRESETS['classic-tome'], S.theme.look, { p: S.theme.p, s: S.theme.s, t: S.theme.t, d: S.theme.d, bg: S.theme.bg });
    if (S && S.theme && settings.followDM && !isGM()) return Object.assign({}, settings.look, S.theme);
    return settings.look;
  }
  function currentTheme() { const l = currentLook(); return { p: l.p, s: l.s, t: l.t, d: l.d, bg: l.bg }; }
  function applyTheme() {
    const L = currentLook();
    TH = { p: L.p, s: L.s || L.p, t: L.t || '#ffd700', d: L.d || '#333', bg: L.bg || '#111' };
    const light = lum(TH.bg) > 0.55;
    const r = document.documentElement.style;
    r.setProperty('--p', TH.p); r.setProperty('--s', TH.s); r.setProperty('--t', TH.t); r.setProperty('--d', TH.d); r.setProperty('--bg', TH.bg);
    r.setProperty('--ink', light ? '#1e140a' : '#000'); r.setProperty('--paper', light ? '#ffffff' : '#000000');
    r.setProperty('--glow', hexA(TH.p, 0.45)); r.setProperty('--gl', String((L.glow ?? 30) / 50)); r.setProperty('--fs', settings.fontSize + 'px'); r.setProperty('--side', settings.side + 'px');
    loadFont(L.ui); loadFont(L.head);
    r.setProperty('--ui', fontStack(L.ui || 'Georgia')); r.setProperty('--display', fontStack(L.head || L.ui || 'Georgia'));
    r.setProperty('--r', (L.radius ?? 4) + 'px'); r.setProperty('--pat', patternCss(L.pat)); r.setProperty('--pat-a', String(L.patA ?? (light ? 14 : 10)));
    const [fs, fw, fc] = String(L.frame || 'solid-2-none').split('-');
    r.setProperty('--fb-style', fs === 'glow' || fs === 'none' ? (fs === 'none' ? 'none' : 'solid') : fs); r.setProperty('--fb-w', (fs === 'none' ? 0 : fs === 'glow' ? 1 : Number(fw) || 2) + 'px');
    const [bs, br] = String(L.btn || 'outline-4').split('-'); r.setProperty('--btn-r', (Number(br) || 0) + 'px');
    const dc = DICE.find(x => x[0] === L.dice) || DICE[0]; r.setProperty('--dice', dc[2]);
    const b = document.body.classList;
    for (const c of [...b]) if (/^(corner|fstyle|btn|dice|shape)-/.test(c)) b.remove(c);
    b.add('shape-' + (SHAPES.some(x => x[0] === L.shape) ? L.shape : 'classic'));
    if (L.shape === 'pixel') loadFont('Press Start 2P'); if (L.shape === 'terminal') loadFont('Share Tech Mono');
    b.add('corner-' + (fc || 'none'), 'fstyle-' + fs, 'btn-' + bs, 'dice-' + String(L.dice || 'plain').split('-')[0]);
    b.toggle('light', light); b.toggle('crt', !!settings.crt); b.toggle('no-motion', settings.motion === false); b.toggle('no-glow', (L.glow ?? 30) === 0);
    const mc = document.querySelector('meta[name=theme-color]'); if (mc) mc.setAttribute('content', TH.bg);
    if (!$('#table').classList.contains('hidden')) resizeCanvas();
  }
  // token ring, drawn on the map canvas in the chosen style
  function drawRing(c, cx, cy, r, p, v, color, hidden) {
    const [st, wS] = String(currentLook().ring || 'solid-4').split('-'); const w = Math.max(1.5 / v.z, p * 0.012 * (Number(wS) || 4));
    if (st === 'none' && !hidden) return;
    c.save(); c.lineWidth = w; c.strokeStyle = color;
    const metal = { gold: ['#fff2a8', '#c99a1e', '#7a5a08'], silver: ['#ffffff', '#b8c0c8', '#5c6670'], bronze: ['#ffd1a1', '#b06a2c', '#5a3214'] }[st];
    if (metal) { const g = c.createLinearGradient(cx - r, cy - r, cx + r, cy + r); g.addColorStop(0, metal[0]); g.addColorStop(0.5, metal[1]); g.addColorStop(1, metal[2]); c.strokeStyle = g; }
    if (hidden || st === 'dashed') c.setLineDash([Math.max(6 / v.z, w * 2), Math.max(4 / v.z, w * 1.4)]);
    if (st === 'dotted') { c.setLineDash([0.1, w * 2.2]); c.lineCap = 'round'; }
    if (st === 'runic') c.setLineDash([w * 4, w, w, w]);
    if (st === 'glow') { c.shadowColor = color; c.shadowBlur = w * 3; }
    c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke();
    if (st === 'double') { c.lineWidth = Math.max(1 / v.z, w / 3); c.beginPath(); c.arc(cx, cy, r - w * 1.4, 0, Math.PI * 2); c.stroke(); }
    if (metal) { c.lineWidth = Math.max(0.6 / v.z, w / 4); c.strokeStyle = color; c.beginPath(); c.arc(cx, cy, r - w * 0.6, 0, Math.PI * 2); c.stroke(); }
    c.restore();
  }
  function setLook(patch) { settings.look = Object.assign({}, settings.look, patch); if (Object.keys(patch).some(k => k !== 'showNpcHp')) settings.preset = 'custom'; settings.followDM = false; saveSettings(); applyTheme(); }
  let settingsTab = 'Presets', settingsQ = '';
  function openSettings(tab) {
    tab = tab || settingsTab; settingsTab = tab;
    const m = modal('Customise the look', true); m.classList.add('frame', 'settings');
    const tabs = ['Presets', 'Shape & style', 'Colours', 'Fonts', 'Background', 'Frames', 'Buttons', 'Tokens', 'Dice', 'Display'];
    m.append(el('div', { class: 'stabs' }, ...tabs.map(t => el('button', { class: t === tab ? 'on' : '', text: t, onclick: () => openSettings(t) }))));
    const L = settings.look; const again = () => openSettings(tab);
    const search = (ph, items, render) => {
      const q = el('input', { class: 'grow', placeholder: ph + ' (' + items.length + ' choices)', value: settingsQ });
      const grid = el('div', { class: 'pickgrid' });
      const fill = () => { grid.textContent = ''; const t = q.value.trim().toLowerCase(); settingsQ = q.value; for (const it of items) if (!t || String(it[1]).toLowerCase().includes(t)) grid.append(render(it)); };
      q.oninput = fill; fill(); return [el('div', { class: 'row', style: 'margin-bottom:8px' }, q), grid];
    };
    const pick = (cur, key, val, label, style, extra) => el('button', { class: 'pick' + (cur === val ? ' on' : ''), title: label, style: style || '', onclick: () => { setLook({ [key]: val }); again(); } }, extra || label);
    if (tab === 'Presets') {
      if (S && isGM()) m.append(el('div', { class: 'sharebox' }, 'Your look is saved on this computer. Share it to make it the look for everyone at the table (players can still choose their own).',
        el('div', { class: 'row', style: 'margin-top:8px' }, el('button', { class: 'primary grow', text: 'Share my look with players', onclick: () => { const l = currentLook(); request({ type: 'meta', theme: { p: l.p, s: l.s, t: l.t, d: l.d, bg: l.bg, look: l } }); toast('Look shared with players'); } }),
          S.theme ? el('button', { text: 'Stop sharing', onclick: () => { request({ type: 'meta', theme: null }); toast('Players see their own looks again'); } }) : null)));
      if (S && !isGM() && S.theme) m.append(el('div', { class: 'sharebox' }, el('label', { class: 'row' }, el('input', { type: 'checkbox', checked: settings.followDM, onchange: e => { settings.followDM = e.target.checked; saveSettings(); applyTheme(); again(); } }), "Use the DM's look for this game")));
      m.append(...search('Find a preset, e.g. dragon, parchment, arcane', Object.entries(PRESETS).map(([k, t]) => [k, t.label, t]), ([k, , t]) => {
        loadFont(t.head);
        return el('button', { class: 'tcard' + (settings.preset === k ? ' on' : ''), style: 'color:' + t.p + ';border-color:' + hexA(t.p, settings.preset === k ? 1 : 0.4) + ';background:' + t.bg + ';font-family:' + fontStack(t.head), onclick: () => { settings.preset = k; settings.look = Object.assign({}, t); settings.followDM = false; saveSettings(); applyTheme(); again(); } },
          t.label, el('div', { class: 'sw' }, ...[t.p, t.s, t.t, t.d].map(c => el('i', { style: 'background:' + c }))));
      }));
    } else if (tab === 'Shape & style') {
      m.append(el('p', { class: 'dim', text: 'Changes the shape of the whole interface: corners, borders, spacing, shadows and buttons. Your colours and fonts stay.' }),
        el('div', { class: 'pickgrid shapes' }, ...SHAPES.map(([k, label, desc]) => el('button', { class: 'pick shapecard shape-prev-' + k + ((L.shape || 'classic') === k ? ' on' : ''), onclick: () => { setLook({ shape: k }); again(); } },
          el('span', { class: 'sp-demo' }, el('i', { class: 'sp-box' }, el('i', { class: 'sp-btn', text: 'Roll' }))), el('span', null, el('b', { text: label }), el('br'), el('small', { text: desc }))))));
    } else if (tab === 'Colours') {
      const slots = [['p', 'Main colour (text, borders)'], ['s', 'Second colour (buttons, highlights)'], ['t', 'Accent (criticals, gold)'], ['bg', 'Background'], ['d', 'Dim colour (bars, empty boxes)']];
      for (const [k, label] of slots) m.append(el('div', { class: 'colslot' }, el('div', { class: 'row' }, el('b', { class: 'grow', text: label }), el('input', { type: 'color', value: L[k], oninput: e => { setLook({ [k]: e.target.value }); } }), el('span', { class: 'mono dim', text: L[k] })),
        el('div', { class: 'swatches' }, ...SWATCHES.map(c => el('button', { class: 'swatch' + (L[k] === c ? ' on' : ''), style: 'background:' + c, title: c, onclick: () => { setLook({ [k]: c }); again(); } })))));
    } else if (tab === 'Fonts') {
      const which = el('select', null, el('option', { value: 'ui', text: 'Body text font' }), el('option', { value: 'head', text: 'Headings & titles font' }));
      which.value = LS.get('tf-fontslot', 'ui'); which.onchange = () => { LS.set('tf-fontslot', which.value); again(); };
      const key = which.value;
      m.append(el('div', { class: 'row', style: 'margin-bottom:8px' }, which, el('span', { class: 'dim', text: 'Now: ' + L[key] })),
        ...search('Find a font', FONTS.map(f => [f, f]), ([f]) => { loadFont(f); return pick(L[key], key, f, f, 'font-family:' + fontStack(f) + ';font-size:1.05rem;text-transform:none', el('span', null, f, el('small', { text: ' The dragon wakes · 1d20+5' }))); }));
    } else if (tab === 'Background') {
      m.append(el('div', { class: 'setrow' }, el('span', { text: 'Pattern strength: ' + (L.patA ?? 12) + '%' }), el('input', { type: 'range', min: 0, max: 100, value: L.patA ?? 12, onchange: e => { setLook({ patA: Number(e.target.value) }); again(); } })),
        ...search('Find a background', PATTERNS, ([k, label]) => pick(L.pat, 'pat', k, label, 'background:' + TH.bg + ';', el('span', null, el('i', { class: 'patprev', style: '--p:' + TH.p + ';--pat-a:30;background:' + patternCss(k).replace(/var\(--p\)/g, TH.p) + ',' + TH.bg }), label))));
    } else if (tab === 'Frames') {
      m.append(...search('Find a frame', FRAMES, ([k, label]) => { const [fs, fw, fc] = k.split('-'); return pick(L.frame, 'frame', k, label, '', el('span', { class: 'frameprev corner-' + fc, style: 'border:' + (fs === 'none' ? '0' : (fs === 'glow' ? '1px solid ' + TH.p + ';box-shadow:0 0 8px ' + TH.p : fw + 'px ' + fs + ' ' + TH.p)) }, label)); }));
    } else if (tab === 'Buttons') {
      m.append(...search('Find a button style', BUTTONS, ([k, label]) => { const [bs, br] = k.split('-'); return pick(L.btn, 'btn', k, label, '', el('span', { class: 'btnprev btn-' + bs, style: '--btn-r:' + br + 'px' }, el('span', { class: 'fakebtn', text: 'Roll' }), ' ' + label)); }));
    } else if (tab === 'Tokens') {
      m.append(el('label', { class: 'row', style: 'margin-bottom:8px' }, el('input', { type: 'checkbox', checked: !!L.showNpcHp, onchange: e => { setLook({ showNpcHp: e.target.checked }); } }), 'Show hit point bars on monsters to players'),
        ...search('Find a token ring', RINGS, ([k, label]) => { const cvs = el('canvas', { width: 44, height: 44 }); const c = cvs.getContext('2d'); c.fillStyle = TH.bg; c.beginPath(); c.arc(22, 22, 17, 0, 7); c.fill(); const old = settings.look.ring; settings.look.ring = k; drawRing(c, 22, 22, 17, 44, { z: 1 }, TH.p, false); settings.look.ring = old; return pick(L.ring, 'ring', k, label, '', el('span', { class: 'row' }, cvs, label)); }));
    } else if (tab === 'Dice') {
      m.append(...search('Find a dice style', DICE, ([k, label, cc]) => pick(L.dice, 'dice', k, label, '', el('span', { class: 'diceprev dice-' + k.split('-')[0], style: '--dice:' + cc }, el('b', { class: 'dv', text: '20' }), ' ' + label))));
    } else {
      const row = (label, ctrl) => el('div', { class: 'setrow' }, el('span', { text: label }), ctrl);
      const glob = (patch) => { Object.assign(settings, patch); saveSettings(); applyTheme(); again(); };
      m.append(
        row('Text size: ' + settings.fontSize + 'px', el('input', { type: 'range', min: 11, max: 26, step: 1, value: settings.fontSize, onchange: e => glob({ fontSize: Number(e.target.value) }) })),
        row('Glow strength: ' + (L.glow ?? 30), el('input', { type: 'range', min: 0, max: 100, value: L.glow ?? 30, onchange: e => { setLook({ glow: Number(e.target.value) }); again(); } })),
        row('Panel corner rounding: ' + (L.radius ?? 4) + 'px', el('input', { type: 'range', min: 0, max: 30, value: L.radius ?? 4, onchange: e => { setLook({ radius: Number(e.target.value) }); again(); } })),
        row('Side panel width: ' + settings.side + 'px (or drag its edge)', el('input', { type: 'range', min: 300, max: 760, step: 10, value: settings.side, onchange: e => glob({ side: Number(e.target.value) }) })),
        row('Old-screen scanlines', el('input', { type: 'checkbox', checked: settings.crt, onchange: e => glob({ crt: e.target.checked }) })),
        row('Animations', el('input', { type: 'checkbox', checked: settings.motion !== false, onchange: e => glob({ motion: e.target.checked }) })),
        el('div', { class: 'row', style: 'margin-top:12px' }, el('button', { text: 'Save look as a file', onclick: () => downloadJSON({ type: 'tf-look', look: settings.look }, 'table-forge-look.json') }),
          el('button', { text: 'Load a look file', onclick: () => { const i = el('input', { type: 'file', accept: '.json' }); i.onchange = async () => { try { const o = JSON.parse(await i.files[0].text()); if (o.type !== 'tf-look') throw 0; settings.look = Object.assign({}, PRESETS['classic-tome'], o.look); settings.preset = 'custom'; saveSettings(); applyTheme(); again(); } catch (e) { toast("That isn't a Table Forge look file", true); } }; i.click(); } }),
          el('div', { class: 'grow' }), el('button', { class: 'danger', text: 'Reset everything', onclick: () => { settings = Object.assign({}, SET_DEFAULT, { look: Object.assign({}, PRESETS['classic-tome']) }); saveSettings(); applyTheme(); again(); } })));
    }
  }
  $('#settingsBtn').onclick = () => openSettings();
  $('#homeSettings').onclick = () => openSettings();
  // drag the edge of the side panel to resize it
  (function () {
    const sp = $('#splitter'); let drag = null;
    sp.addEventListener('pointerdown', e => { drag = { x: e.clientX, w: settings.side }; sp.setPointerCapture(e.pointerId); });
    sp.addEventListener('pointermove', e => { if (!drag) return; settings.side = Math.max(300, Math.min(Math.round(innerWidth * 0.7), drag.w - (e.clientX - drag.x))); document.documentElement.style.setProperty('--side', settings.side + 'px'); resizeCanvas(); });
    sp.addEventListener('pointerup', () => { if (drag) { drag = null; saveSettings(); } });
  })();

  // ================= MUSIC & SOUND =================
  const vol = Object.assign({ music: 0.8, sfx: 0.9, mute: false }, LS.get('tf-vol', {}));
  const musicEl = new Audio(); musicEl.preload = 'auto';
  const srcCache = new Map(); // track id -> playable url
  let audioBlocked = false;
  function dataToBlobUrl(data) {
    const [head, b64] = String(data).split(','); const mime = (head.match(/data:([^;]+)/) || [])[1] || 'audio/mpeg';
    const bin = atob(b64); const arr = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return URL.createObjectURL(new Blob([arr], { type: mime }));
  }
  async function trackSrc(track) {
    if (!track) return null;
    if (track.url) return track.url;
    if (srcCache.has(track.id)) return srcCache.get(track.id);
    let data = null;
    // the DM's music lives on the DM's computer; players only hold it in memory while they play
    if (role === 'host') { try { const rec = await DB.get(track.id, 'audio'); data = rec && rec.data; } catch (e) { } }
    if (!data && role === 'client' && net.conn && net.conn.open) {
      data = await new Promise(res => { audioWaiters.set(track.id, res); net.conn.send({ t: 'audio.get', id: track.id }); setTimeout(() => { if (audioWaiters.has(track.id)) { audioWaiters.delete(track.id); res(null); } }, 120000); });
    }
    if (!data) return null;
    const u = dataToBlobUrl(data); srcCache.set(track.id, u); return u;
  }
  function tryPlay(a) { const p = a.play(); if (p && p.catch) p.catch(() => { audioBlocked = true; renderNowPlaying(); }); }
  // ---- YouTube and Spotify links: played through their own embedded players ----
  function streamKind(u) {
    u = String(u || '');
    let x = u.match(/(?:youtube\.com\/(?:watch\?[^#]*v=|embed\/|shorts\/|live\/)|youtu\.be\/|music\.youtube\.com\/watch\?[^#]*v=)([\w-]{11})/);
    const list = (u.match(/[?&]list=([\w-]+)/) || [])[1];
    if (x || (list && /youtube\.com/.test(u))) return { type: 'youtube', id: x ? x[1] : null, list: list || null };
    x = u.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|album|playlist|episode|show|artist)\/([A-Za-z0-9]+)/) || u.match(/^spotify:(track|album|playlist|episode|show|artist):([A-Za-z0-9]+)/);
    if (x) return { type: 'spotify', kind: x[1], id: x[2], uri: 'spotify:' + x[1] + ':' + x[2] };
    return null;
  }
  // Spotify → YouTube, like Discord music bots: read the song names from Spotify, find each on YouTube.
  const canLookup = () => !!(window.tfDesktop && window.tfDesktop.fetchText);
  function parseLen(t) { const p = String(t || '').split(':').map(Number); if (p.some(isNaN)) return 0; return p.reduce((a, x) => a * 60 + x, 0); }
  async function spotifySongs(sk) {
    const html = await window.tfDesktop.fetchText('https://open.spotify.com/embed/' + sk.kind + '/' + sk.id);
    const m = html.match(/<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/);
    if (!m) throw new Error("Couldn't read that Spotify link");
    const e = JSON.parse(m[1]).props.pageProps.state.data.entity;
    if (Array.isArray(e.trackList) && e.trackList.length) return { name: e.name || e.title || 'Spotify ' + sk.kind, songs: e.trackList.map(t => ({ title: t.title, artist: t.subtitle || '', ms: t.duration || 0 })) };
    const artist = (e.artists || []).map(a => a.name).join(', ');
    return { name: (artist ? artist + ' – ' : '') + (e.title || e.name || 'Song'), songs: [{ title: e.title || e.name, artist, ms: e.duration || 0 }] };
  }
  async function youtubeFind(song) {
    const q = song.title + ' ' + song.artist + ' audio';
    const html = await window.tfDesktop.fetchText('https://www.youtube.com/results?search_query=' + encodeURIComponent(q));
    const parts = html.split('"videoRenderer":{"videoId":"').slice(1, 8);
    const found = parts.map(c => ({ v: c.slice(0, 11), d: parseLen((c.slice(0, 4000).match(/"lengthText":\{[^}]*?\}\},"simpleText":"([\d:]+)"/) || [])[1]) })).filter(x => /^[\w-]{11}$/.test(x.v));
    if (!found.length) return null;
    const want = (song.ms || 0) / 1000;
    if (want) { const close = found.find(x => x.d && Math.abs(x.d - want) <= 20); if (close) return close; }
    return found.find(x => x.d && x.d < 1200) || found[0];
  }
  async function spotifyToYouTube(sk, onProgress) {
    const info = await spotifySongs(sk);
    const songs = info.songs.slice(0, 100), queue = new Array(songs.length).fill(null);
    let next = 0, done = 0;
    const worker = async () => { while (next < songs.length) { const i = next++; try { const r = await youtubeFind(songs[i]); if (r) queue[i] = { v: r.v, d: r.d || Math.round((songs[i].ms || 0) / 1000), n: (songs[i].artist ? songs[i].artist + ' – ' : '') + songs[i].title }; } catch (e) { } onProgress && onProgress(++done, songs.length); } };
    await Promise.all([worker(), worker(), worker(), worker()]);
    return { name: info.name, queue: queue.filter(Boolean), total: songs.length };
  }
  const stream = { key: '', type: '', yt: null, sp: null, box: null, min: LS.get('tf-player-min', false) };
  function loadScriptOnce(src, readyName) {
    window.__nctScripts = window.__nctScripts || {};
    if (!window.__nctScripts[src]) window.__nctScripts[src] = new Promise(res => { const prev = window[readyName]; window[readyName] = function (a) { if (prev) try { prev(a); } catch (e) { } res(a); }; const sc = document.createElement('script'); sc.src = src; sc.async = true; sc.onerror = () => res(null); document.head.appendChild(sc); });
    return window.__nctScripts[src];
  }
  function streamBox() {
    if (stream.box) return stream.box;
    const b = el('div', { id: 'streamplayer', class: stream.min ? 'min' : '' },
      el('div', { class: 'sp-head' }, el('span', { class: 'grow', id: 'spTitle', text: '♪' }),
        isGM() ? el('button', { class: 'small', id: 'spPause', text: '⏸', title: 'Pause for everyone', onclick: () => request({ type: 'music.pause' }) }) : null,
        el('button', { class: 'small ghost', text: '–', title: 'Hide the player (music keeps playing)', onclick: () => { stream.min = true; LS.set('tf-player-min', true); b.classList.add('min'); renderNowPlaying(); } })),
      el('div', { class: 'sp-vol' }, el('span', { text: '🔊' }), el('input', { type: 'range', min: 0, max: 1, step: 0.05, value: vol.music, title: 'Your music volume (only you)', oninput: ev => { vol.music = Number(ev.target.value); LS.set('tf-vol', vol); applyMusic(); } })),
      el('div', { id: 'spSlot' }), el('div', { class: 'sp-shield', title: isGM() ? 'Use ⏸ above, or the Audio tab' : 'Only the DM can pause or change the music. Use 🔊 for your volume.' }));
    document.body.appendChild(b); stream.box = b; return b;
  }
  function showStreamPlayer() { stream.min = false; LS.set('tf-player-min', false); if (stream.box) stream.box.classList.remove('min'); renderNowPlaying(); }
  function stopStream() {
    try { stream.yt && stream.yt.destroy(); } catch (e) { } try { stream.sp && stream.sp.destroy(); } catch (e) { }
    stream.yt = stream.sp = null; stream.key = ''; stream.type = '';
    if (stream.box) { stream.box.remove(); stream.box = null; }
  }
  function streamVolume(m) { return vol.mute ? 0 : Math.round(Math.max(0, Math.min(1, (m.volume ?? 0.6) * vol.music)) * 100); }
  function streamPos(m) { return Math.max(0, (m.offset || 0) + (Date.now() + clockSkew - m.startedAt) / 1000); }
  function watchBlocked(check) { setTimeout(() => { if (!check()) { audioBlocked = true; renderNowPlaying(); } }, 3500); }
  async function playStream(m, sk) {
    const key = m.track.id + '@' + m.startedAt;
    if (stream.key === key) { if (stream.yt && stream.yt.setVolume) { stream.yt.setVolume(streamVolume(m)); vol.mute ? stream.yt.mute() : stream.yt.unMute(); } return; }
    stopStream(); musicEl.pause(); stream.key = key; stream.type = sk.type;
    const b = streamBox(); $('#spTitle', b).textContent = '♪ ' + m.track.name;
    const slot = el('div'); $('#spSlot', b).append(slot);
    b.style.setProperty('--shield-h', (sk.type === 'youtube' ? 158 : (sk.kind === 'track' || sk.kind === 'episode' ? 80 : 152)) + 'px');
    if (sk.type === 'youtube') {
      const YT = await loadScriptOnce('https://www.youtube.com/iframe_api', 'onYouTubeIframeAPIReady').then(() => window.YT);
      if (!YT || !YT.Player || stream.key !== key) { if (!YT) renderNowPlaying("Couldn't reach YouTube"); return; }
      const vars = { autoplay: 1, playsinline: 1, rel: 0, modestbranding: 1, controls: 0, disablekb: 1, fs: 0, origin: location.origin.startsWith('http') ? location.origin : undefined };
      if (sk.list) { vars.listType = 'playlist'; vars.list = sk.list; vars.loop = 1; }
      const queue = (m.track.queue || []).filter(x => x && x.v);
      // where everyone is in the song list right now
      let qi = 0, qt = streamPos(m);
      if (queue.length > 1) { const total = queue.reduce((a, x) => a + (x.d || 0), 0); if (total > 0) { if (m.loop) qt = qt % total; while (qi < queue.length - 1 && qt >= (queue[qi].d || 0)) { qt -= queue[qi].d || 0; qi++; } } }
      const firstId = queue.length ? queue[qi].v : (sk.id || undefined);
      stream.yt = new YT.Player(slot, { width: 280, height: 158, videoId: firstId, playerVars: vars, events: {
        onReady: e => {
          const p = e.target; p.setVolume(streamVolume(m)); if (vol.mute) p.mute();
          if (queue.length > 1) { p.loadPlaylist(queue.map(x => x.v), qi, Math.max(0, qt)); p.setLoop(!!m.loop); }
          else { const d = p.getDuration() || 0; let t = streamPos(m); if (m.loop && d > 0) t = t % d; if (t > 1) p.seekTo(t, true); p.playVideo(); }
          watchBlocked(() => p.getPlayerState && p.getPlayerState() === 1);
        },
        onStateChange: e => { if (e.data === 2 && S && S.audio.music.playing) { try { e.target.playVideo(); } catch (er) { } }
          if (e.data === 1 && queue.length > 1) { try { const i = e.target.getPlaylistIndex(); if (queue[i]) $('#spTitle', stream.box).textContent = '♪ ' + queue[i].n; } catch (er) { } }
          if (e.data === 0 && m.loop && sk.id && !sk.list && queue.length <= 1) { e.target.seekTo(0, true); e.target.playVideo(); } if (e.data === 1 && audioBlocked) { audioBlocked = false; renderNowPlaying(); } },
        onError: () => renderNowPlaying("YouTube won't play this one here (the owner may block embedding)") } });
    } else {
      const API = await loadScriptOnce('https://open.spotify.com/embed/iframe-api/v1', 'onSpotifyIframeApiReady');
      if (!API || stream.key !== key) { if (!API) renderNowPlaying("Couldn't reach Spotify"); return; }
      let playing = false;
      API.createController(slot, { uri: sk.uri, width: 280, height: sk.kind === 'track' || sk.kind === 'episode' ? 80 : 152 }, c => {
        if (stream.key !== key) { try { c.destroy(); } catch (e) { } return; }
        stream.sp = c;
        c.addListener('playback_update', e => { const d = e.data || {}; if (d.isPaused === false) { playing = true; if (audioBlocked) { audioBlocked = false; renderNowPlaying(); } } if (m.loop && d.duration && d.position >= d.duration - 400 && !d.isPaused) { c.seek(0); } });
        c.addListener('ready', () => { c.play(); const t = streamPos(m); if (t > 2 && (sk.kind === 'track' || sk.kind === 'episode')) setTimeout(() => { try { c.seek(t); } catch (e) { } }, 800); watchBlocked(() => playing); });
      });
    }
    renderNowPlaying();
  }
  function resumeStream() {
    if (stream.yt && stream.yt.playVideo) stream.yt.playVideo();
    if (stream.sp) { try { stream.sp.resume ? stream.sp.resume() : stream.sp.play(); } catch (e) { } showStreamPlayer(); }
  }
  async function applyMusic() {
    if (!S || !S.audio) return;
    const m = S.audio.music;
    musicEl.volume = vol.mute ? 0 : Math.max(0, Math.min(1, (m.volume ?? 0.6) * vol.music));
    if (!m.playing || !m.track) { musicEl.pause(); stopStream(); renderNowPlaying(); return; }
    const sk = streamKind(m.track.url);
    if (sk) { await playStream(m, sk); return; }
    stopStream();
    const src = await trackSrc(m.track);
    if (!src) { renderNowPlaying("Couldn't load " + m.track.name); return; }
    if (S.audio.music !== m) return; // changed while loading
    musicEl.loop = !!m.loop;
    const pos = () => { let t = (m.offset || 0) + (Date.now() + clockSkew - m.startedAt) / 1000; if (m.loop && musicEl.duration > 0 && isFinite(musicEl.duration)) t = t % musicEl.duration; return Math.max(0, t); };
    if (musicEl.dataset.key !== m.track.id + '@' + m.startedAt) {
      musicEl.dataset.key = m.track.id + '@' + m.startedAt; musicEl.src = src;
      musicEl.onloadedmetadata = () => { try { const t = pos(); if (!m.loop && musicEl.duration && t >= musicEl.duration) return; musicEl.currentTime = t; } catch (e) { } tryPlay(musicEl); };
    } else if (musicEl.paused) tryPlay(musicEl);
    renderNowPlaying();
  }
  async function playSound(track, v) {
    const src = await trackSrc(track); if (!src) return;
    const a = new Audio(src); a.volume = vol.mute ? 0 : Math.max(0, Math.min(1, (v ?? 1) * vol.sfx)); tryPlay(a);
  }
  function stopAllAudio() { stopStream(); musicEl.pause(); musicEl.removeAttribute('src'); musicEl.dataset.key = ''; renderNowPlaying(); }
  function renderNowPlaying(msg) {
    const box = $('#nowplaying'); box.textContent = '';
    const m = S && S.audio && S.audio.music;
    if (audioBlocked && m && m.playing) { box.classList.remove('hidden'); box.append(el('button', { class: 'small primary', text: '🔊 Tap to turn on sound', onclick: () => { audioBlocked = false; if (stream.type) resumeStream(); else tryPlay(musicEl); renderNowPlaying(); } })); return; }
    if (m && m.paused && m.track) { box.classList.remove('hidden'); box.append('⏸ ' + m.track.name + ' (paused)'); return; }
    if (!m || !m.playing || !m.track) { box.classList.add('hidden'); return; }
    box.classList.remove('hidden'); box.append('♪ ' + (msg || m.track.name));
    if (stream.type && stream.min) box.append(el('button', { class: 'small ghost', text: 'Show player', onclick: showStreamPlayer }));
  }
  $('#audioBtn').onclick = e => {
    const old = $('.popover'); if (old) { old.remove(); return; }
    const r = e.target.getBoundingClientRect();
    const box = el('div', { class: 'popover', style: 'top:' + (r.bottom + 6) + 'px;right:' + Math.max(8, innerWidth - r.right) + 'px' });
    const slider = (k, label) => el('div', { class: 'setrow' }, el('span', { text: label }), el('input', { type: 'range', min: 0, max: 1, step: 0.05, value: vol[k], oninput: ev => { vol[k] = Number(ev.target.value); LS.set('tf-vol', vol); applyMusic(); } }));
    const m = S && S.audio && S.audio.music;
    box.append(el('div', { class: 'section-h', text: 'Your volume' }), slider('music', 'Music'), slider('sfx', 'Sound effects'),
      el('label', { class: 'row' }, el('input', { type: 'checkbox', checked: vol.mute, onchange: ev => { vol.mute = ev.target.checked; LS.set('tf-vol', vol); applyMusic(); } }), 'Mute everything'),
      el('div', { class: 'dim', style: 'font-size:.8rem;margin-top:6px', text: m && m.playing && m.track ? 'Now playing: ' + m.track.name : 'Nothing playing right now.' }));
    document.body.appendChild(box);
    setTimeout(() => document.addEventListener('pointerdown', function off(ev) { if (!box.contains(ev.target) && ev.target !== $('#audioBtn')) { box.remove(); document.removeEventListener('pointerdown', off); } }), 0);
  };
  function fixAudioLink(u) {
    u = String(u || '').trim();
    if (/dropbox\.com/.test(u)) u = u.replace(/[?&]dl=0/, '').replace(/\?$/, '') + (u.includes('?') ? '&' : '?') + 'raw=1';
    const g = u.match(/drive\.google\.com\/file\/d\/([^/]+)/); if (g) u = 'https://drive.google.com/uc?export=download&id=' + g[1];
    return u;
  }
  function addAudioFiles(kind) {
    const inp = el('input', { type: 'file', accept: 'audio/*,.mp3,.wav,.ogg,.m4a,.flac,.webm', multiple: true });
    inp.onchange = async () => {
      const max = kind === 'sound' ? 8 : 25;
      for (const f of inp.files) {
        if (f.size > max * 1048576) { toast(f.name + ' is too big (max ' + max + ' MB). For long music, use a link instead.', true); continue; }
        const data = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(f); });
        const id = N.uid();
        try { await DB.put({ id, data, name: f.name, size: f.size }, 'audio'); } catch (e) { toast('Not enough space to save ' + f.name, true); continue; }
        request({ type: 'audio.track.add', track: { id, name: f.name.replace(/\.[^.]+$/, ''), kind, file: true, size: f.size } });
      }
      toast('Added ' + inp.files.length + ' file' + (inp.files.length === 1 ? '' : 's'));
    };
    inp.click();
  }
  function renderAudio() {
    const box = $('#audioPane'); box.textContent = ''; if (!isGM()) return;
    const tracks = Object.values(S.audio.tracks); const m = S.audio.music;
    const music = tracks.filter(t => t.kind === 'music'), sounds = tracks.filter(t => t.kind === 'sound');
    const nm = el('input', { class: 'grow', placeholder: 'Name, e.g. Afterlife bar' }), url = el('input', { class: 'grow', placeholder: 'Link to an audio file (https://…mp3)' });
    const addLink = kind => { let u = fixAudioLink(url.value); const sk = streamKind(u);
      if (sk && kind === 'sound') { toast('YouTube and Spotify links work for music. For sound effects, upload a file or use a direct .mp3 link.', true); return; }
      if (!sk && /youtube\.com|youtu\.be|spotify\.com|soundcloud\.com/.test(u)) { toast("That link isn't a song, video or playlist. Copy the link from the Share button.", true); return; }
      if (sk && sk.type === 'spotify') u = 'https://open.spotify.com/' + sk.kind + '/' + sk.id;
      if (sk && sk.type === 'spotify' && canLookup()) {
        const typed = nm.value.trim(); nm.value = ''; url.value = '';
        toast('Reading the Spotify link…');
        spotifyToYouTube(sk, (d, n) => { if (n > 1 && (d % 5 === 0 || d === n)) toast('Finding songs on YouTube: ' + d + ' / ' + n); })
          .then(r => {
            if (!r.queue.length) return toast("Couldn't find those songs on YouTube", true);
            request({ type: 'audio.track.add', track: { name: typed || r.name, kind: 'music', url: 'https://www.youtube.com/watch?v=' + r.queue[0].v, queue: r.queue, src: u } });
            toast('Added ' + (typed || r.name) + (r.total > 1 ? ' (' + r.queue.length + ' of ' + r.total + ' songs found)' : ''));
          })
          .catch(e => toast("Couldn't read that Spotify link: " + (e && e.message || e), true));
        return;
      }
      if (sk && !nm.value.trim()) nm.value = sk.type === 'youtube' ? (sk.list && !sk.id ? 'YouTube playlist' : 'YouTube video') : 'Spotify ' + sk.kind; request({ type: 'audio.track.add', track: { name: nm.value.trim() || u.split('/').pop().split('?')[0] || 'Track', kind, url: u } }); nm.value = ''; url.value = ''; };
    box.append(el('div', { class: 'section-h', text: 'Music (plays for everyone, loops)' }),
      el('div', { class: 'col' }, nm, url, el('div', { class: 'row' }, el('button', { class: 'primary grow', text: '+ Add music link', onclick: () => addLink('music') }), el('button', { class: 'grow', text: '⬆ Upload music', onclick: () => addAudioFiles('music') }))),
      el('div', { class: 'setrow' }, el('span', { text: 'Music volume for everyone' }), el('input', { type: 'range', min: 0, max: 1, step: 0.05, value: m.volume ?? 0.6, onchange: e => request({ type: 'music.volume', volume: Number(e.target.value) }) })));
    if ((m.playing || m.paused) && m.track) box.append(el('div', { class: 'row' }, el('span', { class: 'grow', text: (m.paused ? '⏸ Paused: ' : '♪ Now playing: ') + m.track.name }),
      m.paused ? el('button', { class: 'primary', text: '▶ Play', onclick: () => request({ type: 'music.resume' }) }) : el('button', { text: '⏸ Pause', onclick: () => request({ type: 'music.pause' }) }),
      el('button', { class: 'danger', text: '■ Stop', onclick: () => request({ type: 'music.stop' }) })));
    box.append(el('div', { class: 'dim', style: 'font-size:.8rem', text: 'Links can be YouTube videos or playlists, Spotify songs, albums or playlists, or an mp3 (Dropbox and Google Drive share links work). Spotify links are played from YouTube, so everyone hears whole songs (in the web version, Spotify plays 30-second previews for people not logged in).' }));
    for (const t of music) box.append(el('div', { class: 'track' + (m.playing && m.track && m.track.id === t.id ? ' playing' : '') },
      el('span', { class: 'nm', text: (t.src ? '🟢▶️ ' : streamKind(t.url) ? (streamKind(t.url).type === 'youtube' ? '▶️ ' : '🟢 ') : t.url ? '🔗 ' : '♪ ') + t.name + (t.queue && t.queue.length > 1 ? ' · ' + t.queue.length + ' songs' : ''), title: t.src ? 'Spotify link, played from YouTube' : (t.url || 'uploaded file') }),
      el('button', { class: 'small primary', text: '▶', title: 'Play for everyone', onclick: () => request({ type: 'music.play', id: t.id, loop: true }) }),
      el('button', { class: 'small ghost', text: '✎', title: 'Rename', onclick: () => askText('Rename', t.name, n => request({ type: 'audio.track.rename', id: t.id, name: n })) }),
      el('button', { class: 'small ghost danger', text: '✕', onclick: () => askConfirm('Delete "' + t.name + '"?', '', 'Delete', () => { request({ type: 'audio.track.delete', id: t.id }); if (t.file) DB.del(t.id, 'audio').catch(() => { }); }) })));
    box.append(el('div', { class: 'section-h', text: 'Sound effects (click to play for everyone)' }),
      el('div', { class: 'row' }, el('button', { class: 'primary grow', text: '⬆ Upload sounds (mp3, wav, ogg)', onclick: () => addAudioFiles('sound') }), el('button', { class: 'grow', text: '+ From the link above', onclick: () => addLink('sound') })));
    if (!sounds.length) box.append(el('div', { class: 'dim', text: 'No sounds yet. Upload gunshots, alarms, door sounds… Right-click a sound to rename or delete it.' }));
    box.append(el('div', { class: 'soundgrid' }, ...sounds.map(t => el('button', { text: '🔊 ' + t.name, title: 'Play for everyone (right-click for options)', onclick: () => request({ type: 'sound.play', id: t.id }),
      oncontextmenu: e => { e.preventDefault(); askConfirm('Sound: ' + t.name, 'Rename or delete this sound.', 'Delete', () => { request({ type: 'audio.track.delete', id: t.id }); if (t.file) DB.del(t.id, 'audio').catch(() => { }); }); const mm = $('#overlay .modal .row'); if (mm) mm.prepend(el('button', { text: 'Rename', onclick: () => { closeModal(); askText('Rename sound', t.name, n => request({ type: 'audio.track.rename', id: t.id, name: n })); } })); } }))));
    box.append(el('p', { class: 'dim', style: 'font-size:.8rem', text: "Uploaded files are stored on your computer and sent to players the first time they're played (players keep a copy after that, so it's instant next time). Players control their own volume with the 🔊 button." }));
  }

  // ================= JOURNAL (shared, with show/hide) & PRIVATE NOTEPAD =================
  const visLabel = e => e.vis.mode === 'all' ? ['EVERYONE', 'vis-all'] : e.vis.mode === 'some' ? [(e.vis.ids || []).map(playerName).join(', ') || 'CHOSEN PLAYERS', 'vis-some'] : [e.ownerId === S.gmId ? 'DM ONLY' : (e.ownerId === me.id ? 'YOU + DM' : 'ONLY YOU'), 'vis-gm'];
  const folderOpen = LS.get('tf-folders-open', {});
  function renderJournal() {
    const box = $('#journalPane'); box.textContent = '';
    const J = S.journal; const entries = Object.values(J.entries).sort((a, b) => a.title.localeCompare(b.title));
    box.append(el('div', { class: 'row', style: 'flex-wrap:wrap' },
      el('button', { class: 'primary grow', text: '+ New entry', onclick: () => openEntry(null) }),
      isGM() ? el('button', { class: 'grow', text: '+ Folder', onclick: () => askText('New folder name', '', n => request({ type: 'journal.folder.upsert', folder: { name: n } })) }) : null,
      el('button', { class: 'pink grow', text: '📝 My notepad', onclick: openNotepad })));
    const entryRow = e => { const [vl, vc] = visLabel(e); return el('div', { class: 'entry', onclick: () => openEntry(e.id) },
      e.img ? el('span', { text: '🖼' }) : el('span', { text: '▤' }), el('span', { class: 'nm', text: e.title }),
      e.ownerId !== S.gmId ? el('span', { class: 'dim', style: 'font-size:.72rem', text: playerName(e.ownerId) }) : null,
      (isGM() || e.ownerId === me.id) ? el('span', { class: 'badge b-vis ' + vc, text: vl }) : null); };
    const folders = Object.values(J.folders).sort((a, b) => (a.order || 0) - (b.order || 0));
    for (const f of folders) {
      const inF = entries.filter(e => e.folderId === f.id); const open = folderOpen[f.id] !== false;
      const allShown = inF.length && inF.every(e => e.vis.mode === 'all');
      box.append(el('div', { class: 'folder' },
        el('div', { class: 'fh', onclick: () => { folderOpen[f.id] = !open; LS.set('tf-folders-open', folderOpen); renderJournal(); } },
          el('span', { text: (open ? '▾ ' : '▸ ') + f.name, class: 'grow' }), el('span', { class: 'dim', text: String(inF.length) }),
          isGM() ? el('button', { class: 'small', text: allShown ? 'Hide all' : 'Show all', title: allShown ? 'Hide everything in this folder from players' : 'Show everything in this folder to all players', onclick: ev => { ev.stopPropagation(); request({ type: 'journal.folder.vis', id: f.id, vis: { mode: allShown ? 'gm' : 'all' } }); } }) : null,
          isGM() ? el('button', { class: 'small ghost', text: '✎', onclick: ev => { ev.stopPropagation(); askText('Rename folder', f.name, n => request({ type: 'journal.folder.upsert', folder: { id: f.id, name: n } })); } }) : null,
          isGM() ? el('button', { class: 'small ghost danger', text: '✕', onclick: ev => { ev.stopPropagation(); askConfirm('Delete folder "' + f.name + '"?', "Entries inside aren't deleted. They move to Unsorted.", 'Delete', () => request({ type: 'journal.folder.delete', id: f.id })); } }) : null),
        open ? el('div', { class: 'fb' }, ...(inF.length ? inF.map(entryRow) : [el('div', { class: 'dim', style: 'font-size:.8rem', text: 'Empty' })])) : null));
    }
    const loose = entries.filter(e => !e.folderId || !J.folders[e.folderId]);
    const dmLoose = loose.filter(e => e.ownerId === S.gmId), plLoose = loose.filter(e => e.ownerId !== S.gmId);
    if (dmLoose.length) box.append(el('div', { class: 'section-h', text: isGM() ? 'Unsorted' : 'From the DM' }), ...dmLoose.map(entryRow));
    if (plLoose.length) box.append(el('div', { class: 'section-h', text: 'Player notes' }), ...plLoose.map(entryRow));
    if (!entries.length && !folders.length) box.append(el('p', { class: 'dim', text: isGM() ? 'Write handouts, NPC files, clues and maps here. Each one can be DM only, shown to everyone, or shown to chosen players, and you can change that any time.' : 'Handouts the DM shows you appear here. You can also write notes for everyone, or just for you and the DM.' }));
    box.append(el('p', { class: 'dim', style: 'font-size:.78rem', text: '📝 My notepad is private. It stays on this computer and nobody else can see it.' }));
  }
  // ================= NOTE WINDOWS (several can be open at once) =================
  // Journal entries and the private notepad open in floating windows you can drag, resize and keep open while you play.
  const noteWins = new Map(); let noteZ = 41;
  function noteWin(key, title) {
    const had = noteWins.get(key); if (had) { had.front(); return null; }
    const n = noteWins.size, pos = LS.get('tf-nw-pos', {})[key] || {};
    const phone = isPhone();
    const win = el('div', { class: 'notewin modal frame' + (phone ? ' phone' : '') });
    if (!phone) { win.style.left = Math.max(0, Math.min(innerWidth - 200, pos.x !== undefined ? pos.x : 80 + (n % 5) * 90)) + 'px'; win.style.top = Math.max(0, Math.min(innerHeight - 80, pos.y !== undefined ? pos.y : 64 + (n % 5) * 56)) + 'px'; if (pos.w) win.style.width = pos.w + 'px'; if (pos.h) win.style.height = pos.h + 'px'; }
    const ttl = el('span', { class: 'nw-title', text: title });
    const body = el('div', { class: 'nw-body' });
    const flushers = [];
    const front = () => { win.style.zIndex = ++noteZ; for (const w of document.querySelectorAll('.notewin.top')) w.classList.remove('top'); win.classList.add('top'); };
    const remember = () => { if (phone) return; const r = win.getBoundingClientRect(); const all = LS.get('tf-nw-pos', {}); all[key] = { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; const ks = Object.keys(all); if (ks.length > 60) delete all[ks[0]]; LS.set('tf-nw-pos', all); };
    const close = () => { flushers.forEach(f => { try { f(); } catch (e) { } }); remember(); win.remove(); noteWins.delete(key); };
    // ✕ on a note with unsaved changes doesn't close it: you have to save first
    const warn = el('div', { class: 'nw-warn hidden' }, el('span', { text: '✋ Save this note before closing it.' }), el('div', { class: 'grow' }),
      el('button', { class: 'small primary', text: '💾 Save & close', onclick: () => { rec.save ? rec.save() : null; close(); } }),
      el('button', { class: 'small ghost', text: 'Keep writing', onclick: () => warn.classList.add('hidden') }));
    const tryClose = () => { if (rec.unsaved && rec.unsaved()) { warn.classList.remove('hidden'); front(); win.classList.remove('folded'); win.classList.add('shake'); setTimeout(() => win.classList.remove('shake'), 400); return; } close(); };
    const head = el('div', { class: 'nw-head' }, ttl, el('div', { class: 'grow' }),
      el('button', { class: 'small ghost', text: '—', title: 'Fold up / open', onclick: e => { e.stopPropagation(); win.classList.toggle('folded'); } }),
      el('button', { class: 'small ghost', text: '✕', title: 'Close (save first)', onclick: e => { e.stopPropagation(); tryClose(); } }));
    let drag = null;
    head.addEventListener('pointerdown', e => { if (e.target.closest('button') || phone) return; const r = win.getBoundingClientRect(); drag = { dx: e.clientX - r.left, dy: e.clientY - r.top }; try { head.setPointerCapture(e.pointerId); } catch (er) { } });
    head.addEventListener('pointermove', e => { if (!drag) return; win.style.left = Math.max(-win.offsetWidth + 80, Math.min(innerWidth - 60, e.clientX - drag.dx)) + 'px'; win.style.top = Math.max(0, Math.min(innerHeight - 36, e.clientY - drag.dy)) + 'px'; });
    head.addEventListener('pointerup', () => { if (drag) { drag = null; remember(); } });
    win.addEventListener('pointerdown', front, true);
    win.addEventListener('pointerup', () => setTimeout(remember, 0));
    win.append(head, warn, body); document.body.append(win); front();
    const rec = { win, body, front, close, tryClose, flushers, setTitle: t => { ttl.textContent = t; }, refresh: null, unsaved: null, save: null };
    noteWins.set(key, rec); return rec;
  }
  function closeNoteWins() { for (const w of [...noteWins.values()]) w.close(); }
  // save while typing: every 20 words added or removed, when you click away, after a pause, and when the window closes
  function wordAutosave(fields, save, status, opt) {
    opt = opt || {};
    const words = () => fields.reduce((n, f) => n + (f.value.match(/\S+(?=\s)/g) || []).length, 0); // finished words (a space or new line after them)
    let last = words(), dirty = false, idle = null;
    const stamp = () => { const d = new Date(); return d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); };
    const flush = () => { clearTimeout(idle); if (!dirty) return; dirty = false; last = words(); save(); if (status) status.textContent = '✓ Saved at ' + stamp() + ' · ' + last + ' words'; };
    for (const f of fields) {
      f.addEventListener('input', () => { dirty = true; if (status) status.textContent = 'Not saved yet · saves every 20 words, or press Save'; if (Math.abs(words() - last) >= 20) flush(); if (opt.idle !== false) { clearTimeout(idle); idle = setTimeout(flush, 8000); } });
      if (opt.blur !== false) f.addEventListener('blur', flush);
    }
    if (status) status.textContent = last ? last + ' words · saves every 20 words' : 'Saves every 20 words as you type';
    return { flush, saveNow: () => { dirty = true; flush(); }, isDirty: () => dirty, markDirty: () => { dirty = true; if (status) status.textContent = 'Not saved yet'; } };
  }
  window.addEventListener('beforeunload', () => { for (const w of noteWins.values()) w.flushers.forEach(f => { try { f(); } catch (e) { } }); });
  function openEntry(id) {
    const ex = id && S.journal.entries[id];
    const key = 'entry:' + (ex ? ex.id : 'new-' + N.uid());
    const w = noteWin(key, ex ? ex.title : 'New entry'); if (!w) return;
    const mine = !ex || ex.ownerId === me.id || isGM();
    if (!mine) { // read-only handout: stays up to date while open
      w.win.classList.add('readonly');
      w.refresh = fresh => { const e = fresh || S.journal.entries[ex.id]; if (!e) return w.close(); w.setTitle(e.title); w.body.textContent = '';
        if (e.img) w.body.append(el('img', { src: e.img, class: 'nw-img', onclick: () => lightbox(e.img, [e.img]) }));
        w.body.append(el('div', { style: 'white-space:pre-wrap;line-height:1.5', text: e.body || '' }), el('p', { class: 'dim', style: 'font-size:.8rem;margin-top:14px', text: 'Written by ' + playerName(e.ownerId) }),
          canAnnounce() ? el('button', { class: 'small pink', text: '📣 Forward as an announcement', onclick: () => openAnnounce({ title: e.title, text: e.body, imgs: e.img ? [e.img] : [], from: 'Journal', forward: true }) }) : null); };
      w.entryId = ex.id; w.refresh(ex); return;
    }
    const e = ex ? N.clone(ex) : { title: '', body: '', img: '', folderId: null, vis: { mode: 'gm', ids: [] } };
    const entryId = ex ? ex.id : N.uid(); let created = !!ex;
    const title = el('input', { class: 'grow', value: e.title, placeholder: 'Title', style: 'font-size:1.05rem', oninput: ev => w.setTitle(ev.target.value.trim() || 'New entry') });
    const body = el('textarea', { class: 'nw-text', value: e.body, placeholder: isGM() ? 'Handout text, clue, NPC file…' : 'Your note…' });
    let img = e.img;
    const imgBox = el('div');
    const mode = el('select', null,
      el('option', { value: 'gm', text: isGM() ? 'Hidden: DM only' : 'Only me and the DM', selected: e.vis.mode === 'gm' }),
      el('option', { value: 'all', text: 'Shown to everyone', selected: e.vis.mode === 'all' }),
      el('option', { value: 'some', text: 'Shown to chosen players…', selected: e.vis.mode === 'some' }));
    const picks = el('div', { class: 'row', style: 'flex-wrap:wrap' });
    const chosen = new Set(e.vis.ids || []);
    const folder = isGM() ? el('select', null, el('option', { value: '', text: '— Unsorted —' }), ...Object.values(S.journal.folders).map(f => el('option', { value: f.id, text: f.name, selected: f.id === e.folderId }))) : null;
    const status = el('span', { class: 'dim nw-status' });
    const send = () => {
      if (!created && !title.value.trim() && !body.value.trim() && !img) return;
      request({ type: 'journal.entry.upsert', entry: { id: entryId, title: title.value.trim() || 'Untitled', body: body.value, img, folderId: folder ? (folder.value || null) : e.folderId, vis: { mode: mode.value, ids: [...chosen] } } });
      created = true; w.setTitle(title.value.trim() || 'Untitled'); w.entryId = entryId;
    };
    const auto = wordAutosave([title, body], send, status, { blur: false, idle: false }); w.flushers.push(auto.flush); w.entryId = entryId;
    w.unsaved = () => auto.isDirty() && (created || !!(title.value.trim() || body.value.trim() || img)); w.save = () => auto.saveNow();
    const changed = () => auto.saveNow();
    const drawImg = () => { imgBox.textContent = ''; if (img) imgBox.append(el('img', { src: img, class: 'nw-img' }), el('button', { class: 'small danger', text: 'Remove picture', onclick: () => { img = ''; drawImg(); changed(); } })); };
    const drawPicks = () => { picks.textContent = ''; if (mode.value !== 'some') return; const ps = Object.values(S.players).filter(p => p.id !== S.gmId && p.id !== me.id); if (!ps.length) picks.append(el('span', { class: 'dim', text: 'No players have joined yet' }));
      for (const p of ps) picks.append(el('label', { class: 'row' }, el('input', { type: 'checkbox', checked: chosen.has(p.id), onchange: ev => { if (ev.target.checked) chosen.add(p.id); else chosen.delete(p.id); changed(); } }), p.name)); };
    mode.onchange = () => { drawPicks(); changed(); }; if (folder) folder.onchange = changed;
    drawImg(); drawPicks();
    w.body.append(el('div', { class: 'row', style: 'margin-bottom:8px' }, title),
      el('div', { class: 'row', style: 'flex-wrap:wrap;margin-bottom:6px' }, el('label', { text: 'Who can see it' }), mode, folder ? el('label', { text: 'Folder' }) : null, folder), picks,
      el('div', { style: 'margin:6px 0' }, imgBox, el('button', { class: 'small', text: '🖼 Add / change picture', onclick: () => pickImage(1600, u => { img = u; drawImg(); changed(); }) })),
      body,
      el('div', { class: 'row', style: 'margin-top:8px;flex-wrap:wrap' }, status, el('div', { class: 'grow' }),
        el('button', { class: 'small danger ghost', text: 'Delete', onclick: () => { if (!created) return w.close(); askConfirm('Delete "' + (title.value || 'Untitled') + '"?', '', 'Delete', () => { w.flushers.length = 0; request({ type: 'journal.entry.delete', id: entryId }); w.close(); }); } }),
        canAnnounce() ? el('button', { class: 'small pink', text: '📣 Announce', title: 'Send this to everyone\'s screen right now', onclick: () => openAnnounce({ title: title.value, text: body.value, imgs: img ? [img] : [], from: 'Journal', forward: true }) }) : null,
        el('button', { class: 'small', text: '💾 Save', onclick: () => { auto.saveNow(); toast('Saved'); } }),
        el('button', { class: 'small primary', text: '✓ Save & close', onclick: () => { auto.saveNow(); w.close(); toast('Saved'); } })));
    setTimeout(() => (ex ? body : title).focus(), 0);
  }
  // an entry changed or was deleted: windows that only show it update; the one you're typing in is left alone
  function entryChanged(entry, deletedId) {
    if (deletedId) { const w = noteWins.get('entry:' + deletedId) || [...noteWins.values()].find(x => x.entryId === deletedId); if (w) { w.flushers.length = 0; w.close(); } return; }
    const w = entry && noteWins.get('entry:' + entry.id); if (w && w.refresh) w.refresh(entry);
  }
  function refreshOpenEntry() { }
  function openNotepad() {
    const key = 'tf-notepad-' + (S ? S.id : 'x');
    const w = noteWin('notepad:' + key, '📝 My notepad (private)'); if (!w) return;
    const ta = el('textarea', { class: 'nw-text', value: LS.get(key, ''), placeholder: 'Anything you like: plans, suspicions, names, phone numbers… Only you can see this. It stays on this computer.' });
    const status = el('span', { class: 'dim nw-status' });
    const auto = wordAutosave([ta], () => LS.set(key, ta.value), status, { blur: false, idle: false }); w.flushers.push(auto.flush);
    w.unsaved = auto.isDirty; w.save = auto.saveNow;
    w.body.append(el('p', { class: 'dim', style: 'font-size:.8rem;margin:0 0 6px', text: 'Kept on this computer only, for this game. Not even the ' + (isGM() ? 'players' : 'DM') + ' can see it.' }), ta, el('div', { class: 'row', style: 'margin-top:6px' }, status, el('div', { class: 'grow' }), el('button', { class: 'small primary', text: '💾 Save', onclick: () => { auto.saveNow(); toast('Notepad saved'); } })));
    setTimeout(() => ta.focus(), 0);
  }
  applyTheme();

  // ================= MACROS, ROLL TOGGLES & DAMAGE =================
  // Macro formulas use dice plus @tokens: @STR (modifier), @STR_SAVE, @PB (proficiency), @LVL, @Stealth or @{Sleight of Hand} (skill bonus), @SPELL (spell attack), @DC (spell save DC), @INIT
  function resolveFormula(sh, f) {
    let bad = null; const E = ED();
    const val = name => {
      const n = name.trim(); const up = n.toUpperCase().replace(/\s+/g, '_');
      if (N.ABILS.includes(up)) return N.abilMod(sh, up);
      const sv = up.match(/^(STR|DEX|CON|INT|WIS|CHA)_SAVE$/); if (sv) return N.saveBonus(sh, sv[1], E);
      if (up === 'PB' || up === 'PROF') return N.profBonus(sh);
      if (up === 'LVL' || up === 'LEVEL') return sh.level || 1;
      if (up === 'SPELL' || up === 'SPELLATK') return N.spellAttack(sh) || 0;
      if (up === 'DC' || up === 'SPELLDC') return N.spellDC(sh) || 0;
      if (up === 'INIT') return N.initBonus(sh, E);
      if (up === 'AC') return sh.ac || 0;
      const SK = N.skillsOf(sh); const sk = SK.find(k => k[1].toLowerCase() === n.toLowerCase() || k[0] === n.toLowerCase()) || SK.find(k => k[1].toLowerCase().startsWith(n.toLowerCase()));
      if (sk) return N.skillBonus(sh, sk[0], E);
      bad = n; return 0;
    };
    let out = String(f || '').replace(/@\{([^}]+)\}|@([A-Za-z][A-Za-z_]*)/g, (m, a, b) => '(' + val(a || b) + ')');
    out = out.replace(/\(\s*(-?\d+)\s*\)/g, (m, n) => n).replace(/\s+/g, '').replace(/\+\+/g, '+').replace(/\+-/g, '-').replace(/--/g, '+').replace(/-\+/g, '-');
    if (bad) throw new Error('Unknown @' + bad + '. Use @STR…@CHA, @DEX_SAVE, @PB, @LVL, a skill (@Stealth or @{Sleight of Hand}), @SPELL, @DC or @INIT');
    return out;
  }
  function modValue(sh, m) { return m.value; }
  // which toggles apply to which roll: hit (attacks), dmg (damage), check (ability checks & skills), save (saving throws)
  function activeMods(sh, kind) { return (sh.mods || []).filter(m => m.on && modValue(sh, m) !== '+0' && (m.applies === kind || (m.applies === 'both' && (kind === 'hit' || kind === 'dmg')) || (m.applies === 'all' && kind && kind !== 'dmg'))); }
  // rolls a formula with the character's switched-on toggles added automatically. A crit doubles toggle dice too.
  function rollWithMods(sh, formula, label, kind, extra) {
    let f; try { f = resolveFormula(sh, formula); } catch (e) { toast(e.message, true); return; }
    const mods = kind ? activeMods(sh, kind) : [];
    for (const m of mods) f += (extra && extra.crit && kind === 'dmg') ? N.critDice(modValue(sh, m)) : modValue(sh, m);
    try { N.roll(f); } catch (e) { toast('"' + formula + '" isn\'t a roll like 1d20 + @STR + @PB', true); return; }
    rollReq(f, label + (mods.length ? ' [' + mods.map(m => m.name + ' ' + modValue(sh, m)).join(', ') + ']' : ''), Object.assign({ kind, sheetId: sh.id }, extra || {}));
  }
  function saveSheetNow(sh) { request({ type: 'sheet.upsert', sheet: N.clone(sh) }); }
  const APPLIES = [['hit', 'Attacks'], ['dmg', 'Damage'], ['both', 'Attacks + damage'], ['check', 'Checks'], ['save', 'Saves'], ['all', 'Every d20']];
  function modChips(sh, editable, onChange) {
    const wrap = el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' });
    for (const m of sh.mods || []) {
      const ap = APPLIES.find(a => a[0] === m.applies) || APPLIES[0];
      wrap.append(el('button', { class: 'small' + (m.on ? ' primary' : ' ghost'), title: 'Added to: ' + ap[1] + (editable ? ' · click to switch on/off' : ''), style: 'text-transform:none', disabled: !editable, onclick: () => { m.on = !m.on; onChange(); } },
        (m.on ? '● ' : '○ ') + m.name + ' ' + modValue(sh, m)));
    }
    return wrap;
  }
  function editModsDialog(sh, done) {
    const m = modal('Roll toggles: ' + sh.name, true);
    const list = el('div', { class: 'col' });
    const draw = () => {
      list.textContent = '';
      (sh.mods || []).forEach((md, i) => list.append(el('div', { class: 'row' },
        el('input', { type: 'checkbox', checked: md.on, title: 'On', onchange: e => { md.on = e.target.checked; } }),
        el('input', { class: 'grow', value: md.name, oninput: e => { md.name = e.target.value; } }),
        el('input', { value: md.value, style: 'width:80px', title: 'e.g. +2, -5, +1d4', oninput: e => { md.value = e.target.value; } }),
        el('select', { onchange: e => { md.applies = e.target.value; } }, ...APPLIES.map(([v, l]) => el('option', { value: v, text: l, selected: md.applies === v }))),
        el('button', { class: 'small ghost danger', text: '✕', onclick: () => { sh.mods.splice(i, 1); draw(); } }))));
    };
    draw();
    m.append(el('p', { class: 'dim', style: 'font-size:.85rem', text: 'Switched-on toggles are added to the matching rolls automatically. Values can be numbers (+2, -5) or dice (+1d4).' }), list,
      el('div', { class: 'row', style: 'margin-top:10px' },
        el('button', { text: '+ Add toggle', onclick: () => { sh.mods = sh.mods || []; sh.mods.push({ id: N.uid(), name: 'New toggle', value: '+1', applies: 'hit', on: true }); draw(); } }),
        el('button', { class: 'ghost', text: 'Add the standard ones back', onclick: () => { sh.mods = sh.mods || []; for (const d of N.DEFAULT_MODS) if (!sh.mods.some(x => x.name === d.name)) sh.mods.push(Object.assign({ id: N.uid(), on: false }, d)); draw(); } }),
        el('div', { class: 'grow' }),
        el('button', { class: 'primary', text: 'Save', onclick: () => { for (const md of sh.mods) { const v = N.cleanModValue(md.value); if (v === null) { toast('"' + md.value + '" isn\'t a modifier like +2 or +1d4', true); return; } md.value = v; } saveSheetNow(sh); closeModal(); if (done) done(); } })));
  }
  function editMacroDialog(sh, macro, done) {
    const isNew = !macro; macro = macro || { id: N.uid(), name: '', formula: '1d20 + @STR + @PB', kind: 'hit' };
    const m = modal(isNew ? 'New macro' : 'Edit macro');
    const name = el('input', { class: 'grow', value: macro.name, placeholder: 'Button name, e.g. Greataxe' });
    const f = el('input', { class: 'grow mono', value: macro.formula });
    const kind = el('select', null, ...[['hit', 'Attack roll (adds attack toggles)'], ['dmg', 'Damage roll (adds damage toggles)'], ['check', 'Ability check (adds check toggles)'], ['', 'Other roll (no toggles)']].map(([v, l]) => el('option', { value: v, text: l, selected: macro.kind === v })));
    const preview = el('div', { class: 'mono dim', style: 'font-size:.85rem;min-height:1.2em' });
    const upd = () => { try { const r = resolveFormula(sh, f.value); N.roll(r); preview.textContent = '= ' + r; preview.style.color = ''; } catch (e) { preview.textContent = e.message || 'Not a valid roll yet'; preview.style.color = 'var(--red)'; } };
    f.oninput = upd; upd();
    m.append(el('div', { class: 'col' }, name, f, preview, kind,
      el('div', { class: 'dim', style: 'font-size:.8rem;line-height:1.6' }, 'Examples: ', el('span', { class: 'mono', text: '2d20kh1 + @DEX + @PB' }), ' (advantage) · ', el('span', { class: 'mono', text: '1d12 + @STR' }), ' · ', el('span', { class: 'mono', text: '8d6' }), ' · ', el('span', { class: 'mono', text: '1d20 + @{Sleight of Hand}' }),
        el('br'), 'Tokens: @STR…@CHA (modifiers), @WIS_SAVE, @PB, @LVL, any skill, @SPELL, @DC, @INIT, @AC. 2d20kh1 = advantage, 2d20kl1 = disadvantage, 4d6dl1 = drop the lowest.')),
      el('div', { class: 'row', style: 'margin-top:12px' },
        isNew ? null : el('button', { class: 'danger', text: 'Delete', onclick: () => { sh.macros = sh.macros.filter(x => x.id !== macro.id); saveSheetNow(sh); closeModal(); if (done) done(); } }),
        el('div', { class: 'grow' }),
        el('button', { class: 'primary', text: 'Save', onclick: () => { try { N.roll(resolveFormula(sh, f.value)); } catch (e) { toast(e.message || 'Not a valid roll', true); return; } macro.name = name.value.trim() || 'Roll'; macro.formula = f.value; macro.kind = kind.value; sh.macros = sh.macros || []; if (isNew) sh.macros.push(macro); saveSheetNow(sh); closeModal(); if (done) done(); } })));
    setTimeout(() => name.focus(), 0);
  }
  function runMacro(sh, mc) { rollWithMods(sh, mc.formula, sh.name + ': ' + mc.name, mc.kind); }

  // macro bar above the chat box: pick one of your characters, click its macros, flip its toggles
  let macroChipsOpen = false;
  function renderMacroBar() {
    const bar = $('#macrobar'); if (!bar) return; bar.textContent = '';
    if (!S) return;
    const mine = mySheets();
    if (!mine.length) { bar.classList.add('hidden'); return; }
    bar.classList.remove('hidden');
    const key = 'tf-active-sheet-' + S.id; let cur = S.sheets[LS.get(key, '')]; if (!cur || !canEditSheet(cur)) cur = mine[0];
    const sel = el('select', { style: 'max-width:140px;font-size:.8rem;padding:2px 4px', onchange: e => { LS.set(key, e.target.value); renderMacroBar(); renderAmmoBar(); } }, ...mine.map(x => el('option', { value: x.id, text: x.name, selected: x.id === cur.id })));
    const sh = N.clone(cur);
    const macros = el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' }, ...(sh.macros || []).map(mc => el('button', { class: 'small primary', style: 'text-transform:none', title: mc.formula, text: '▶ ' + mc.name, onclick: () => runMacro(sh, mc), oncontextmenu: e => { e.preventDefault(); editMacroDialog(sh, mc, renderMacroBar); } })),
      el('button', { class: 'small ghost', text: '+ Macro', title: 'Make a roll button', onclick: () => editMacroDialog(sh, null, renderMacroBar) }),
      el('button', { class: 'small pink', text: '🎯 Attack', title: 'Attack your target (pick one with the 🎯 tool or right-click → Target)', onclick: () => openAttack() }),
      el('button', { class: 'small ghost', text: '🛡 Save…', title: 'Roll a saving throw', onclick: () => quickSave(sh) }));
    const on = (sh.mods || []).filter(m => m.on);
    bar.append(...[el('div', { class: 'row', style: 'gap:6px' }, sel, macros),
      el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px;margin-top:4px' },
        el('button', { class: 'small' + (macroChipsOpen ? ' primary' : ' ghost'), text: '⚙ Toggles' + (on.length ? ' (' + on.length + ' on)' : ''), onclick: () => { macroChipsOpen = !macroChipsOpen; renderMacroBar(); } }),
        ...(macroChipsOpen ? [] : on.map(m => el('span', { class: 'badge b-vis', style: 'color:var(--p)', text: m.name + ' ' + modValue(sh, m) })))),
      macroChipsOpen ? el('div', { style: 'margin-top:4px' }, modChips(sh, true, () => { saveSheetNow(sh); setTimeout(renderMacroBar, 30); }), el('button', { class: 'small ghost', style: 'margin-top:4px', text: 'Edit toggles…', onclick: () => editModsDialog(sh, renderMacroBar) })) : null].filter(Boolean));
  }
  function quickSave(sh) {
    const m = modal('Saving throw: ' + sh.name);
    const dc = el('input', { type: 'number', placeholder: 'DC (optional)', style: 'width:120px' });
    m.append(el('div', { class: 'row' }, el('label', { text: 'DC' }), dc), el('div', { class: 'row', style: 'flex-wrap:wrap;margin-top:10px' }, ...N.ABILS.map(a => el('button', { class: 'primary', text: a + ' ' + sign(N.saveBonus(sh, a, ED())), onclick: () => { closeModal(); rollWithMods(sh, N.d20(advState) + sign(N.saveBonus(sh, a, ED())), sh.name + ': ' + N.ABIL_NAMES[a] + ' save' + advLabel(advState), 'save', dc.value ? { dc: Number(dc.value) } : {}); } }))),
      el('div', { style: 'margin-top:10px' }, advBar()));
  }

  // apply a damage roll from chat to any creature you control
  function applyDamageDialog(msg) {
    const targets = Object.values(S.sheets).filter(x => canEditSheet(x));
    if (!targets.length) return toast('There are no creatures you can apply damage to', true);
    const m = modal('Apply damage: ' + msg.roll.total);
    const dmg = el('input', { type: 'number', value: msg.roll.total, style: 'width:90px' });
    const sel = selected && activeMap() && activeMap().tokens[selected] && activeMap().tokens[selected].sheetId;
    const tgt = el('select', { class: 'grow' }, ...targets.map(x => el('option', { value: x.id, text: x.name + ' (' + x.hp.cur + '/' + N.hpMax(x, ED()) + ' HP)', selected: x.id === sel || (targetId && activeMap() && activeMap().tokens[targetId] && activeMap().tokens[targetId].sheetId === x.id) })));
    const type = el('select', null, el('option', { value: '', text: 'untyped' }), ...N.DAMAGE_TYPES.map(t => el('option', { value: t, text: t, selected: msg.dtype === t })));
    const half = el('input', { type: 'checkbox' });
    const calc = el('div', { class: 'mono', style: 'background:var(--field);border:1px solid var(--line);padding:10px;margin:10px 0;line-height:1.7;white-space:pre-wrap' });
    const compute = () => {
      const sh = S.sheets[tgt.value]; if (!sh) return null;
      let d = Math.max(0, Number(dmg.value) || 0); const lines = ['Damage rolled        ' + d];
      if (half.checked) { d = Math.floor(d / 2); lines.push('Half (made the save)  ' + d); }
      const sc = N.damageScale(sh, type.value, false); const final = Math.floor(d * sc.k); if (sc.why) lines.push(sc.why + '  → ' + final);
      const after = Math.max(0, sh.hp.cur - Math.max(0, final - sh.hp.temp));
      lines.push('Hit points           ' + sh.hp.cur + (sh.hp.temp ? ' (+' + sh.hp.temp + ' temp)' : '') + ' → ' + after + ' / ' + N.hpMax(sh, ED()));
      calc.textContent = lines.join('\n'); return { sh, final };
    };
    [dmg, tgt, type, half].forEach(x => x.addEventListener('input', compute));
    m.append(el('div', { class: 'col' }, el('div', { class: 'row' }, el('label', { text: 'Damage' }), dmg, el('label', { text: 'Type' }), type), el('div', { class: 'row' }, el('label', { text: 'Target' }), tgt), el('label', { class: 'row' }, half, 'Half damage (the target made its saving throw)')), calc,
      el('div', { class: 'row' }, el('div', { class: 'grow' }), el('button', { class: 'ghost', text: 'Cancel', onclick: closeModal }),
        el('button', { class: 'pink', text: 'Apply damage', onclick: () => { const r = compute(); if (!r) return; request({ type: 'hp', id: r.sh.id, mode: 'dmg', amount: half.checked ? Math.floor((Number(dmg.value) || 0) / 2) : Number(dmg.value) || 0, dtype: type.value, crit: !!msg.crit }); closeModal(); } })));
    compute();
  }

  // ================= LIBRARY: core rules (every game), homebrew (this game), your own books, quick reference =================
  // Core rules: the free System Reference Document (SRD 5.1 for 2014, SRD 5.2 for 2024, both CC-BY-4.0), downloaded once onto
  // this computer and used by every game. Homebrew: imported per game (Homebrewery links, pasted text or files).
  const SRD_BASE = 'https://www.dnd5eapi.co';
  const CORE_CATS = {
    '2014': [['spells', 'Spells'], ['monsters', 'Monsters'], ['magic-items', 'Magic items'], ['equipment', 'Equipment'], ['conditions', 'Conditions'], ['classes', 'Classes'], ['races', 'Races'], ['feats', 'Feats'], ['backgrounds', 'Backgrounds'], ['rule-sections', 'Rules']],
    '2024': [['spells', 'Spells'], ['monsters', 'Monsters'], ['magic-items', 'Magic items'], ['equipment', 'Equipment'], ['conditions', 'Conditions'], ['classes', 'Classes'], ['species', 'Species'], ['feats', 'Feats'], ['backgrounds', 'Backgrounds'], ['weapon-mastery-properties', 'Weapon mastery']]
  };
  const core = {}; // core[ed][cat] = [{ index, name, data }]
  async function coreLoad(ed) {
    if (core[ed]) return core[ed]; core[ed] = {};
    try { const all = await DB.all('core'); for (const r of all) if (r.ed === ed) core[ed][r.cat] = r.items; } catch (e) { }
    return core[ed];
  }
  const useCore = () => !S || !S.settings || S.settings.coreBooks !== false;
  async function getText(url) {
    if (DESKTOP && window.tfDesktop.fetchText) return await window.tfDesktop.fetchText(url);
    const r = await fetch(url); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.text();
  }
  async function getJSON(url) { return JSON.parse(await getText(url)); }
  let coreBusy = false;
  async function coreDownload(ed, onProgress) {
    if (coreBusy) return; coreBusy = true;
    try {
      await coreLoad(ed); let done = 0;
      for (const [cat, label] of CORE_CATS[ed]) {
        let list; try { list = await getJSON(SRD_BASE + '/api/' + ed + '/' + cat); } catch (e) { if (cat === 'rule-sections' || cat === 'weapon-mastery-properties') continue; throw new Error("Couldn't reach the free rules site (" + e.message + '). Check your internet connection.'); }
        const res = list.results || []; const items = new Array(res.length); let i = 0;
        const worker = async () => { while (i < res.length) { const k = i++; const it = res[k]; try { items[k] = { index: it.index, name: it.name, data: await getJSON(SRD_BASE + it.url) }; } catch (e) { items[k] = { index: it.index, name: it.name, data: null }; } if (onProgress) onProgress(label, k + 1, res.length, done); } };
        await Promise.all([1, 2, 3, 4, 5, 6].map(worker));
        const keep = items.filter(x => x && x.data);
        core[ed][cat] = keep; await DB.put({ id: ed + ':' + cat, ed, cat, items: keep, at: Date.now() }, 'core');
        done++;
      }
      LS.set('tf-core-' + ed, Date.now());
    } finally { coreBusy = false; }
  }
  // everything you can look up in this game: core rules (if on) + homebrew
  let brewCache = new Map(); // homebrew id → parsed
  function brewParsed(d) { const c = brewCache.get(d.id); if (c && c.at === d.updatedAt) return c.p; const p = N.parseBrew(d.text); brewCache.set(d.id, { at: d.updatedAt, p }); return p; }
  function homebrewDocs() { return S ? Object.values(N.upgrade(S).homebrew).sort((a, b) => a.addedAt - b.addedAt) : []; }
  function coreSpellInfo(name) {
    const n = String(name || '').trim().toLowerCase(); if (!n) return null;
    for (const d of homebrewDocs()) { const sp = brewParsed(d).spells.find(x => x.name.toLowerCase() === n); if (sp) return { level: sp.level, conc: /concentration/i.test(sp.md), ritual: /ritual/i.test(sp.md) }; }
    const list = useCore() && core[ED()] && core[ED()].spells; const hit = list && list.find(x => x.name.toLowerCase() === n);
    return hit ? { level: hit.data.level, conc: !!hit.data.concentration, ritual: !!hit.data.ritual } : null;
  }
  function coreSpellLevel(name) { const i = coreSpellInfo(name); return i ? i.level : null; }
  function spellNameList() {
    const names = new Set(); if (useCore() && core[ED()] && core[ED()].spells) core[ED()].spells.forEach(x => names.add(x.name));
    homebrewDocs().forEach(d => brewParsed(d).spells.forEach(x => names.add(x.name)));
    return el('datalist', { id: 'tfSpellNames' }, ...[...names].sort().map(n => el('option', { value: n })));
  }
  if (typeof requestIdleCallback === 'function') requestIdleCallback(() => { coreLoad('2014'); coreLoad('2024'); }); else setTimeout(() => { coreLoad('2014'); coreLoad('2024'); }, 1500);
  // show one rule / spell / item by name (homebrew first, then the core rules)
  async function showRule(name, cat) {
    const n = String(name || '').trim().toLowerCase();
    for (const d of homebrewDocs()) { const p = brewParsed(d); const hit = [...p.spells, ...p.items].find(x => x.name.toLowerCase() === n) || p.sections.find(x => x.title.toLowerCase() === n); if (hit) return ruleModal(hit.name || hit.title, N.mdToHtml(hit.md), d.title); }
    if (useCore()) { const c = await coreLoad(ED()); for (const [k] of CORE_CATS[ED()]) { if (cat && k !== cat && cat !== 'any') continue; const hit = (c[k] || []).find(x => x.name.toLowerCase() === n); if (hit) return ruleModal(hit.name, N.mdToHtml(N.srdToMarkdown(hit.data)), 'Core rules (SRD ' + (ED() === '2024' ? '5.2' : '5.1') + ')'); } }
    toast('"' + name + '" isn\'t in the core rules or this game\'s homebrew' + (useCore() && !LS.get('tf-core-' + ED(), 0) ? '. Download the core rules in the Books tab.' : ''), true);
  }
  function ruleModal(title, html, from) {
    const m = modal(title, true);
    const body = el('div', { class: 'brew' }); body.innerHTML = html;
    m.append(body, el('div', { class: 'row', style: 'margin-top:10px' }, el('span', { class: 'dim grow', style: 'font-size:.78rem', text: from || '' }),
      el('button', { class: 'small', text: 'Share to chat', onclick: () => { request({ type: 'chat', text: '📖 ' + title + ': ' + body.textContent.replace(/\s+/g, ' ').slice(0, 1500) }); toast('Shared'); } }),
      canAnnounce() ? el('button', { class: 'small pink', text: '📣 Announce', onclick: () => openAnnounce({ title, text: body.innerText.slice(0, 8000), imgs: [...body.querySelectorAll('img')].map(i => i.src).filter(u => /^https:/.test(u)).slice(0, 8), from: from || '', forward: true }) }) : null));
  }

  // ---- your own PDF books (kept on this computer, available in every game) ----
  const BOOK_LINES = { '2014': 'Core books · 2014 rules', '2024': 'Core books · 2024 rules', other: 'Other books & settings' };
  let pdfLib = null;
  function loadPdfLib() {
    if (pdfLib) return Promise.resolve(pdfLib);
    const tryLoad = (src, worker) => new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = src; sc.onload = () => window.pdfjsLib ? res(worker) : rej(); sc.onerror = rej; document.head.appendChild(sc); });
    return tryLoad('pdf.min.js', 'pdf.worker.min.js')
      .catch(() => tryLoad('https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js', 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js'))
      .then(worker => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = worker; pdfLib = window.pdfjsLib; return pdfLib; });
  }
  const bookList = () => LS.get('tf-books', []);
  const saveBookList = l => LS.set('tf-books', l);
  const openPdfs = new Map();
  async function getPdf(id) {
    if (openPdfs.has(id)) return openPdfs.get(id);
    const rec = await DB.get(id, 'books'); if (!rec) throw new Error('That book is no longer on this computer');
    const lib = await loadPdfLib();
    const pdf = await lib.getDocument({ data: new Uint8Array(rec.data), isEvalSupported: false, disableFontFace: false }).promise;
    openPdfs.set(id, pdf); return pdf;
  }
  async function bookText(id, onProgress) {
    const cached = await DB.get(id, 'booktext').catch(() => null); if (cached) return cached.pages;
    const pdf = await getPdf(id); const pages = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const pg = await pdf.getPage(i); const tc = await pg.getTextContent();
      pages.push(tc.items.map(x => x.str + (x.hasEOL ? '\n' : ' ')).join('').replace(/[ \t]+/g, ' '));
      if (onProgress && i % 5 === 0) onProgress(i, pdf.numPages);
    }
    await DB.put({ id, pages }, 'booktext').catch(() => { });
    return pages;
  }
  function addBookFiles(line) {
    const inp = el('input', { type: 'file', accept: 'application/pdf,.pdf', multiple: true });
    inp.onchange = async () => {
      for (const f of inp.files) {
        const id = N.uid(); toast('Adding ' + f.name + '…');
        try { await DB.put({ id, data: await f.arrayBuffer() }, 'books'); }
        catch (e) { toast('Not enough space on this computer for ' + f.name, true); continue; }
        const l = bookList(); l.push({ id, name: f.name.replace(/\.pdf$/i, ''), line, size: f.size, added: Date.now() }); saveBookList(l);
      }
      renderBooks();
    };
    inp.click();
  }

  // ---- the Books tab ----
  function renderBooks() {
    const box = $('#booksPane'); if (!box) return; box.textContent = '';
    const E = ED();
    const q = el('input', { class: 'grow', placeholder: 'Search core rules, homebrew and your books, e.g. fireball, grappled' });
    const results = el('div', { class: 'col' });
    const doSearch = async () => {
      const term = q.value.trim().toLowerCase(); results.textContent = ''; if (term.length < 3) return;
      const status = el('div', { class: 'dim', style: 'font-size:.8rem', text: 'Searching…' }); results.append(status); let hits = 0;
      const add = (title, sub, fn) => { if (hits >= 80) return; hits++; results.append(el('div', { class: 'entry', style: 'flex-direction:column;align-items:flex-start', onclick: fn }, el('div', { style: 'color:var(--p);font-weight:700;font-size:.85rem', text: title }), el('div', { class: 'dim', style: 'font-size:.78rem', text: sub }))); };
      for (const d of homebrewDocs()) { const p = brewParsed(d);
        for (const s of p.sections) { const t = N.plain(s.md); const at = t.toLowerCase().indexOf(term); if (at >= 0 || s.title.toLowerCase().includes(term)) add(s.title, d.title + ' · ' + (at >= 0 ? '…' + t.slice(Math.max(0, at - 50), at + 80).replace(/\s+/g, ' ') + '…' : 'section'), () => openBrew(d.id, s.title)); } }
      if (useCore()) { const c = await coreLoad(E); for (const [k, label] of CORE_CATS[E]) for (const it of (c[k] || [])) if (it.name.toLowerCase().includes(term)) add(it.name, 'Core rules · ' + label, () => ruleModal(it.name, N.mdToHtml(N.srdToMarkdown(it.data)), 'Core rules (SRD)')); }
      for (const b of bookList()) { if (b.url) continue; let pages; try { pages = await bookText(b.id, (i, n) => { status.textContent = 'Reading ' + b.name + ' for the first time… page ' + i + '/' + n; }); } catch (e) { continue; }
        pages.forEach((t, i) => { const at = t.toLowerCase().indexOf(term); if (at >= 0) add(b.name + ' · page ' + (i + 1), '…' + t.slice(Math.max(0, at - 60), at + term.length + 90).replace(/\s+/g, ' ') + '…', () => openReader(b.id, i + 1, term)); }); }
      status.textContent = hits ? hits + (hits >= 80 ? '+' : '') + ' result' + (hits === 1 ? '' : 's') : 'Nothing found.';
    };
    q.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(); });
    box.append(el('div', { class: 'row' }, q, el('button', { text: 'Go', onclick: doSearch })), results);
    // rule set
    box.append(el('div', { class: 'section-h', text: 'Rules for this game' }),
      el('div', { class: 'row', style: 'flex-wrap:wrap' }, ...Object.entries(N.EDITIONS).map(([k, l]) => el('button', { class: (E === k ? 'primary' : 'ghost') + ' grow', text: l, disabled: !isGM() && E !== k, title: isGM() ? 'Switch this game to the ' + k + ' rules' : 'The DM picks the rules', onclick: () => { if (isGM() && E !== k) askConfirm('Switch to the ' + k + ' rules?', 'Exhaustion, weapon mastery, quick reference and core rules lookups follow the rule set. Character sheets keep their numbers.', 'Switch', () => { request({ type: 'meta', edition: k }); toast('This game now uses the ' + k + ' rules'); }); } }))),
      el('div', { class: 'row' }, el('button', { class: 'grow', text: '📜 Quick reference (' + E + ')', onclick: () => openQuickRef(E) })));
    // core library
    const have = core[E] || {}; const count = Object.values(have).reduce((a, l) => a + l.length, 0); const when = LS.get('tf-core-' + E, 0);
    const prog = el('div', { class: 'dim', style: 'font-size:.8rem' });
    box.append(el('div', { class: 'section-h', text: 'Core rules · every game (SRD ' + (E === '2024' ? '5.2' : '5.1') + ')' }),
      isGM() ? el('label', { class: 'row', style: 'font-size:.8rem' }, el('input', { type: 'checkbox', checked: useCore(), onchange: e => request({ type: 'meta', settings: { coreBooks: e.target.checked } }) }), 'Use the core rules in this game (switch off for a fully custom setting)') : null,
      count ? el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' }, ...CORE_CATS[E].filter(([k]) => have[k] && have[k].length).map(([k, l]) => el('button', { class: 'small', text: l + ' (' + have[k].length + ')', onclick: () => openCoreList(E, k, l) })))
        : el('p', { class: 'dim', style: 'font-size:.85rem', text: 'Not downloaded on this computer yet. It takes a minute and is kept for every game.' }),
      el('div', { class: 'row' }, el('button', { class: count ? 'ghost grow' : 'primary grow', text: count ? '⟳ Update core rules' + (when ? ' (got ' + ago(when) + ')' : '') : '⬇ Download the core rules (' + E + ')', onclick: async () => {
        try { prog.textContent = 'Starting…'; await coreDownload(E, (label, i, n) => { prog.textContent = 'Downloading ' + label + '… ' + i + ' / ' + n; }); toast('Core rules ready'); renderBooks(); } catch (e) { prog.textContent = ''; toast(e.message, true); } } })), prog);
    // homebrew
    const docs = homebrewDocs();
    box.append(el('div', { class: 'section-h', text: 'Homebrew · this game only' }));
    if (isGM()) box.append(el('div', { class: 'row' }, el('button', { class: 'pink grow', text: '⇩ Import homebrew…', title: 'From a Homebrewery link, a file, or pasted text', onclick: openBrewImport })));
    if (!docs.length) box.append(el('div', { class: 'dim', style: 'font-size:.85rem', text: isGM() ? 'Bring in your own rules, classes, monsters and settings from The Homebrewery.' : 'The DM hasn\'t shared any homebrew yet.' }));
    for (const d of docs) {
      const p = brewParsed(d);
      box.append(el('div', { class: 'entry' }, el('span', { text: '📗' }), el('span', { class: 'nm', text: d.title, onclick: () => openBrew(d.id) }),
        el('span', { class: 'dim', style: 'font-size:.72rem', text: p.sections.length + ' sections' + (p.monsters.length ? ' · ' + p.monsters.length + ' monsters' : '') }),
        isGM() ? el('button', { class: 'small' + (d.vis === 'all' ? ' primary' : ' ghost'), text: d.vis === 'all' ? '👁 shared' : '🔒 DM only', title: 'Show or hide this homebrew from the players', onclick: () => request({ type: 'homebrew.vis', id: d.id, vis: d.vis === 'all' ? 'gm' : 'all' }) }) : null,
        isGM() ? el('button', { class: 'small ghost', text: '⟳', title: 'Download the newest version again', disabled: !d.url, onclick: () => importBrewLink(d.url, d.id) }) : null,
        isGM() ? el('button', { class: 'small ghost danger', text: '✕', onclick: () => askConfirm('Remove "' + d.title + '" from this game?', 'Monsters already added to the game stay.', 'Remove', () => request({ type: 'homebrew.delete', id: d.id })) }) : null));
    }
    // own books
    box.append(el('div', { class: 'section-h', text: 'My books · every game (PDFs on this computer)' }));
    const books = bookList();
    for (const [line, label] of Object.entries(BOOK_LINES)) {
      const inLine = books.filter(b => b.line === line || (line === 'other' && !BOOK_LINES[b.line]));
      box.append(el('div', { class: 'folder' },
        el('div', { class: 'fh' }, el('span', { class: 'grow', text: label }), el('span', { class: 'dim', text: String(inLine.length) }),
          el('button', { class: 'small', text: '+ PDF', title: 'Add your own PDF copy of a book', onclick: ev => { ev.stopPropagation(); addBookFiles(line); } }),
          el('button', { class: 'small ghost', text: '+ Link', title: 'Add a link (opens in your web browser)', onclick: ev => { ev.stopPropagation(); askText('Link to the book (https://…)', '', u => { if (!/^https:\/\//.test(u)) return toast('Links must start with https://', true); askText('Name for this book', '', n => { const l = bookList(); l.push({ id: N.uid(), name: n || u, line, url: u, added: Date.now() }); saveBookList(l); renderBooks(); }); }); } })),
        el('div', { class: 'fb' }, ...(inLine.length ? inLine.map(b => el('div', { class: 'entry', onclick: () => b.url ? window.open(b.url, '_blank', 'noopener') : openReader(b.id, 1) },
          el('span', { text: b.url ? '🔗' : '📕' }), el('span', { class: 'nm', text: b.name }), b.size ? el('span', { class: 'dim', style: 'font-size:.72rem', text: Math.round(b.size / 1048576) + ' MB' }) : null,
          el('button', { class: 'small ghost', text: '✎', onclick: ev => { ev.stopPropagation(); askText('Rename book', b.name, n => { const l = bookList(); const x = l.find(y => y.id === b.id); if (x) x.name = n; saveBookList(l); renderBooks(); }); } }),
          el('button', { class: 'small ghost danger', text: '✕', onclick: ev => { ev.stopPropagation(); askConfirm('Remove "' + b.name + '"?', 'It is removed from this computer only.', 'Remove', () => { saveBookList(bookList().filter(x => x.id !== b.id)); DB.del(b.id, 'books').catch(() => { }); DB.del(b.id, 'booktext').catch(() => { }); openPdfs.delete(b.id); renderBooks(); }); } })))
          : [el('div', { class: 'dim', style: 'font-size:.8rem', text: 'No books yet.' })]))));
    }
    box.append(el('p', { class: 'dim', style: 'font-size:.75rem', text: 'Core rules: System Reference Document 5.1 / 5.2 by Wizards of the Coast, CC-BY-4.0, via dnd5eapi.co. Your PDFs stay on this computer and each player adds their own. The quick reference is a short summary in our own words: your books and your DM have the final say.' }));
  }
  function openCoreList(ed, cat, label) {
    const m = modal('Core rules · ' + label + ' (' + ed + ')', true);
    const q = el('input', { class: 'grow', placeholder: 'Filter' }); const list = el('div', { class: 'pickgrid list' });
    const items = (core[ed] && core[ed][cat]) || [];
    const draw = () => { list.textContent = ''; const t = q.value.trim().toLowerCase(); let n = 0; for (const it of items) { if (t && !it.name.toLowerCase().includes(t)) continue; if (n++ > 400) break;
      const sub = cat === 'spells' ? (it.data.level ? 'Level ' + it.data.level : 'Cantrip') : cat === 'monsters' ? 'CR ' + it.data.challenge_rating : cat === 'magic-items' && it.data.rarity ? it.data.rarity.name || '' : '';
      list.append(el('button', { class: 'pick', onclick: () => cat === 'monsters' ? previewMonster(N.fromSRDMonster(it.data)) : ruleModal(it.name, N.mdToHtml(N.srdToMarkdown(it.data)), 'Core rules (SRD)') }, el('b', { text: it.name }), sub ? el('small', { class: 'dim', text: ' ' + sub }) : null)); } };
    q.oninput = draw; draw(); m.append(el('div', { class: 'row', style: 'margin-bottom:8px' }, q), list);
  }

  // ---- homebrew import & reader ----
  function openBrewImport() {
    const m = modal('Import homebrew');
    const link = el('input', { class: 'grow', placeholder: 'https://homebrewery.naturalcrit.com/share/…' });
    const ta = el('textarea', { style: 'width:100%;min-height:140px', placeholder: 'Or paste the homebrew text here (from the Homebrewery editor: select all, copy, paste)' });
    const title = el('input', { class: 'grow', placeholder: 'Title (for pasted text or files)' });
    m.append(el('div', { class: 'section-h', text: 'From a Homebrewery link' }), el('div', { class: 'row' }, link, el('button', { class: 'primary', text: 'Import', onclick: () => { if (!N.brewId(link.value)) return toast("That doesn't look like a Homebrewery link", true); closeModal(); importBrewLink(link.value); } })),
      el('div', { class: 'section-h', text: 'Or paste / load a file' }), title, ta,
      el('div', { class: 'row', style: 'margin-top:8px' }, el('button', { text: 'Load .md / .txt file…', onclick: () => { const i = el('input', { type: 'file', accept: '.md,.txt,.markdown,text/*' }); i.onchange = async () => { const f = i.files[0]; if (!f) return; ta.value = await f.text(); if (!title.value) title.value = f.name.replace(/\.[^.]+$/, ''); }; i.click(); } }),
        el('div', { class: 'grow' }), el('button', { class: 'primary', text: 'Add to this game', onclick: () => { if (!ta.value.trim()) return toast('Paste some text first', true); addBrew({ title: title.value.trim() || guessTitle(ta.value), text: ta.value }); closeModal(); } })),
      el('p', { class: 'dim', style: 'font-size:.8rem', text: 'Homebrew belongs to this game only: other games keep their own. It starts hidden from players; click 🔒 in the Books tab to share it. Monster stat blocks become ready-to-use monsters in the Monster library.' }));
  }
  function guessTitle(text) { const t = N.parseBrew(text).sections.find(s => s.level <= 2 && s.title !== 'Start'); return t ? t.title : 'Homebrew'; }
  async function importBrewLink(url, replaceId) {
    const id = N.brewId(url); if (!id) return toast("That doesn't look like a Homebrewery link", true);
    toast('Downloading homebrew…');
    let text;
    try { text = await getText('https://homebrewery.naturalcrit.com/download/' + id); }
    catch (e) {
      const m = modal("Couldn't download it here");
      m.append(el('p', { text: 'Web browsers block downloading straight from the Homebrewery. The Table Forge app can, or you can copy it yourself:' }),
        el('ol', { class: 'steps' }, el('li', null, 'Open ', el('a', { href: 'https://homebrewery.naturalcrit.com/source/' + id, target: '_blank', rel: 'noopener', text: 'the homebrew\'s source page' }), '.'), el('li', { text: 'Select all the text (Ctrl+A) and copy it (Ctrl+C).' }), el('li', { text: 'Click Import homebrew again and paste it in the box.' })));
      return;
    }
    const meta = text.match(/^```metadata[\s\S]*?```/); if (meta) text = text.slice(meta[0].length);
    addBrew({ id: replaceId || ('hb' + id).slice(0, 24), title: (replaceId && S.homebrew[replaceId] && S.homebrew[replaceId].title) || guessTitle(text), text, url: 'https://homebrewery.naturalcrit.com/share/' + id });
  }
  function addBrew(doc) {
    if (doc.text.length > 4000000) { toast('That homebrew is very big: only the first 4 MB of text was kept', true); doc.text = doc.text.slice(0, 4000000); }
    request({ type: 'homebrew.add', doc }); const p = N.parseBrew(doc.text);
    toast('Added "' + doc.title + '": ' + p.sections.length + ' sections' + (p.monsters.length ? ', ' + p.monsters.length + ' monsters' : '') + (p.spells.length ? ', ' + p.spells.length + ' spells' : ''));
    setTimeout(renderBooks, 200);
  }
  function openBrew(id, section) {
    const d = S.homebrew[id]; if (!d) return; const p = brewParsed(d);
    const m = modal(d.title, true); m.style.width = 'min(1400px,100%)';
    const view = el('div', { class: 'brew', style: 'flex:1;min-width:0;max-height:76vh;overflow:auto' });
    let curSec = null;
    const show = s => { curSec = s; view.innerHTML = N.mdToHtml(s.md); view.scrollTop = 0; $$('.toc .on', m).forEach(x => x.classList.remove('on')); const b = toc.querySelector('[data-t="' + CSS.escape(s.title) + '"]'); if (b) b.classList.add('on'); };
    const q = el('input', { class: 'grow', placeholder: 'Search this homebrew' });
    const toc = el('div', { class: 'toc' });
    const drawToc = () => { toc.textContent = ''; const t = q.value.trim().toLowerCase();
      for (const s of p.sections) { if (t && !(s.title + ' ' + s.md).toLowerCase().includes(t)) continue; toc.append(el('div', { class: 'entry', 'data-t': s.title, style: 'padding:3px 6px;border:0;margin-left:' + ((s.level - 1) * 12) + 'px', text: s.title, onclick: () => show(s) })); }
      if (p.monsters.length) { toc.append(el('div', { class: 'section-h', text: 'Monsters (' + p.monsters.length + ')' })); for (const mo of p.monsters) toc.append(el('div', { class: 'entry', style: 'padding:3px 6px;border:0', text: '🐉 ' + mo.name, onclick: () => previewMonster(mo) })); } };
    q.oninput = drawToc; drawToc();
    m.append(el('div', { class: 'row', style: 'margin-bottom:8px' }, q, d.url ? el('a', { href: d.url, target: '_blank', rel: 'noopener', class: 'small', text: 'Open on the Homebrewery' }) : null,
      canAnnounce() ? el('button', { class: 'small pink', text: '📣 Announce this page', onclick: () => { if (curSec) openAnnounce({ title: curSec.title, text: N.plain(curSec.md).replace(/\n{3,}/g, '\n\n').trim().slice(0, 8000), imgs: imgsIn(curSec.md), from: d.title, forward: true }); } }) : null,
      isGM() ? el('button', { class: 'small ghost', text: 'Download text', onclick: () => { const b = new Blob([d.text], { type: 'text/markdown' }); const a = el('a', { href: URL.createObjectURL(b), download: d.title.replace(/[^\w-]+/g, '_') + '.md' }); document.body.appendChild(a); a.click(); a.remove(); } }) : null),
      el('div', { class: 'row', style: 'align-items:flex-start;gap:12px' }, el('div', { style: 'width:280px;flex:none;max-height:76vh;overflow:auto;border-right:1px solid var(--line);padding-right:8px;font-size:.85rem' }, toc), view));
    show(p.sections.find(s => s.title === section) || p.sections[0] || { title: '', md: '' });
  }
  async function openReader(id, page, highlight) {
    const meta = bookList().find(b => b.id === id); if (!meta) return;
    const m = modal(meta.name, true); m.style.width = 'min(1400px,100%)';
    const toc = el('div', { style: 'width:280px;flex:none;max-height:78vh;overflow:auto;border-right:1px solid var(--line);padding-right:8px;font-size:.85rem' }, el('div', { class: 'dim', text: 'Loading…' }));
    const canvas = el('canvas', { style: 'max-width:100%;border:1px solid var(--line);background:#fff' });
    const pnum = el('input', { type: 'number', min: 1, style: 'width:70px' }); const total = el('span', { class: 'dim' });
    let pdf, cur = page || 1, zoom = LS.get('tf-reader-zoom', 1.4), rendering = null;
    const view = el('div', { style: 'flex:1;min-width:0;max-height:78vh;overflow:auto;text-align:center' }, canvas);
    const go = async n => {
      if (!pdf) return; cur = Math.max(1, Math.min(pdf.numPages, n)); pnum.value = cur;
      const pg = await pdf.getPage(cur); const vp = pg.getViewport({ scale: zoom * (window.devicePixelRatio || 1) });
      canvas.width = vp.width; canvas.height = vp.height; canvas.style.width = (vp.width / (window.devicePixelRatio || 1)) + 'px';
      if (rendering) { try { rendering.cancel(); } catch (e) { } }
      rendering = pg.render({ canvasContext: canvas.getContext('2d'), viewport: vp }); try { await rendering.promise; } catch (e) { } view.scrollTop = 0;
    };
    const findIn = el('input', { class: 'grow', placeholder: 'Search this book', value: highlight || '' });
    const findRes = el('div', { class: 'col', style: 'gap:2px;margin:6px 0' });
    const doFind = async () => {
      const term = findIn.value.trim().toLowerCase(); findRes.textContent = ''; if (term.length < 3) return;
      findRes.append(el('div', { class: 'dim', text: 'Searching…' }));
      const pages = await bookText(id, (i, n) => { findRes.firstChild.textContent = 'Reading page ' + i + '/' + n + '…'; }); findRes.textContent = '';
      let n = 0; pages.forEach((t, i) => { if (n < 80 && t.toLowerCase().includes(term)) { n++; findRes.append(el('button', { class: 'small ghost', style: 'text-align:left;text-transform:none', text: 'p.' + (i + 1) + ' ' + t.slice(Math.max(0, t.toLowerCase().indexOf(term) - 20), t.toLowerCase().indexOf(term) + 40).replace(/\s+/g, ' '), onclick: () => go(i + 1) })); } });
      if (!n) findRes.append(el('div', { class: 'dim', text: 'Not found' }));
    };
    findIn.addEventListener('keydown', e => { if (e.key === 'Enter') doFind(); });
    m.append(el('div', { class: 'row', style: 'flex-wrap:wrap;margin-bottom:8px' },
      el('button', { text: '◀', onclick: () => go(cur - 1) }), el('span', { text: 'Page' }), pnum, el('span', null, '/ ', total), el('button', { text: '▶', onclick: () => go(cur + 1) }),
      el('button', { class: 'small', text: '−', onclick: () => { zoom = Math.max(0.5, zoom - 0.2); LS.set('tf-reader-zoom', zoom); go(cur); } }), el('button', { class: 'small', text: '+', onclick: () => { zoom = Math.min(4, zoom + 0.2); LS.set('tf-reader-zoom', zoom); go(cur); } }),
      el('div', { class: 'grow' }), findIn, el('button', { text: 'Find', onclick: doFind })),
      el('div', { class: 'row', style: 'align-items:flex-start;gap:12px' }, el('div', { class: 'col', style: 'width:280px;flex:none;gap:0' }, findRes, toc), view));
    pnum.onchange = () => go(Number(pnum.value));
    try { pdf = await getPdf(id); } catch (e) { toc.textContent = e.message || 'Could not open this PDF'; return; }
    total.textContent = String(pdf.numPages);
    go(cur); if (highlight) doFind();
    toc.textContent = '';
    const outline = await pdf.getOutline().catch(() => null);
    if (!outline || !outline.length) { toc.append(el('div', { class: 'dim', text: 'This PDF has no chapter list. Use search instead.' })); return; }
    const pageOf = async dest => { try { const d = typeof dest === 'string' ? await pdf.getDestination(dest) : dest; return d ? (await pdf.getPageIndex(d[0])) + 1 : null; } catch (e) { return null; } };
    const draw = (items, depth, into) => { for (const it of items) {
      const b = el('div', { class: 'entry', style: 'padding:3px 6px;margin-left:' + (depth * 12) + 'px;border:0', text: it.title, onclick: async () => { const pg = await pageOf(it.dest); if (pg) go(pg); } });
      into.append(b); if (it.items && it.items.length && depth < 3) draw(it.items, depth + 1, into); } };
    toc.append(el('div', { class: 'section-h', text: 'Chapters' })); draw(outline, 0, toc);
  }
  // short rules summaries, written for this app in our own words (not copied from any book)
  const QUICK_REF = {
    '2014': [
      ['The core roll', ['Roll a d20, add the modifier, compare with a target number (DC or AC). Meet it or beat it and you succeed.', 'Advantage: roll two d20s and keep the higher. Disadvantage: keep the lower. They cancel out, however many sources of each.', 'Typical DCs: very easy 5 · easy 10 · medium 15 · hard 20 · very hard 25 · nearly impossible 30.']],
      ['Proficiency', ['Proficiency bonus: +2 at levels 1–4, +3 at 5–8, +4 at 9–12, +5 at 13–16, +6 at 17–20.', 'Add it to attacks with proficient weapons, spell attacks, proficient skills and saves, and spell save DCs. Expertise doubles it.']],
      ['Combat turn', ['Initiative: d20 + Dexterity modifier. Highest goes first.', 'On your turn: move up to your speed, take one action, and maybe a bonus action. One reaction per round, on anyone\'s turn.', 'Actions: Attack, Cast a Spell, Dash, Disengage, Dodge, Help, Hide, Ready, Search, Use an Object.']],
      ['Attacks', ['Attack roll: d20 + ability modifier + proficiency (if proficient). Hit if the total is at least the target\'s AC.', 'Melee uses Strength (Finesse weapons may use Dexterity). Ranged uses Dexterity.', 'Natural 20: always hits and is a critical (roll the damage dice twice). Natural 1: always misses.', 'Beyond normal range (up to long range): disadvantage. Ranged attack with an enemy next to you: disadvantage.']],
      ['Cover', ['Half cover: +2 AC and Dexterity saves. Three-quarters cover: +5. Total cover: can\'t be targeted directly.']],
      ['Damage & healing', ['Damage comes off hit points; temporary hit points go first and don\'t stack.', 'Resistance halves damage of that type, vulnerability doubles it, immunity ignores it.', 'At 0 HP you fall unconscious. If the leftover damage equals your maximum HP, you die outright.']],
      ['Death saves', ['At 0 HP, roll a d20 at the start of each turn: 10+ is a success, under 10 a failure. Three successes: stable. Three failures: dead.', 'Natural 1 counts as two failures; natural 20 brings you back with 1 HP. Taking damage at 0 HP is a failure (a critical, two).']],
      ['Concentration', ['Only one concentration spell at a time. When you take damage, make a Constitution save, DC 10 or half the damage (whichever is higher), or the spell ends.']],
      ['Resting', ['Short rest (1 hour): spend Hit Dice to heal (roll + Constitution each).', 'Long rest (8 hours): regain all HP, spell slots and half your total Hit Dice (minimum 1). Reduces exhaustion by one level.']],
      ['Exhaustion (6 levels)', ['1 disadvantage on ability checks · 2 speed halved · 3 disadvantage on attacks and saves · 4 HP maximum halved · 5 speed 0 · 6 death.']],
      ['Conditions (short)', ['Blinded: can\'t see, attacks against have advantage, its attacks have disadvantage. Charmed: can\'t attack the charmer. Frightened: disadvantage while it can see the source, can\'t move closer.',
        'Grappled: speed 0. Incapacitated: no actions or reactions. Invisible: attacks against have disadvantage, its attacks have advantage. Paralyzed / Stunned / Unconscious: incapacitated, fail Str and Dex saves, attacks against have advantage (hits within 5 ft are critical when paralyzed or unconscious).',
        'Poisoned: disadvantage on attacks and checks. Prone: crawl or spend half your speed to stand; melee attacks against have advantage, ranged disadvantage. Restrained: speed 0, attacks against have advantage, its attacks and Dex saves have disadvantage. Petrified: turned to stone, resistance to all damage.']],
      ['Movement', ['Each square is 5 feet. Difficult terrain costs double. Standing up from prone costs half your speed.', 'Leaving an enemy\'s reach provokes an opportunity attack unless you Disengage.']]
    ],
    '2024': [
      ['The core roll (D20 Test)', ['Ability checks, saving throws and attack rolls are all "D20 Tests": d20 + modifiers against a DC or AC.', 'Advantage keeps the higher of two d20s, disadvantage the lower; one of each cancels out.', 'Heroic Inspiration lets you reroll any one die (and you must use the new roll).']],
      ['Proficiency', ['Same table as before: +2 at levels 1–4 up to +6 at 17–20. Expertise doubles it for that skill.']],
      ['Combat turn', ['Initiative: d20 + Dexterity modifier. Surprise now means disadvantage on initiative instead of losing a turn.', 'Move up to your speed, take one action and possibly one bonus action. One reaction per round.', 'Actions: Attack, Dash, Disengage, Dodge, Help, Hide, Influence, Magic, Ready, Search, Study, Utilize.']],
      ['Attacks', ['d20 + ability modifier + proficiency against AC. Natural 20 hits and is a critical (double the damage dice); natural 1 misses.', 'Weapon mastery: classes that have it use their weapon\'s mastery property (Cleave, Graze, Nick, Push, Sap, Slow, Topple, Vex).', 'Unarmed strikes can deal damage, grapple or shove.']],
      ['Weapon mastery (short)', ['Cleave: hit a second creature next to the first. Graze: on a miss, deal your ability modifier in damage. Nick: the extra light-weapon attack is part of the Attack action.',
        'Push: push a Large or smaller target 10 ft. Sap: the target has disadvantage on its next attack. Slow: −10 ft speed until your next turn. Topple: the target makes a Con save or falls prone. Vex: advantage on your next attack against it.']],
      ['Damage & healing', ['Temporary HP go first. Resistance halves, vulnerability doubles, immunity ignores.', 'At 0 HP you are unconscious and make death saves; leftover damage equal to your HP maximum kills outright.']],
      ['Death saves', ['d20 each turn at 0 HP: 10+ success, under 10 failure; three of either decides. Natural 20 regains 1 HP; natural 1 is two failures.']],
      ['Concentration', ['Constitution save when damaged: DC 10 or half the damage, whichever is higher, up to DC 30.']],
      ['Resting', ['Short rest (1 hour): spend Hit Dice to heal. Long rest (8 hours): all HP and spell slots back, all spent Hit Dice back, and exhaustion drops by one.']],
      ['Exhaustion (up to 6)', ['Each level: −2 to every D20 Test and −5 feet of speed. At level 6 you die. A long rest removes one level.']],
      ['Conditions (short)', ['Mostly as before. Grappled: speed 0 and disadvantage on attacks against anyone but the grappler; escape with an Athletics or Acrobatics check against the grapple DC.',
        'Invisible: you also have advantage on initiative and can\'t be seen by normal sight. Exhaustion is the stacking −2 version above.']],
      ['Movement', ['Squares are 5 feet. Difficult terrain costs an extra foot per foot. Standing from prone costs half your speed.']]
    ]
  };
  function rulesFor(line) { return (S && S.houseRules && S.houseRules[line]) || QUICK_REF[line] || QUICK_REF['2024']; }
  function openQuickRef(line, editing) {
    const custom = !!(S && S.houseRules && S.houseRules[line]);
    const m = modal(N.EDITIONS[line] + ': quick reference' + (custom ? ' (house rules)' : ''), true);
    if (editing && isGM()) return editQuickRef(m, line);
    const q = el('input', { class: 'grow', placeholder: 'Filter, e.g. prone, concentration, cover' });
    const body = el('div', { class: 'col', style: 'gap:12px' });
    const draw = () => { body.textContent = ''; const t = q.value.trim().toLowerCase();
      for (const [title, lines] of rulesFor(line)) { const ls = t ? lines.filter(x => (title + ' ' + x).toLowerCase().includes(t)) : lines; if (!ls.length) continue;
        body.append(el('div', { class: 'box', style: 'border:1px solid var(--line);padding:10px' }, el('div', { class: 'section-h', style: 'margin:0 0 6px', text: title }), ...ls.map(x => el('div', { style: 'margin:3px 0;line-height:1.45;white-space:pre-wrap', text: x })))); }
      if (!body.children.length) body.append(el('div', { class: 'dim', text: 'Nothing matches.' })); };
    q.oninput = draw; draw();
    m.append(el('div', { class: 'row', style: 'margin-bottom:10px' }, q,
        isGM() ? el('button', { class: 'small pink', text: '✏ Edit rules', title: 'Change these rules for your game (players see your version)', onclick: () => openQuickRef(line, true) }) : null,
        el('button', { class: 'small', text: line === '2014' ? 'Show 2024' : 'Show 2014', onclick: () => openQuickRef(line === '2014' ? '2024' : '2014') })), body,
      el('p', { class: 'dim', style: 'font-size:.78rem;margin-top:12px', text: custom ? "These are your DM's house rules for this game." : 'A short summary written for Table Forge. For the full rules, open your rulebook or the core rules in the Books tab. Your DM\'s ruling always wins.' }));
  }
  function editQuickRef(m, line) {
    const work = rulesFor(line).map(([t, ls]) => [t, ls.slice()]);
    const body = el('div', { class: 'col', style: 'gap:10px' });
    const draw = () => {
      body.textContent = '';
      work.forEach((sec, i) => {
        const title = el('input', { class: 'grow', value: sec[0], placeholder: 'Section title', oninput: e => { sec[0] = e.target.value; } });
        const ta = el('textarea', { style: 'width:100%;min-height:' + Math.min(260, 40 + sec[1].length * 38) + 'px;line-height:1.45', value: sec[1].join('\n'), placeholder: 'One rule per line', oninput: e => { sec[1] = e.target.value.split('\n'); } });
        body.append(el('div', { style: 'border:1px solid var(--line);padding:8px' },
          el('div', { class: 'row', style: 'margin-bottom:6px' }, title,
            el('button', { class: 'small ghost', text: '↑', disabled: i === 0, onclick: () => { work.splice(i - 1, 0, work.splice(i, 1)[0]); draw(); } }),
            el('button', { class: 'small ghost', text: '↓', disabled: i === work.length - 1, onclick: () => { work.splice(i + 1, 0, work.splice(i, 1)[0]); draw(); } }),
            el('button', { class: 'small danger', text: '✕', onclick: () => askConfirm('Delete this section?', '"' + (sec[0] || 'untitled') + '" and its rules will be removed when you save.', 'Delete', () => { work.splice(i, 1); draw(); }) })),
          ta));
      });
    };
    const save = () => { request({ type: 'rules.set', line, sections: work.map(([t, ls]) => [t.trim(), ls.map(x => x.trim()).filter(Boolean)]).filter(x => x[1].length) }); toast('House rules saved. Players see your version.'); setTimeout(() => openQuickRef(line), 150); };
    m.append(el('p', { class: 'dim', text: 'Change, add or remove anything. Each line in a box is one rule. Players see your version in this game.' }), body,
      el('div', { class: 'row', style: 'margin-top:12px;flex-wrap:wrap' },
        el('button', { text: '+ Add section', onclick: () => { work.push(['New rules', ['']]); draw(); } }),
        el('button', { class: 'ghost', text: '↺ Reset to original', onclick: () => askConfirm('Go back to the original rules?', 'Your house rules for this game will be replaced with the original quick reference.', 'Reset', () => { request({ type: 'rules.set', line, sections: null }); setTimeout(() => openQuickRef(line), 150); }) }),
        el('div', { class: 'grow' }),
        el('button', { class: 'ghost', text: 'Cancel', onclick: () => openQuickRef(line) }),
        el('button', { class: 'primary', text: '✓ Save house rules', onclick: save })));
    draw();
  }

  // ================= TOKEN SIZE & AMMO TRACKER =================
  const SIZE_PRESETS = [[0.5, '½'], [1, '1'], [2, '2'], [3, '3'], [4, '4']];
  function setTokenSize(t, size) { const m = activeMap(); if (!m) return; size = Math.max(0.25, Math.min(10, Math.round(size * 4) / 4)); t.size = size; draw(); request({ type: 'token.update', mapId: m.id, id: t.id, patch: { size } }); }
  // ================= DRAWING, SPELL AREAS, EFFECTS, AURAS, HEIGHT =================
  const drawOpts = Object.assign({ kind: 'pen', color: '#ff3344', w: 4, gmOnly: false, erase: false, size: 28 }, LS.get('tf-draw-opts', {}));
  const aoeOpts = Object.assign({ shape: 'circle', size: 20, width: 5, color: '#ff7a1a', label: '' }, LS.get('tf-aoe-opts', {}));
  let drawDraft = null, aoeDraft = null, aoeSel = null, aoeMove = null;
  const pxPerFt = m => m.grid.size / N.sqFt(m);
  const DRAW_COLORS = ['#ff3344', '#ff9f1c', '#ffd166', '#5fd068', '#2f80ed', '#9b4dff', '#ffffff', '#111111'];
  const AOE_PRESETS = [['Fireball', 'circle', 20], ['Burning Hands', 'cone', 15], ['Lightning Bolt', 'line', 100], ['Thunderwave', 'cube', 15], ['Cone of Cold', 'cone', 60], ['Spirit Guardians', 'circle', 15], ['Fog Cloud', 'circle', 20], ['Breath (cone)', 'cone', 30]];
  // ---- drawing on the map ----
  function drawShape(c, d, v, draft) {
    c.save(); c.strokeStyle = d.color; c.fillStyle = d.color; c.lineWidth = d.w; c.lineCap = 'round'; c.lineJoin = 'round'; if (d.gmOnly) c.setLineDash([d.w * 3, d.w * 2]);
    if (d.gmOnly && !draft) c.globalAlpha = 0.75;
    const [a, b] = [d.pts[0], d.pts[d.pts.length - 1]];
    if (d.kind === 'pen') { c.beginPath(); d.pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); if (d.pts.length === 1) c.lineTo(a[0] + 0.1, a[1]); c.stroke(); }
    else if (d.kind === 'line' || d.kind === 'arrow') { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
      if (d.kind === 'arrow') { const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), L = Math.max(12, d.w * 4); c.setLineDash([]); c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(b[0] - Math.cos(ang - 0.45) * L, b[1] - Math.sin(ang - 0.45) * L); c.lineTo(b[0] - Math.cos(ang + 0.45) * L, b[1] - Math.sin(ang + 0.45) * L); c.closePath(); c.fill(); } }
    else if (d.kind === 'rect') { c.beginPath(); c.rect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); if (d.fill) { c.globalAlpha *= 0.3; c.fill(); c.globalAlpha /= 0.3; } c.stroke(); }
    else if (d.kind === 'circle') { c.beginPath(); c.arc(a[0], a[1], Math.hypot(b[0] - a[0], b[1] - a[1]), 0, Math.PI * 2); if (d.fill) { c.globalAlpha *= 0.3; c.fill(); c.globalAlpha /= 0.3; } c.stroke(); }
    else if (d.kind === 'text') { c.setLineDash([]); c.font = '700 ' + d.size + 'px ' + mapFont(); c.textBaseline = 'top'; c.lineWidth = Math.max(2, d.size / 7); c.strokeStyle = '#000c'; c.strokeText(d.text, a[0], a[1]); c.fillText(d.text, a[0], a[1]); }
    c.restore();
  }
  function drawDrawings(m, v) { for (const d of (m.drawings || [])) if (!d.gmOnly || isGM()) drawShape(ctx, d, v); if (drawDraft && drawDraft.mapId === m.id) drawShape(ctx, drawDraft, v, true); }
  const nearSeg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy; const t = L ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L)) : 0; return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
  function hitDrawing(m, w, tol) {
    const p = [w.x, w.y]; const mine = (m.drawings || []).filter(d => (isGM() || d.ownerId === me.id) && (!d.gmOnly || isGM()));
    for (let i = mine.length - 1; i >= 0; i--) { const d = mine[i], a = d.pts[0], b = d.pts[d.pts.length - 1]; const tl = tol + d.w;
      if (d.kind === 'pen' && d.pts.some((q, j) => j && nearSeg(p, d.pts[j - 1], q) < tl)) return d;
      if ((d.kind === 'line' || d.kind === 'arrow') && nearSeg(p, a, b) < tl) return d;
      if (d.kind === 'rect') { const x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]), y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1]); if ([[x0, y0, x1, y0], [x1, y0, x1, y1], [x1, y1, x0, y1], [x0, y1, x0, y0]].some(s => nearSeg(p, [s[0], s[1]], [s[2], s[3]]) < tl) || (d.fill && p[0] > x0 && p[0] < x1 && p[1] > y0 && p[1] < y1)) return d; }
      if (d.kind === 'circle') { const R = Math.hypot(b[0] - a[0], b[1] - a[1]), dd = Math.hypot(p[0] - a[0], p[1] - a[1]); if (Math.abs(dd - R) < tl || (d.fill && dd < R)) return d; }
      if (d.kind === 'text') { ctx.font = '700 ' + d.size + 'px ' + mapFont(); const tw = ctx.measureText(d.text).width; if (p[0] > a[0] - tol && p[0] < a[0] + tw + tol && p[1] > a[1] - tol && p[1] < a[1] + d.size + tol) return d; }
    }
    return null;
  }
  // ---- spell areas ----
  function tmplPath(c, t, m) {
    const R = t.size * pxPerFt(m); c.beginPath();
    if (t.shape === 'circle') c.arc(t.x, t.y, R, 0, Math.PI * 2);
    else if (t.shape === 'cube') c.rect(t.x, t.y, R, R);
    else { const ux = Math.cos(t.angle), uy = Math.sin(t.angle), nx = -uy, ny = ux;
      if (t.shape === 'cone') { c.moveTo(t.x, t.y); c.lineTo(t.x + ux * R + nx * R / 2, t.y + uy * R + ny * R / 2); c.lineTo(t.x + ux * R - nx * R / 2, t.y + uy * R - ny * R / 2); c.closePath(); }
      else { const hw = t.width * pxPerFt(m) / 2; c.moveTo(t.x + nx * hw, t.y + ny * hw); c.lineTo(t.x + ux * R + nx * hw, t.y + uy * R + ny * hw); c.lineTo(t.x + ux * R - nx * hw, t.y + uy * R - ny * hw); c.lineTo(t.x - nx * hw, t.y - ny * hw); c.closePath(); } }
  }
  function drawTemplates(m, v) {
    const all = Object.values(m.tmpls || {}).concat(aoeDraft && aoeDraft.mapId === m.id ? [aoeDraft] : []);
    for (const t of all) {
      const sel = aoeSel === t.id || t === aoeDraft;
      ctx.save(); tmplPath(ctx, t, m); ctx.globalAlpha = sel ? 0.32 : 0.2; ctx.fillStyle = t.color; ctx.fill(); ctx.globalAlpha = 0.95; ctx.strokeStyle = t.color; ctx.lineWidth = (sel ? 3 : 2) / v.z; if (t === aoeDraft) ctx.setLineDash([8 / v.z, 5 / v.z]); ctx.stroke(); ctx.setLineDash([]);
      // tokens inside get a ring in the area's colour
      for (const id of N.templateHits(m, t)) { const tk = m.tokens[id]; if (!tk || (tk.hidden && !isGM())) continue; const p = tokenPx(tk, m); ctx.beginPath(); ctx.arc(tk.x + p / 2, tk.y + p / 2, p / 2 + 4 / v.z, 0, Math.PI * 2); ctx.lineWidth = 3 / v.z; ctx.strokeStyle = t.color; ctx.stroke(); }
      const label = (t.label ? t.label + ' · ' : '') + t.size + ' ft' + (t.shape === 'line' ? ' × ' + t.width : '') + ' ' + ({ circle: 'radius', cone: 'cone', line: 'line', cube: 'cube' })[t.shape];
      ctx.font = 'bold ' + (13 / v.z) + 'px ' + mapFont(); const tw = ctx.measureText(label).width; const lx = t.x + (t.shape === 'cube' ? 4 / v.z : -tw / 2), ly = t.y - (t.shape === 'cube' ? 6 : 14) / v.z;
      ctx.fillStyle = '#000b'; ctx.fillRect(lx - 4 / v.z, ly - 13 / v.z, tw + 8 / v.z, 17 / v.z); ctx.fillStyle = '#fff'; ctx.fillText(label, lx, ly); ctx.restore();
    }
  }
  function hitTemplate(m, w) { const list = Object.values(m.tmpls || {}).reverse(); for (const t of list) if (N.pointInTemplate(m, t, w.x, w.y)) return t; return null; }
  const snapPt = (m, w, half) => { const g = m.grid.size, s = half ? g / 2 : g; return { x: Math.round((w.x - m.grid.ox) / s) * s + m.grid.ox, y: Math.round((w.y - m.grid.oy) / s) * s + m.grid.oy }; };
  // ---- auras and token extras (effects, height) ----
  function drawAuras(m, v) {
    for (const t of visibleTokens(m)) { if (!t.aura) continue; const p = tokenPx(t, m), cx = t.x + p / 2, cy = t.y + p / 2, R = t.aura.r * pxPerFt(m) + p / 2;
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); const g = ctx.createRadialGradient(cx, cy, p / 2, cx, cy, R); g.addColorStop(0, t.aura.color + '44'); g.addColorStop(1, t.aura.color + '14'); ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = t.aura.color + 'aa'; ctx.lineWidth = 2 / v.z; ctx.setLineDash([6 / v.z, 4 / v.z]); ctx.stroke(); ctx.restore(); }
  }
  function drawTokenExtras(t, cx, cy, r, p, v, y) {
    if (t.effects && t.effects.length) { // effect pills under the name area, left side
      const bs = Math.max(12 / v.z, p * 0.22); ctx.save(); ctx.font = 'bold ' + (bs * 0.62) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      t.effects.slice(0, 6).forEach((e, i) => { const ang = Math.PI * 0.75 + i * 0.55, bx = cx + Math.cos(ang) * (r + bs * 0.1), by = cy + Math.sin(ang) * (r + bs * 0.1);
        ctx.fillStyle = '#1b1035e6'; ctx.beginPath(); ctx.arc(bx, by, bs / 2, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = e.conc ? '#c39bff' : '#ffd166'; ctx.lineWidth = 1.5 / v.z; ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.fillText(e.rounds ? String(e.left) : (e.icon || '✨'), bx, by + 0.5 / v.z); });
      ctx.restore();
    }
    if (t.elev) { const s = Math.max(11 / v.z, p * 0.2); const txt = (t.elev > 0 ? '↑' : '↓') + Math.abs(t.elev); ctx.save(); ctx.font = 'bold ' + s + 'px sans-serif'; const tw = ctx.measureText(txt).width;
      ctx.fillStyle = '#0b3d63e6'; ctx.fillRect(cx - p / 2, y - s * 0.2, tw + s * 0.5, s * 1.2); ctx.fillStyle = '#9fe3ff'; ctx.textBaseline = 'top'; ctx.fillText(txt, cx - p / 2 + s * 0.25, y); ctx.restore(); }
  }
  function drawExtraDraft() { }
  // ---- mouse/touch for the two tools ----
  function extraPointer(kind, e, w) {
    if (tool !== 'draw' && tool !== 'aoe') return false; const m = activeMap(); if (!m) return false;
    if (e.button === 1 || e.button === 2) return false;
    if (tool === 'draw') {
      if (drawOpts.erase) { if (kind === 'down' || (kind === 'move' && e.buttons)) { const d = hitDrawing(m, w, 8 / view().z); if (d) request({ type: 'draw.delete', mapId: m.id, ids: [d.id] }); } return kind !== 'dbl'; }
      if (kind === 'down') {
        if (drawOpts.kind === 'text') { const t = prompt('Text to put on the map'); if (t && t.trim()) request({ type: 'draw.add', mapId: m.id, d: { kind: 'text', text: t.trim(), pts: [[w.x, w.y]], color: drawOpts.color, size: drawOpts.size, gmOnly: isGM() && drawOpts.gmOnly } }); return true; }
        drawDraft = { mapId: m.id, kind: drawOpts.kind, pts: [[w.x, w.y]], color: drawOpts.color, w: drawOpts.w / view().z * (drawOpts.kind === 'pen' ? 1 : 1), fill: !!drawOpts.fill, gmOnly: isGM() && drawOpts.gmOnly };
        drawDraft.w = drawOpts.w; draw(); return true;
      }
      if (kind === 'move' && drawDraft) { const last = drawDraft.pts[drawDraft.pts.length - 1]; if (drawDraft.kind === 'pen') { if (Math.hypot(w.x - last[0], w.y - last[1]) > 2 / view().z) drawDraft.pts.push([w.x, w.y]); } else drawDraft.pts[1] = [w.x, w.y]; draw(); return true; }
      if (kind === 'up' && drawDraft) { const d = drawDraft; drawDraft = null; if (d.pts.length > 1 || d.kind === 'pen') request({ type: 'draw.add', mapId: m.id, d: Object.assign({}, d, { mapId: undefined }) }); draw(); return true; }
      return kind !== 'dbl';
    }
    // spell areas
    if (kind === 'down') {
      const hit = hitTemplate(m, w);
      if (hit) { aoeSel = hit.id; if (isGM() || hit.ownerId === me.id) aoeMove = { id: hit.id, dx: w.x - hit.x, dy: w.y - hit.y }; toolPanel(); draw(); return true; }
      const o = snapPt(m, w, aoeOpts.shape !== 'circle'); aoeSel = null;
      aoeDraft = { mapId: m.id, shape: aoeOpts.shape, x: o.x, y: o.y, size: aoeOpts.size, width: aoeOpts.width, angle: 0, color: aoeOpts.color, label: aoeOpts.label, start: w }; draw(); return true;
    }
    if (kind === 'move' && aoeMove) { const t = m.tmpls[aoeMove.id]; if (t) { const s = snapPt(m, { x: w.x - aoeMove.dx, y: w.y - aoeMove.dy }, t.shape !== 'circle'); aoeDraft = Object.assign({}, t, { x: s.x, y: s.y, mapId: m.id, id: t.id }); aoeSel = null; draw(); } return true; }
    if (kind === 'move' && aoeDraft && !aoeDraft.id) {
      const dx = w.x - aoeDraft.x, dy = w.y - aoeDraft.y, dist = Math.hypot(w.x - aoeDraft.start.x, w.y - aoeDraft.start.y);
      if (aoeDraft.shape === 'cone' || aoeDraft.shape === 'line') { aoeDraft.angle = Math.atan2(dy, dx); if (e.shiftKey) aoeDraft.angle = Math.round(aoeDraft.angle / (Math.PI / 4)) * Math.PI / 4; }
      if (dist > m.grid.size * 0.6 && !e.ctrlKey) { const ft = Math.max(5, Math.round(Math.hypot(dx, dy) / pxPerFt(m) / 5) * 5); if (aoeDraft.shape !== 'line' || ft > aoeOpts.size) aoeDraft.size = aoeDraft.shape === 'line' ? Math.max(aoeOpts.size, ft) : ft; }
      draw(); return true;
    }
    if (kind === 'up') {
      if (aoeMove) { const d = aoeDraft; aoeMove = null; aoeDraft = null; if (d) { request({ type: 'tmpl.set', mapId: m.id, t: Object.assign({}, d, { mapId: undefined }) }); aoeSel = d.id; } toolPanel(); draw(); return true; }
      if (aoeDraft) { const d = aoeDraft; aoeDraft = null; const id = N.uid(); request({ type: 'tmpl.set', mapId: m.id, t: { id, shape: d.shape, x: d.x, y: d.y, size: d.size, width: d.width, angle: d.angle, color: d.color, label: d.label } }); aoeSel = id; toolPanel(); draw(); return true; }
    }
    return kind !== 'dbl';
  }
  function extraToolPanel() {
    let p = $('#toolopts'); if (p) p.remove(); const m = activeMap(); if (!m) return;
    const seg = (opts, cur, set) => el('div', { class: 'seg', style: 'flex-wrap:wrap' }, ...opts.map(([v, l]) => el('button', { class: 'small' + (cur === v ? ' primary' : ' ghost'), text: l, onclick: () => { set(v); save(); } })));
    const save = () => { LS.set('tf-draw-opts', drawOpts); LS.set('tf-aoe-opts', aoeOpts); extraToolPanel(); draw(); };
    if (tool === 'draw') {
      const mineN = (m.drawings || []).filter(d => d.ownerId === me.id).length;
      p = el('div', { id: 'toolopts', class: 'frame' }, el('b', { text: '✏️ Draw' }),
        seg([['pen', '✎ Pen'], ['line', '╱ Line'], ['arrow', '➜ Arrow'], ['rect', '▭ Box'], ['circle', '◯ Circle'], ['text', 'T Text']], drawOpts.erase ? null : drawOpts.kind, v => { drawOpts.kind = v; drawOpts.erase = false; }),
        el('div', { class: 'row', style: 'gap:3px;flex-wrap:wrap' }, ...DRAW_COLORS.map(c => el('button', { class: 'tm-sw' + (drawOpts.color === c ? ' on' : ''), style: 'background:' + c + (drawOpts.color === c ? ';outline:2px solid var(--t)' : ''), onclick: () => { drawOpts.color = c; save(); } })),
          el('input', { type: 'color', value: drawOpts.color, style: 'width:26px;height:22px;padding:0', oninput: e => { drawOpts.color = e.target.value; LS.set('tf-draw-opts', drawOpts); } })),
        el('div', { class: 'row' }, el('span', { class: 'dim', text: drawOpts.kind === 'text' ? 'Size' : 'Width' }), el('input', { type: 'range', min: drawOpts.kind === 'text' ? 12 : 1, max: drawOpts.kind === 'text' ? 120 : 30, value: drawOpts.kind === 'text' ? drawOpts.size : drawOpts.w, class: 'grow', oninput: e => { if (drawOpts.kind === 'text') drawOpts.size = Number(e.target.value); else drawOpts.w = Number(e.target.value); LS.set('tf-draw-opts', drawOpts); } })),
        drawOpts.kind === 'rect' || drawOpts.kind === 'circle' ? el('label', { class: 'row', style: 'font-size:.78rem' }, el('input', { type: 'checkbox', checked: !!drawOpts.fill, onchange: e => { drawOpts.fill = e.target.checked; save(); } }), 'Fill it in') : null,
        isGM() ? el('label', { class: 'row', style: 'font-size:.78rem' }, el('input', { type: 'checkbox', checked: !!drawOpts.gmOnly, onchange: e => { drawOpts.gmOnly = e.target.checked; save(); } }), '🔒 Only I can see it (dashed)') : null,
        el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' }, el('button', { class: 'small' + (drawOpts.erase ? ' primary' : ''), text: '🧽 Rub out', title: 'Click or drag over drawings to remove them', onclick: () => { drawOpts.erase = !drawOpts.erase; save(); } }),
          el('button', { class: 'small', text: '↶ Undo', disabled: !mineN, onclick: () => { const mine = (m.drawings || []).filter(d => d.ownerId === me.id); const last = mine[mine.length - 1]; if (last) request({ type: 'draw.delete', mapId: m.id, ids: [last.id] }); setTimeout(extraToolPanel, 80); } }),
          el('button', { class: 'small ghost', text: 'Clear mine', disabled: !mineN, onclick: () => { request({ type: 'draw.delete', mapId: m.id, all: 'mine' }); setTimeout(extraToolPanel, 80); } }),
          isGM() ? el('button', { class: 'small ghost danger', text: 'Clear all', onclick: () => askConfirm('Remove every drawing on this map?', 'Players\' drawings too.', 'Remove all', () => request({ type: 'draw.delete', mapId: m.id, all: true })) }) : null),
        el('div', { class: 'dim', style: 'font-size:.72rem', text: isGM() ? 'Drawings sit under the fog, so they stay hidden in dark areas.' : 'Everyone sees what you draw.' }));
    } else {
      const sel = aoeSel && m.tmpls[aoeSel];
      p = el('div', { id: 'toolopts', class: 'frame' }, el('b', { text: '🔥 Spell areas' }),
        el('div', { class: 'row', style: 'flex-wrap:wrap;gap:3px' }, ...AOE_PRESETS.map(([n, sh, sz]) => el('button', { class: 'small ghost', text: n, onclick: () => { aoeOpts.shape = sh; aoeOpts.size = sz; aoeOpts.label = n; save(); } }))),
        seg([['circle', '◯ Sphere'], ['cone', '◣ Cone'], ['line', '━ Line'], ['cube', '▢ Cube']], aoeOpts.shape, v => { aoeOpts.shape = v; }),
        el('div', { class: 'row' }, el('span', { class: 'dim', text: aoeOpts.shape === 'circle' ? 'Radius' : aoeOpts.shape === 'cube' ? 'Side' : 'Length' }), el('input', { type: 'number', min: 5, step: 5, value: aoeOpts.size, style: 'width:64px', onchange: e => { aoeOpts.size = Math.max(5, Number(e.target.value) || 5); save(); } }), el('span', { text: 'ft' }),
          aoeOpts.shape === 'line' ? el('span', { class: 'dim', text: 'wide' }) : null, aoeOpts.shape === 'line' ? el('input', { type: 'number', min: 5, step: 5, value: aoeOpts.width, style: 'width:54px', onchange: e => { aoeOpts.width = Math.max(5, Number(e.target.value) || 5); save(); } }) : null,
          el('input', { type: 'color', value: aoeOpts.color, style: 'width:26px;height:22px;padding:0', onchange: e => { aoeOpts.color = e.target.value; save(); } })),
        el('input', { placeholder: 'Label (e.g. Fireball)', value: aoeOpts.label, onchange: e => { aoeOpts.label = e.target.value; save(); } }),
        el('div', { class: 'dim', style: 'font-size:.72rem;line-height:1.35', text: 'Click to place. Drag to aim a cone or line (Shift: 45° steps) or to size it. Drag a placed area to move it.' }),
        sel ? el('div', { class: 'tm-sec', style: 'margin-top:4px' }, el('div', { class: 'tm-h', text: (sel.label || 'Selected area') }),
          el('div', { class: 'dim', style: 'font-size:.78rem', text: (() => { const h = N.templateHits(m, sel).map(id => m.tokens[id]).filter(t => t && (!t.hidden || isGM())).map(t => t.name); return h.length ? 'Inside: ' + h.join(', ') : 'Nobody inside'; })() }),
          el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' }, (isGM() || sel.ownerId === me.id) ? el('button', { class: 'small primary', text: '🎲 Roll saves…', onclick: () => openSaveDialog(m, sel) }) : null,
            el('button', { class: 'small', text: '✨ Add effect…', onclick: () => openEffectDialog(m, N.templateHits(m, sel), sel.label) }),
            (isGM() || sel.ownerId === me.id) ? el('button', { class: 'small ghost danger', text: 'Remove', onclick: () => { request({ type: 'tmpl.delete', mapId: m.id, id: sel.id }); aoeSel = null; setTimeout(extraToolPanel, 60); } }) : null)) : null,
        el('div', { class: 'row', style: 'gap:4px' }, el('button', { class: 'small ghost', text: 'Remove all mine', onclick: () => { request({ type: 'tmpl.delete', mapId: m.id, all: true }); aoeSel = null; setTimeout(extraToolPanel, 60); } })));
    }
    $('#stage').appendChild(p);
  }
  function openSaveDialog(m, t) {
    const md = layer('🎲 Saves: ' + (t.label || 'spell area'));
    const ids = N.templateHits(m, t);
    const caster = Object.values(S.sheets).find(s => s.ownerId === (t.ownerId === S.gmId ? null : t.ownerId) && s.kind === 'pc') || null;
    const dcGuess = (caster && N.spellDC(caster)) || 13;
    const ab = el('select', null, ...N.ABILS.map(a => el('option', { value: a, text: a, selected: a === (/(burning|fire|lightning|breath|cone of cold)/i.test(t.label) ? 'DEX' : /thunder/i.test(t.label) ? 'CON' : 'DEX') })));
    const dc = el('input', { type: 'number', value: dcGuess, min: 1, max: 40, style: 'width:64px' });
    const dmg = el('input', { placeholder: 'e.g. 8d6 (empty = saves only)', value: ({ Fireball: '8d6', 'Burning Hands': '3d6', 'Lightning Bolt': '8d6', Thunderwave: '2d8', 'Cone of Cold': '8d8' })[t.label] || '' });
    const dt = el('input', { placeholder: 'fire', value: ({ Fireball: 'fire', 'Burning Hands': 'fire', 'Lightning Bolt': 'lightning', Thunderwave: 'thunder', 'Cone of Cold': 'cold' })[t.label] || '', style: 'width:100px' });
    const half = el('input', { type: 'checkbox', checked: true }), apply = el('input', { type: 'checkbox', checked: isGM() }), priv = el('input', { type: 'checkbox' });
    const picks = ids.map(id => [id, el('input', { type: 'checkbox', checked: true })]);
    md.append(el('div', { class: 'col', style: 'gap:6px' },
      el('div', { class: 'tm-sec' }, el('div', { class: 'tm-h', text: 'Who rolls' }), ...picks.map(([id, cb]) => { const tk = m.tokens[id]; return el('label', { class: 'row' }, cb, tk.name || 'Token', tk.sheetId ? null : el('span', { class: 'dim', text: '(no sheet: +0)' })); }), ids.length ? null : el('div', { class: 'dim', text: 'Nobody is inside.' })),
      el('div', { class: 'row' }, el('label', { text: 'Save' }), ab, el('label', { text: 'DC' }), dc),
      el('div', { class: 'row' }, el('label', { text: 'Damage' }), dmg, dt),
      el('label', { class: 'row' }, half, 'Half damage on a save'),
      isGM() ? el('label', { class: 'row' }, apply, 'Take the damage off their hit points') : null,
      isGM() ? el('label', { class: 'row' }, priv, 'Secret (only I see the results)') : null,
      el('div', { class: 'row' }, el('div', { class: 'grow' }), el('button', { class: 'ghost', text: 'Cancel', onclick: closeLayer }), el('button', { class: 'primary', text: '🎲 Roll', onclick: () => {
        const chosen = picks.filter(([, cb]) => cb.checked).map(([id]) => id); if (!chosen.length) return toast('Tick at least one', true);
        request({ type: 'tmpl.saves', mapId: m.id, id: t.id, ids: chosen, ability: ab.value, dc: Number(dc.value), damage: dmg.value.trim(), dtype: dt.value.trim(), half: half.checked, apply: isGM() && apply.checked, private: isGM() && priv.checked });
        closeLayer(); selectTab('chat'); } }))));
  }
  const EFFECT_PRESETS = [['Bless', 10, true, '✨'], ['Bane', 10, true, '💀'], ['Hunter\'s Mark', 600, true, '🎯'], ['Hex', 600, true, '🌀'], ['Haste', 10, true, '⏩'], ['Shield of Faith', 100, true, '🛡'], ['Faerie Fire', 10, true, '🧚'],
    ['Hold Person', 10, true, '⛓'], ['Shield', 1, false, '🛡'], ['Mage Armor', 4800, false, '🔷'], ['Heroism', 10, true, '💪'], ['Rage', 10, false, '😡'], ['Dodge', 1, false, '💨'], ['Guidance', 10, true, '🙏']];
  // put an effect with a duration on one or more tokens
  function openEffectDialog(m, ids, suggest) {
    ids = (ids || []).filter(id => m.tokens[id]); if (!ids.length) return toast('Select a token or a spell area first', true);
    const md = layer('✨ Add an effect');
    const name = el('input', { class: 'grow', placeholder: 'e.g. Bless', value: suggest || '' });
    const durs = [[0, 'Until removed'], [1, '1 round'], [10, '1 minute (10 rounds)'], [100, '10 minutes'], [600, '1 hour'], [4800, '8 hours']];
    const dur = el('select', null, ...durs.map(([v, l]) => el('option', { value: v, text: l })), el('option', { value: 'x', text: 'Other…' }));
    const rounds = el('input', { type: 'number', min: 1, value: 3, style: 'width:64px', class: 'hidden' }); dur.onchange = () => rounds.classList.toggle('hidden', dur.value !== 'x');
    const mineSheets = Object.values(S.sheets).filter(s => canEditSheet(s));
    const conc = el('input', { type: 'checkbox' });
    const src = el('select', null, el('option', { value: '', text: '— nobody —' }), ...mineSheets.map(s => el('option', { value: s.id, text: s.name })));
    const myPc = mineSheets.find(s => s.kind === 'pc' && s.ownerId === me.id); if (myPc) src.value = myPc.id;
    let icon = '✨';
    const pick = ([n, r, c, ic]) => { name.value = n; dur.value = durs.some(d => d[0] === r) ? r : 'x'; rounds.value = r; rounds.classList.toggle('hidden', dur.value !== 'x'); conc.checked = c; icon = ic; };
    const pre = EFFECT_PRESETS.find(p => p[0].toLowerCase() === String(suggest || '').toLowerCase()); if (pre) pick(pre);
    md.append(el('div', { class: 'col', style: 'gap:6px' },
      el('div', { class: 'row', style: 'flex-wrap:wrap;gap:3px' }, ...EFFECT_PRESETS.map(p => el('button', { class: 'small ghost', text: p[3] + ' ' + p[0], onclick: () => pick(p) }))),
      el('div', { class: 'row' }, el('label', { text: 'Effect' }), name),
      el('div', { class: 'row' }, el('label', { text: 'Lasts' }), dur, rounds),
      el('div', { class: 'row' }, el('label', { text: 'From' }), src, el('label', { class: 'row' }, conc, 'Needs concentration')),
      el('div', { class: 'dim', style: 'font-size:.8rem', text: 'On: ' + ids.map(id => m.tokens[id].name || 'token').join(', ') + '. Rounds count down when the initiative tracker starts a new round. With concentration, it ends by itself if the caster stops concentrating or drops to 0 HP.' }),
      el('div', { class: 'row' }, el('div', { class: 'grow' }), el('button', { class: 'ghost', text: 'Cancel', onclick: closeLayer }), el('button', { class: 'primary', text: '✨ Add', onclick: () => {
        if (!name.value.trim()) return toast('Name the effect', true);
        const r = dur.value === 'x' ? Math.max(1, Number(rounds.value) || 1) : Number(dur.value);
        if (conc.checked && src.value) { const s = S.sheets[src.value]; if (s && s.concentration !== name.value.trim() && canEditSheet(s)) { if (s.concentration) toast(s.name + ' stops concentrating on ' + s.concentration); request({ type: 'sheet.upsert', sheet: Object.assign(N.clone(s), { concentration: name.value.trim() }) }); } }
        setTimeout(() => request({ type: 'effect.add', mapId: m.id, ids, effect: { name: name.value.trim(), rounds: r, conc: conc.checked && !!src.value, src: src.value || null, icon } }), 120);
        closeLayer(); } }))));
  }
  function openAuraDialog(m, t) {
    const md = layer('🌟 Aura: ' + (t.name || 'token')); const a = t.aura || { r: 10, color: '#ffd166', name: '' };
    const r = el('input', { type: 'number', min: 1, max: 300, step: 5, value: a.r, style: 'width:70px' }), c = el('input', { type: 'color', value: a.color }), n = el('input', { placeholder: 'e.g. Aura of Protection', value: a.name || '' });
    md.append(el('div', { class: 'col', style: 'gap:6px' }, el('div', { class: 'row', style: 'gap:3px' }, ...[5, 10, 15, 30].map(v => el('button', { class: 'small ghost', text: v + ' ft', onclick: () => { r.value = v; } }))),
      el('div', { class: 'row' }, el('label', { text: 'Reach' }), r, el('span', { text: 'ft from the token' }), c), n,
      el('div', { class: 'row' }, t.aura ? el('button', { class: 'ghost danger', text: 'Remove aura', onclick: () => { request({ type: 'token.update', mapId: m.id, id: t.id, patch: { aura: null } }); closeLayer(); } }) : null, el('div', { class: 'grow' }),
        el('button', { class: 'primary', text: 'Save', onclick: () => { request({ type: 'token.update', mapId: m.id, id: t.id, patch: { aura: { r: Number(r.value), color: c.value, name: n.value.trim() } } }); closeLayer(); } }))));
  }
  function openHeightDialog(m, t) {
    const md = layer('🪽 Height: ' + (t.name || 'token'));
    const h = el('input', { type: 'number', step: 5, value: t.elev || 0, style: 'width:90px' });
    md.append(el('p', { class: 'dim', text: 'How high the token is flying (or how deep, below 0). Distances for attacks and reach count the height too.' }),
      el('div', { class: 'row', style: 'gap:3px;flex-wrap:wrap' }, ...[0, 5, 10, 15, 20, 30, 60].map(v => el('button', { class: 'small ghost', text: v ? v + ' ft' : 'Ground', onclick: () => { h.value = v; } }))),
      el('div', { class: 'row' }, el('label', { text: 'Height' }), h, el('span', { text: 'ft' }), el('div', { class: 'grow' }), el('button', { class: 'primary', text: 'Save', onclick: () => { request({ type: 'token.update', mapId: m.id, id: t.id, patch: { elev: Number(h.value) || 0 } }); closeLayer(); } })));
    setTimeout(() => h.select(), 0);
  }
  // ================= ENCOUNTER BUILDER =================
  async function monsterCatalog() {
    const c = useCore() ? await coreLoad(ED()) : {}; const all = [];
    for (const d of homebrewDocs()) for (const mo of brewParsed(d).monsters) all.push({ src: d.title, cr: String(mo.cr || '0'), crn: N.crNum(mo.cr), get: () => N.clone(mo), name: mo.name, sub: (mo.ctype || '') + ' · AC ' + mo.ac + ' · ' + mo.hp.max + ' HP' });
    for (const it of (c.monsters || [])) { const cr = it.data.challenge_rating; const crs = cr === 0.125 ? '1/8' : cr === 0.25 ? '1/4' : cr === 0.5 ? '1/2' : String(cr); all.push({ src: 'Core rules', cr: crs, crn: N.crNum(crs), get: () => N.fromSRDMonster(it.data), name: it.name, sub: (it.data.size || '') + ' ' + (it.data.type || '') }); }
    for (const s of Object.values(S.sheets)) if (s.kind === 'monster' && !s.ownerId) all.push({ src: 'In this game', cr: s.cr || '0', crn: N.crNum(s.cr), get: () => Object.assign(N.clone(s), { id: undefined }), name: s.name.replace(/ #\d+$/, ''), sub: 'AC ' + s.ac + ' · ' + s.hp.max + ' HP' });
    const seen = new Set(); return all.filter(x => { const k = x.src + '|' + x.name; if (seen.has(k)) return false; seen.add(k); return true; });
  }
  async function openEncounterBuilder() {
    if (!isGM()) return;
    const md = modal('⚔ Encounter builder', true); const E = ED();
    const party = Object.values(S.sheets).filter(s => s.kind === 'pc' && s.ownerId && s.ownerId !== S.gmId);
    const inParty = new Map(party.map(s => [s.id, true]));
    const extra = { n: 0, lv: 1 }; // "pretend" characters (if not everyone has a sheet yet)
    const picks = LS.get('tf-enc-' + S.id, []); // [{name, cr, src, n}]
    const all = await monsterCatalog();
    const left = el('div', { class: 'col', style: 'gap:6px;min-width:0' }), right = el('div', { class: 'col', style: 'gap:6px;min-width:0' });
    const q = el('input', { placeholder: 'Find a monster…', class: 'grow' }); const crMax = el('input', { type: 'number', value: 30, min: 0, max: 30, style: 'width:56px', title: 'Highest CR' });
    const list = el('div', { class: 'col', style: 'gap:3px;max-height:46vh;overflow:auto' });
    const meter = el('div', { class: 'enc-meter' }); const chosen = el('div', { class: 'col', style: 'gap:3px' });
    const save = () => LS.set('tf-enc-' + S.id, picks);
    const levels = () => party.filter(s => inParty.get(s.id)).map(s => s.level).concat(Array(extra.n).fill(extra.lv));
    const drawList = () => { list.textContent = ''; const t = q.value.trim().toLowerCase(); let n = 0;
      for (const x of all.slice().sort((a, b) => a.crn - b.crn || a.name.localeCompare(b.name))) { if (t && !x.name.toLowerCase().includes(t)) continue; if (x.crn > Number(crMax.value)) continue; if (n++ > 200) break;
        list.append(el('div', { class: 'item', style: 'padding:4px 6px' }, el('div', { class: 'grow' }, el('b', { text: x.name }), el('div', { class: 'dim', style: 'font-size:.74rem', text: 'CR ' + x.cr + ' · ' + N.crXP(x.cr) + ' XP · ' + x.sub + ' · ' + x.src })),
          el('button', { class: 'small primary', text: '+', title: 'Add to the fight', onclick: () => { const ex = picks.find(p => p.name === x.name && p.src === x.src); if (ex) ex.n++; else picks.push({ name: x.name, cr: x.cr, src: x.src, n: 1 }); save(); drawRight(); } }))); }
      if (!list.children.length) list.append(el('div', { class: 'dim', text: all.length ? 'Nothing matches.' : 'No monsters yet: download the core rules in the Books tab, or import homebrew.' })); };
    const drawRight = () => {
      right.textContent = '';
      const lv = levels(); const crs = picks.flatMap(p => Array(p.n).fill(p.cr)); const d = N.encounterDifficulty(lv, crs, E);
      right.append(el('div', { class: 'tm-sec' }, el('div', { class: 'tm-h', text: 'The party' }),
        ...party.map(s => el('label', { class: 'row' }, el('input', { type: 'checkbox', checked: inParty.get(s.id), onchange: e => { inParty.set(s.id, e.target.checked); drawRight(); } }), s.name, el('span', { class: 'dim', text: 'level ' + s.level }))),
        el('div', { class: 'row', style: 'font-size:.85rem' }, el('span', { class: 'dim', text: party.length ? 'Plus' : 'Characters:' }), el('input', { type: 'number', min: 0, max: 12, value: extra.n, style: 'width:48px', onchange: e => { extra.n = Math.max(0, Number(e.target.value) || 0); drawRight(); } }),
          el('span', { class: 'dim', text: 'more at level' }), el('input', { type: 'number', min: 1, max: 20, value: extra.lv, style: 'width:48px', onchange: e => { extra.lv = Math.max(1, Math.min(20, Number(e.target.value) || 1)); drawRight(); } }))));
      const th = Object.entries(d.thresholds); const maxT = th[th.length - 1][1] || 1;
      const order = E === '2014' ? ['Trivial', 'Easy', 'Medium', 'Hard', 'Deadly'] : ['Under low', 'Low', 'Moderate', 'High', 'Over high'];
      const colr = { Trivial: '#8a8a8a', Easy: '#5fd068', Medium: '#ffd166', Hard: '#ff9f1c', Deadly: '#ff4d4d', 'Under low': '#8a8a8a', Low: '#5fd068', Moderate: '#ffd166', High: '#ff9f1c', 'Over high': '#ff4d4d' }[d.rating];
      right.append(el('div', { class: 'tm-sec' }, el('div', { class: 'tm-h', text: 'How hard (' + (E === '2014' ? '2014 rules' : '2024 rules') + ')' }),
        el('div', { class: 'enc-rating', style: 'color:' + colr, text: lv.length ? d.rating : 'Add the party' }),
        el('div', { class: 'enc-bar' }, el('i', { style: 'width:' + Math.min(100, d.adjusted / maxT * 100) + '%;background:' + colr }), ...th.map(([k, v]) => el('span', { class: 'enc-tick', style: 'left:' + Math.min(100, v / maxT * 100) + '%', title: k + ': ' + v + ' XP' }))),
        el('div', { class: 'dim', style: 'font-size:.78rem', text: d.xp + ' XP' + (E === '2014' ? ' × ' + d.mult + ' for ' + crs.length + ' monster' + (crs.length === 1 ? '' : 's') + ' = ' + d.adjusted : '') + ' · ' + th.map(([k, v]) => k + ' ' + v).join(' · ') })));
      chosen.textContent = '';
      for (const p of picks) chosen.append(el('div', { class: 'row item', style: 'padding:3px 6px' }, el('b', { class: 'grow', text: p.name }), el('span', { class: 'dim', style: 'font-size:.75rem', text: 'CR ' + p.cr }),
        el('button', { class: 'small ghost', text: '−', onclick: () => { p.n--; if (p.n <= 0) picks.splice(picks.indexOf(p), 1); save(); drawRight(); } }), el('b', { text: '×' + p.n }), el('button', { class: 'small ghost', text: '+', onclick: () => { p.n++; save(); drawRight(); } })));
      right.append(el('div', { class: 'tm-sec' }, el('div', { class: 'tm-h', text: 'Monsters in this fight' }), picks.length ? chosen : el('div', { class: 'dim', text: 'Add monsters from the list.' }),
        el('div', { class: 'row', style: 'flex-wrap:wrap' }, picks.length ? el('button', { class: 'small ghost', text: 'Clear', onclick: () => { picks.length = 0; save(); drawRight(); } }) : null, el('div', { class: 'grow' }),
          el('label', { class: 'row', style: 'font-size:.8rem' }, el('input', { type: 'checkbox', id: 'encHidden' }), 'Place hidden'),
          picks.length && activeMap() ? el('button', { class: 'pink', text: '⚔ Add & place them all', onclick: () => placeEncounter(picks, $('#encHidden').checked, all) }) : null)));
    };
    [q, crMax].forEach(x => x.addEventListener('input', drawList));
    left.append(el('div', { class: 'row' }, q, el('label', { text: 'CR ≤' }), crMax), list);
    md.append(el('div', { class: 'enc' }, left, right)); drawList(); drawRight();
  }
  function placeEncounter(picks, hidden, all) {
    let n = 0;
    for (const p of picks) { const src = all.find(x => x.name === p.name && x.src === p.src); if (!src) continue;
      for (let i = 0; i < p.n; i++) { const sh = src.get(); sh.id = N.uid(); sh.ownerId = null; sh.kind = 'monster'; sh.name = p.n > 1 ? p.name + ' ' + (i + 1) : p.name; request({ type: 'sheet.upsert', sheet: sh });
        const id = sh.id; setTimeout(() => placeToken({ name: sh.name, color: '#b33a3a', sheetId: id, size: sizeSquares(sh.size), img: sh.portrait || '', hidden }), 80 + n * 30); n++; } }
    closeModal(); toast('Placed ' + n + ' monster' + (n === 1 ? '' : 's') + (hidden ? ' (hidden: show them from the token menu)' : ''));
  }
  // ================= LOOT & XP =================
  function openRewards() {
    if (!isGM()) return;
    const md = modal('🎁 Loot & XP', true);
    const party = Object.values(S.sheets).filter(s => s.kind === 'pc' && s.ownerId);
    if (!party.length) { md.append(el('p', { class: 'dim', text: 'No player characters yet.' })); return; }
    const who = new Map(party.map(s => [s.id, el('input', { type: 'checkbox', checked: true })]));
    const m = activeMap();
    const beaten = m ? Object.values(m.tokens).map(t => t.sheetId && S.sheets[t.sheetId]).filter(s => s && !s.ownerId && s.kind === 'monster' && (s.hp.cur <= 0 || s.dead)) : [];
    const beatenXP = beaten.reduce((a, s) => a + N.crXP(s.cr), 0);
    const xp = el('input', { type: 'number', min: 0, value: beatenXP || 0, style: 'width:90px' }); const split = el('select', null, el('option', { value: '1', text: 'shared between them' }), el('option', { value: '0', text: 'each' }));
    const coins = {}; for (const k of ['cp', 'sp', 'ep', 'gp', 'pp']) coins[k] = el('input', { type: 'number', min: 0, value: 0, style: 'width:70px', title: k });
    const csplit = el('select', null, el('option', { value: '1', text: 'shared between them' }), el('option', { value: '0', text: 'each' }));
    const items = el('div', { class: 'col', style: 'gap:4px' }); const reason = el('input', { class: 'grow', placeholder: 'What for? e.g. Cleared the goblin cave' });
    const addItem = (nm) => { const row = el('div', { class: 'row loot-item' }, el('input', { class: 'grow', placeholder: 'Item, e.g. Potion of Healing', value: nm || '' }), el('input', { type: 'number', min: 1, value: 1, style: 'width:56px', title: 'How many' }),
      el('select', null, ...party.map(s => el('option', { value: s.id, text: '→ ' + s.name }))), el('button', { class: 'small ghost', text: '✕', onclick: () => row.remove() })); items.append(row); };
    addItem();
    md.append(el('div', { class: 'col', style: 'gap:8px' },
      el('div', { class: 'tm-sec' }, el('div', { class: 'tm-h', text: 'Who gets it' }), el('div', { class: 'row', style: 'flex-wrap:wrap' }, ...party.map(s => el('label', { class: 'row' }, who.get(s.id), s.name)))),
      el('div', { class: 'tm-sec' }, el('div', { class: 'tm-h', text: 'Experience' }), el('div', { class: 'row', style: 'flex-wrap:wrap' }, xp, el('span', { text: 'XP' }), split,
        beatenXP ? el('button', { class: 'small ghost', text: '⚔ ' + beatenXP + ' XP from ' + beaten.length + ' defeated on this map', onclick: () => { xp.value = beatenXP; } }) : null)),
      el('div', { class: 'tm-sec' }, el('div', { class: 'tm-h', text: 'Money' }), el('div', { class: 'row', style: 'flex-wrap:wrap' }, ...Object.entries(coins).flatMap(([k, i]) => [i, el('span', { class: 'dim', text: k })]), csplit)),
      el('div', { class: 'tm-sec' }, el('div', { class: 'tm-h', text: 'Items' }), items, el('button', { class: 'small', text: '+ Another item', onclick: () => addItem() })),
      el('div', { class: 'row' }, reason),
      el('div', { class: 'row' }, el('div', { class: 'grow dim', style: 'font-size:.78rem', text: 'Goes straight onto their sheets, and the chat shows who got what.' }), el('button', { class: 'ghost', text: 'Cancel', onclick: closeModal }),
        el('button', { class: 'pink', text: '🎁 Give', onclick: () => {
          const to = party.filter(s => who.get(s.id).checked).map(s => s.id); if (!to.length) return toast('Tick who gets it', true);
          const its = [...items.querySelectorAll('.loot-item')].map(r => { const [n, q] = r.querySelectorAll('input'); return { name: n.value.trim(), qty: Number(q.value) || 1, to: r.querySelector('select').value }; }).filter(x => x.name);
          const c = {}; for (const k in coins) c[k] = Number(coins[k].value) || 0;
          if (Number(csplit.value)) { /* shared money is split by the DM's app */ }
          request({ type: 'award', to, xp: Number(xp.value) || 0, split: !!Number(split.value), coins: c, coinSplit: !!Number(csplit.value), items: its, reason: reason.value.trim() }); closeModal(); } }))));
  }
  // ================= AUTOMATIC BACKUPS =================
  // Saves a copy of the DM's game into a folder you pick, every 10 minutes while it changes and when you leave.
  // Uses the browser's folder access where it exists (the Windows/Linux apps, Brave, Chrome, Edge); elsewhere it reminds you to download a copy.
  const BK = { dir: null, last: 0, lastSaved: null, timer: null };
  const canFolder = () => typeof window.showDirectoryPicker === 'function';
  function handleDB() { return new Promise((res, rej) => { const r = indexedDB.open('tf-handles', 1); r.onupgradeneeded = () => r.result.createObjectStore('h'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
  async function handleGet(k) { const db = await handleDB(); return new Promise(res => { const q = db.transaction('h').objectStore('h').get(k); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); }); }
  async function handlePut(k, v) { const db = await handleDB(); return new Promise(res => { const tx = db.transaction('h', 'readwrite'); if (v === null) tx.objectStore('h').delete(k); else tx.objectStore('h').put(v, k); tx.oncomplete = () => res(); tx.onerror = () => res(); }); }
  async function backupReady(ask) {
    if (!canFolder()) return false; if (!BK.dir) BK.dir = await handleGet('backups'); if (!BK.dir) return false;
    try { let p = await BK.dir.queryPermission({ mode: 'readwrite' }); if (p !== 'granted' && ask) p = await BK.dir.requestPermission({ mode: 'readwrite' }); return p === 'granted'; } catch (e) { return false; }
  }
  async function backupNow(why) {
    if (role !== 'host' || !S || !(await backupReady(false))) return false;
    try {
      const safe = S.name.replace(/[^\w \-]+/g, '').trim().slice(0, 40) || 'game';
      const sub = await BK.dir.getDirectoryHandle(safe + ' (' + S.id + ')', { create: true });
      const d = new Date(), stamp = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') + ' ' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0');
      const fh = await sub.getFileHandle(safe + ' ' + stamp + '.json', { create: true }); const w = await fh.createWritable(); await w.write(JSON.stringify(S)); await w.close();
      const names = []; for await (const [n, h] of sub.entries()) if (h.kind === 'file' && /\.json$/.test(n)) names.push(n);
      names.sort(); for (const n of names.slice(0, Math.max(0, names.length - 20))) await sub.removeEntry(n).catch(() => { }); // keep the newest 20
      BK.last = S.updatedAt || Date.now(); BK.lastSaved = Date.now(); if (why === 'manual') toast('Backup saved'); return true;
    } catch (e) { if (why === 'manual') toast('Backup failed: ' + e.message, true); return false; }
  }
  function startBackups() {
    clearInterval(BK.timer);
    BK.timer = setInterval(async () => { if (role !== 'host' || !S) return;
      if ((S.updatedAt || 0) > BK.last && await backupReady(false)) await backupNow('auto');
      else if (!canFolder() && LS.get('tf-backup-remind', true) && Date.now() - (LS.get('tf-backup-at-' + S.id, 0)) > 3 * 3600e3 && (S.updatedAt || 0) > LS.get('tf-backup-at-' + S.id, 0)) {
        LS.set('tf-backup-at-' + S.id, Date.now()); const m = modal('💾 Time for a backup?'); m.append(el('p', { text: 'Keep a copy of "' + S.name + '" somewhere safe, in case something happens to this computer.' }),
          el('div', { class: 'row' }, el('button', { class: 'ghost', text: 'Don\'t remind me', onclick: () => { LS.set('tf-backup-remind', false); closeModal(); } }), el('div', { class: 'grow' }), el('button', { class: 'primary', text: '⬇ Download a backup', onclick: () => { downloadJSON(S, 'table-forge-' + S.name.replace(/[^\w-]+/g, '_') + '.json'); closeModal(); } })));
      } }, 10 * 60e3);
    setTimeout(async () => { if (role === 'host' && canFolder() && await handleGet('backups') && !(await backupReady(false))) toastAction('Automatic backups are paused until you allow the folder again', 'Allow', async () => { if (await backupReady(true)) { toast('Backups on'); backupNow('auto'); } }); }, 2500);
  }
  function toastAction(text, label, fn) { const t = el('div', { class: 'toast act' }, el('span', { text }), el('button', { class: 'small primary', text: label, onclick: () => { t.remove(); fn(); } }), el('button', { class: 'small ghost', text: '✕', onclick: () => t.remove() })); ($('#toast') || document.body).append(t); setTimeout(() => t.remove(), 20000); }
  function openBackups() {
    const m = modal('💾 Backups');
    const draw = async () => {
      m.querySelectorAll('.bk-body').forEach(x => x.remove()); const b = el('div', { class: 'bk-body col', style: 'gap:8px' }); m.append(b);
      b.append(el('button', { class: 'primary', text: '⬇ Download a backup now', onclick: () => { saveNow(); downloadJSON(S, 'table-forge-' + S.name.replace(/[^\w-]+/g, '_') + '.json'); } }));
      if (!canFolder()) { b.append(el('p', { class: 'dim', text: 'Automatic backups to a folder aren\'t possible here (this needs the Windows or Linux app, or Brave/Chrome/Edge). Instead you\'ll get a reminder to download a copy every few hours of play.' }),
        el('label', { class: 'row' }, el('input', { type: 'checkbox', checked: LS.get('tf-backup-remind', true), onchange: e => LS.set('tf-backup-remind', e.target.checked) }), 'Remind me')); return; }
      const dir = await handleGet('backups'); const ok = dir && await backupReady(false);
      b.append(el('div', { class: 'tm-sec' }, el('div', { class: 'tm-h', text: 'Automatic backups' }),
        el('div', { text: dir ? (ok ? '✓ On · saving to the folder "' + dir.name + '"' : '⏸ Paused · allow the folder "' + dir.name + '" again') : 'Off' }),
        el('div', { class: 'dim', style: 'font-size:.8rem', text: 'Every 10 minutes while the game changes, and when you leave it, a copy goes into that folder (one sub-folder per game, newest 20 kept). Put the folder in OneDrive, Google Drive or Dropbox and your games are safe even if this computer isn\'t.' }),
        el('div', { class: 'row', style: 'flex-wrap:wrap' },
          el('button', { class: dir ? 'small' : 'small pink', text: dir ? '📁 Change folder' : '📁 Pick a folder and turn on', onclick: async () => { try { const h = await window.showDirectoryPicker({ id: 'tf-backups', mode: 'readwrite' }); await handlePut('backups', h); BK.dir = h; await backupNow('manual'); draw(); } catch (e) { if (e.name !== 'AbortError') toast(e.message, true); } } }),
          dir && !ok ? el('button', { class: 'small primary', text: 'Allow again', onclick: async () => { if (await backupReady(true)) { await backupNow('manual'); } draw(); } }) : null,
          ok ? el('button', { class: 'small', text: '💾 Back up now', onclick: async () => { await backupNow('manual'); draw(); } }) : null,
          dir ? el('button', { class: 'small ghost danger', text: 'Turn off', onclick: async () => { await handlePut('backups', null); BK.dir = null; draw(); } }) : null),
        BK.lastSaved ? el('div', { class: 'dim', style: 'font-size:.78rem', text: 'Last backup: ' + new Date(BK.lastSaved).toLocaleTimeString() }) : null));
    };
    draw();
  }
  // ================= CONNECTION WINDOW (click the status dot at the top) =================
  // check what this network allows: direct connections (STUN) and relayed ones (TURN)
  async function testNetwork(out) {
    const say = (ok, text) => out.append(el('div', { class: 'ct-line ' + (ok === true ? 'ok' : ok === false ? 'bad' : 'meh') }, el('b', { text: ok === true ? '✓' : ok === false ? '✗' : '…' }), ' ' + text));
    out.textContent = ''; say(null, 'Testing… (takes up to 8 seconds)');
    const found = { host: false, srflx: false, relay: false };
    let pc; try { pc = new RTCPeerConnection({ iceServers: iceServers() }); } catch (e) { out.textContent = ''; say(false, 'This browser can\'t make peer-to-peer connections (WebRTC is off or missing).'); return; }
    pc.createDataChannel('t');
    pc.onicecandidate = e => { const c = e.candidate; if (!c) return; const m = / typ (\w+)/.exec(c.candidate); if (m && m[1] in found) found[m[1]] = true; };
    await pc.setLocalDescription(await pc.createOffer());
    await new Promise(res => { const t = setTimeout(res, 8000); pc.onicegatheringstatechange = () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); res(); } }; });
    try { pc.close(); } catch (e) { }
    let server = null; try { const r = await fetch('https://0.peerjs.com/peerjs/id?ts=' + Date.now(), { cache: 'no-store' }); server = r.ok; } catch (e) { server = false; }
    out.textContent = '';
    say(!!window.Peer, window.Peer ? 'Connection library loaded' : 'Connection library didn\'t load (no internet when the app started?)');
    say(server, server ? 'Meeting server reachable (players can find the DM)' : 'Can\'t reach the meeting server (0.peerjs.com). A firewall, VPN or ad-blocker may be blocking it.');
    say(found.srflx, found.srflx ? 'Direct connections through your router work' : 'Direct connections may not work on this network (school, work or phone networks often block them)');
    say(found.relay, found.relay ? 'Relay servers reachable: if direct fails, games still connect (a bit slower)' : 'No relay server answered. If direct connections fail too, add your own relay below.');
    if (found.srflx || found.relay) out.append(el('p', { class: 'dim', style: 'font-size:.8rem', text: 'Looks good. If someone still can\'t connect, have them run this test too: both sides matter.' }));
  }
  function openConnection() {
    const m = modal('📶 Connection');
    const wrap = el('div', { class: 'col', style: 'gap:8px' }); m.append(wrap);
    const draw = () => {
      wrap.textContent = '';
      if (!role) { wrap.append(el('p', { text: 'Not in a game.' })); }
      else if (role === 'client') {
        const ok = net.conn && net.conn.open && net.seq >= 0;
        wrap.append(el('div', { class: 'ct-big ' + (ok ? 'ok' : 'bad'), text: ok ? 'Connected to the DM' : 'Not connected · trying again by itself' }),
          el('div', { class: 'dim', text: [link.rtt != null ? 'Delay ' + link.rtt + ' ms (' + (link.rtt < 120 ? 'great' : link.rtt < 300 ? 'fine' : 'slow') + ')' : '', link.kind ? 'Route: ' + link.kind : '', net.pending.length ? net.pending.length + ' action(s) waiting to send' : 'Everything sent'].filter(Boolean).join(' · ') }),
          el('div', { class: 'row' }, el('button', { class: 'primary', text: '↻ Reconnect now', onclick: () => { joinFails = 0; try { net.conn && net.conn.close(); } catch (e) { } scheduleRejoin(true, true); toast('Reconnecting…'); setTimeout(draw, 1500); } }),
            el('button', { text: '⟳ Refresh my copy of the game', title: 'Ask the DM for a fresh copy of everything', onclick: () => { resyncAt = 0; resync('asked'); toast('Getting a fresh copy from the DM'); } })));
      } else {
        const ps = [...net.conns.values()].filter(c => c.pid);
        wrap.append(el('div', { class: 'ct-big ' + (net.peer && !net.peer.disconnected ? 'ok' : 'bad'), text: net.peer && net.peer.open !== false && !net.peer.disconnected ? 'Hosting · players can join' : 'Hosting · re-joining the meeting server (players already in keep playing)' }));
        if (!ps.length) wrap.append(el('p', { class: 'dim', text: 'No players connected yet.' }));
        for (const c of ps) { const quiet = Math.round((Date.now() - (c.lastHeard || 0)) / 1000);
          wrap.append(el('div', { class: 'ct-row' }, el('span', { class: 'dot ' + (quiet > 9 ? 'warn' : 'on') }), el('b', { text: playerName(c.pid) }), el('span', { class: 'dim grow', text: [c.rtt != null ? c.rtt + ' ms' : '', c.kind || '', c.web ? 'browser' : 'app', quiet > 9 ? 'silent for ' + quiet + ' s' : ''].filter(Boolean).join(' · ') }),
            el('button', { class: 'small ghost', text: 'Resend game', title: 'Send this player a fresh copy of everything', onclick: () => { welcome(c, 'state'); toast('Sent ' + playerName(c.pid) + ' a fresh copy'); } }))); }
        wrap.append(el('div', { class: 'row' }, el('button', { text: '↻ Restart hosting', title: 'Players reconnect by themselves within a few seconds', onclick: () => { try { net.peer && net.peer.destroy(); } catch (e) { } net.conns.clear(); broadcastPresence(); startHostPeer(); setTimeout(draw, 2000); } })));
      }
      const res = el('div', { class: 'ct-test' });
      const turn = LS.get('tf-turn', {}) || {};
      const url = el('input', { class: 'grow', placeholder: 'turn:relay.example.com:3478', value: turn.url || '' }), user = el('input', { placeholder: 'username', value: turn.user || '', style: 'width:120px' }), pass = el('input', { type: 'password', placeholder: 'password', value: turn.pass || '', style: 'width:120px' });
      wrap.append(el('div', { class: 'tm-sec' }, el('div', { class: 'tm-h', text: 'Test this network' }), el('button', { text: '🩺 Run the connection test', onclick: () => testNetwork(res) }), res),
        el('details', { class: 'ms-adv' }, el('summary', { text: 'Your own relay server (for networks that block everything else)' }),
          el('p', { class: 'dim', style: 'font-size:.8rem', text: 'Only needed if the test above shows ✗ for both direct and relay. A TURN server from any provider works (some have free tiers). Saved on this computer only; one side having it is usually enough. Takes effect when you next connect.' }),
          el('div', { class: 'row' }, url), el('div', { class: 'row' }, user, pass, el('div', { class: 'grow' }),
            el('button', { class: 'small ghost', text: 'Clear', onclick: () => { LS.set('tf-turn', null); toast('Removed your relay server'); draw(); } }),
            el('button', { class: 'small primary', text: 'Save', onclick: () => { if (url.value.trim() && !/^turns?:/.test(url.value.trim())) return toast('The address should start with turn: or turns:', true); LS.set('tf-turn', { url: url.value.trim(), user: user.value.trim(), pass: pass.value }); toast('Relay server saved. Reconnect to use it.'); } }))),
        el('div', { class: 'dim', style: 'font-size:.78rem', text: 'How it works: the apps meet through a free public server, then talk directly to each other. Nothing about your game is stored on that server. If a direct link isn\'t possible, the traffic goes through a relay server instead. If the link drops, the app reconnects by itself and sends anything you did in the meantime.' }));
    };
    draw();
    const iv = setInterval(() => { if (!document.body.contains(wrap)) return clearInterval(iv); if (!wrap.contains(document.activeElement)) draw(); }, 3000);
  }
  // ================= SPEED & MOVEMENT =================
  function speedSummary(sh, t) {
    const E = ED(), list = N.speedList(sh, E, t ? t.conds : null);
    const fx = N.SPEED_FX.filter(f => (sh.speedFx || []).includes(f.k)).map(f => f.name + ' ' + f.tag);
    if (sh.speedBonus) fx.push((sh.speedBonus > 0 ? '+' : '') + sh.speedBonus + ' ft');
    return { main: list[0][1] + ' ft', rest: list.slice(1).map(([k, v]) => k + ' ' + v).join(' · ') + (sh.speeds && sh.speeds.hover ? ' (hover)' : ''), fx: fx.join(', ') };
  }
  // change a character's speeds, quick effects (Haste, Slow…) and how its token is moving
  function openSpeed(sheetId, tokRef) {
    const live = S.sheets[sheetId]; if (!live) return;
    const canEd = canEditSheet(live); const E = ED();
    const d = { speed: live.speed, speeds: Object.assign({ fly: 0, swim: 0, climb: 0, burrow: 0, hover: false }, live.speeds || {}), speedFx: (live.speedFx || []).slice(), speedBonus: live.speedBonus || 0 };
    const m = layer('🏃 Speed: ' + live.name);
    const tokOf = () => { if (tokRef) { const mm = S.maps[tokRef.mapId]; return mm && mm.tokens[tokRef.id]; } const am = activeMap(); return am && Object.values(am.tokens).find(x => x.sheetId === sheetId); };
    const tokMap = () => tokRef ? tokRef.mapId : activeMap() && activeMap().id;
    const preview = el('div', { class: 'sp-big' });
    const modeRow = el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' });
    const draft = () => Object.assign({}, live, d);
    const redraw = () => {
      const t = tokOf(); const sh = draft();
      preview.textContent = ''; for (const [k, label, ic] of N.MOVE_MODES) { const base = N.baseSpeed(sh, k); if (k !== 'walk' && !(d.speeds[k] > 0)) continue; const now = N.speedOf(sh, E, k, t ? t.conds : null);
        preview.append(el('div', { class: 'sp-card' + (t && (t.move || 'walk') === k ? ' on' : '') }, el('div', { class: 'sp-ic', text: ic }), el('div', { class: 'sp-v', text: now + ' ft' }), el('div', { class: 'dim', style: 'font-size:.72rem', text: label + (now !== base ? ' (normally ' + base + ')' : '') }))); }
      modeRow.textContent = '';
      if (t && canMoveToken(t)) for (const [k, label, ic] of N.MOVE_MODES) { const v = N.speedOf(sh, E, k, t.conds); const has = k === 'walk' || d.speeds[k] > 0 || k === 'swim' || k === 'climb';
        if (!has) continue; modeRow.append(el('button', { class: 'small' + ((t.move || 'walk') === k ? ' primary' : ''), text: ic + ' ' + label + ' ' + v + ' ft' + (k !== 'walk' && !(d.speeds[k] > 0) ? ' (slow)' : ''), title: k !== 'walk' && !(d.speeds[k] > 0) ? 'No ' + k + ' speed: every foot costs double' : '', onclick: () => { request({ type: 'token.update', mapId: tokMap(), id: t.id, patch: { move: k } }); setTimeout(redraw, 60); } })); }
      const stop = t && (t.conds || []).filter(c => ['grappled', 'restrained', 'paralyzed', 'petrified', 'stunned', 'unconscious', 'prone', 'hasted'].includes(c));
      note.textContent = stop && stop.length ? 'Token markers that change speed: ' + stop.join(', ') + (stop.some(c => c !== 'prone' && c !== 'hasted') ? ' (speed 0)' : '') + (stop.includes('prone') ? ' (prone: crawling, half speed)' : '') + (stop.includes('hasted') ? ' (hasted: double)' : '') : '';
      fxBtns.forEach(([b, f]) => b.classList.toggle('primary', d.speedFx.includes(f.k))); bonusV.textContent = (d.speedBonus > 0 ? '+' : '') + d.speedBonus + ' ft';
      for (const [k, i] of Object.entries(ins)) if (document.activeElement !== i) i.value = k === 'walk' ? d.speed : d.speeds[k];
    };
    const note = el('div', { class: 'dim', style: 'font-size:.8rem' });
    const ins = {}; const numRow = (k, label, ic) => { const i = el('input', { type: 'number', min: 0, max: 500, step: 5, disabled: !canEd, style: 'width:70px', oninput: e => { const v = Math.max(0, Math.min(500, Number(e.target.value) || 0)); if (k === 'walk') d.speed = v; else d.speeds[k] = v; redraw(); } }); ins[k] = i;
      const bump = n => () => { if (k === 'walk') d.speed = Math.max(0, d.speed + n); else d.speeds[k] = Math.max(0, d.speeds[k] + n); redraw(); };
      return el('div', { class: 'row sp-row' }, el('span', { class: 'sp-l', text: ic + ' ' + label }), canEd ? el('button', { class: 'small ghost', text: '−5', onclick: bump(-5) }) : null, i, canEd ? el('button', { class: 'small ghost', text: '+5', onclick: bump(5) }) : null, el('span', { class: 'dim', text: 'ft' + (k === 'walk' ? '' : ' (0 = none)') })); };
    const fxBtns = N.SPEED_FX.map(f => [el('button', { class: 'small sp-fx', text: f.name + ' ' + f.tag, disabled: !canEd, onclick: () => { const i = d.speedFx.indexOf(f.k); if (i >= 0) d.speedFx.splice(i, 1); else d.speedFx.push(f.k); redraw(); } }), f]);
    const bonusV = el('b', { style: 'min-width:60px;text-align:center' });
    const hover = el('input', { type: 'checkbox', checked: !!d.speeds.hover, disabled: !canEd, onchange: e => { d.speeds.hover = e.target.checked; redraw(); } });
    const save = () => {
      const fresh = N.clone(S.sheets[sheetId]); if (!fresh) return closeLayer(); Object.assign(fresh, { speed: d.speed, speeds: d.speeds, speedFx: d.speedFx, speedBonus: d.speedBonus });
      if (openSheet && openSheet.id === sheetId) { Object.assign(openSheet, { speed: d.speed, speeds: N.clone(d.speeds), speedFx: d.speedFx.slice(), speedBonus: d.speedBonus }); }
      request({ type: 'sheet.upsert', sheet: fresh }); closeLayer(); toast('Speed saved: ' + N.speedOf(fresh, E) + ' ft'); if (openSheet && openSheet.id === sheetId) renderSheetModal(false);
    };
    m.append(preview, note,
      tokOf() && canMoveToken(tokOf()) ? el('div', { class: 'tm-sec' }, el('div', { class: 'tm-h', text: 'How is the token moving right now?' }), modeRow, el('div', { class: 'dim', style: 'font-size:.75rem', text: 'The map ruler and combat movement use this speed. Dash adds it again.' })) : null,
      el('div', { class: 'tm-sec' }, el('div', { class: 'tm-h', text: 'Speeds' }), ...N.MOVE_MODES.map(([k, l, ic]) => numRow(k, l, ic)),
        el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' }, el('span', { class: 'dim', text: 'Walking:' }), ...[25, 30, 35, 40].map(v => el('button', { class: 'small ghost', text: v + ' ft', disabled: !canEd, onclick: () => { d.speed = v; redraw(); } })), el('label', { class: 'row', style: 'margin-left:auto' }, hover, 'Can hover'))),
      el('div', { class: 'tm-sec' }, el('div', { class: 'tm-h', text: 'Right now (spells, items, load)' }), el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' }, ...fxBtns.map(x => x[0])),
        el('div', { class: 'row' }, el('span', { class: 'dim grow', text: 'Other bonus or penalty' }), el('button', { class: 'small ghost', text: '−5', disabled: !canEd, onclick: () => { d.speedBonus -= 5; redraw(); } }), bonusV, el('button', { class: 'small ghost', text: '+5', disabled: !canEd, onclick: () => { d.speedBonus += 5; redraw(); } }),
          el('button', { class: 'small ghost', text: 'Clear', disabled: !canEd, onclick: () => { d.speedBonus = 0; d.speedFx = []; redraw(); } }))),
      canEd ? el('div', { class: 'row', style: 'margin-top:8px' }, el('div', { class: 'grow' }), el('button', { class: 'ghost', text: 'Cancel', onclick: closeLayer }), el('button', { class: 'primary', text: '💾 Save speed', onclick: save }))
        : el('div', { class: 'dim', text: 'Only the owner or the DM can change these.' }));
    redraw();
  }
  function renderTokenHud() {
    const hud = $('#tokenhud'); if (!hud) return;
    const m = S && activeMap(); const t = m && selected && m.tokens[selected];
    if (!t || !canMoveToken(t)) { hud.classList.add('hidden'); return; }
    if (hud.contains(document.activeElement) && document.activeElement.type === 'range') return;
    hud.classList.remove('hidden'); hud.textContent = '';
    const sh = t.sheetId && S.sheets[t.sheetId];
    hud.append(el('span', { class: 'tn', text: t.name || (sh && sh.name) || 'Token' }), el('span', { class: 'dim', text: 'Size' }),
      el('button', { class: 'small', text: '−', title: 'Smaller', onclick: () => setTokenSize(t, t.size - (t.size <= 1 ? 0.25 : 1)) }),
      el('span', { class: 'sz', text: (t.size % 1 ? t.size : t.size) + (t.size === 1 ? ' sq' : ' sq') }),
      el('button', { class: 'small', text: '+', title: 'Bigger', onclick: () => setTokenSize(t, t.size + (t.size < 1 ? 0.25 : 1)) }),
      el('input', { type: 'range', min: 0.25, max: 10, step: 0.25, value: t.size, title: 'Drag to resize', oninput: e => { t.size = Number(e.target.value); draw(); hud.querySelector('.sz').textContent = t.size + ' sq'; }, onchange: e => setTokenSize(t, Number(e.target.value)) }),
      ...SIZE_PRESETS.map(([v, l]) => el('button', { class: 'small' + (t.size === v ? ' primary' : ' ghost'), text: l, title: v + ' square' + (v === 1 ? '' : 's') + ' wide', onclick: () => setTokenSize(t, v) })),
      ...(sh ? [el('span', { class: 'dim', text: 'Moving' }), ...N.MOVE_MODES.filter(([k]) => k === 'walk' || (sh.speeds && sh.speeds[k] > 0) || (t.move || 'walk') === k).map(([k, l, ic]) => el('button', { class: 'small' + ((t.move || 'walk') === k ? ' primary' : ' ghost'), text: ic + ' ' + N.speedOf(sh, ED(), k, t.conds), title: l + ' speed (ft)', onclick: () => request({ type: 'token.update', mapId: m.id, id: t.id, patch: { move: k } }) })),
        el('button', { class: 'small ghost', text: '🏃…', title: 'Change speeds, Haste, Slow, swimming, climbing…', onclick: () => openSpeed(sh.id, { mapId: m.id, id: t.id }) })] : []),
      ...(t.effects || []).map(ef => el('button', { class: 'small fx-chip' + (ef.conc ? ' conc' : ''), title: 'End ' + ef.name, text: (ef.icon || '✨') + ' ' + ef.name + (ef.rounds ? ' ' + ef.left : '') + ' ✕', onclick: () => request({ type: 'effect.remove', mapId: m.id, id: t.id, effectId: ef.id }) })),
      ...(t.elev ? [el('span', { class: 'badge b-vis', text: (t.elev > 0 ? '↑' : '↓') + Math.abs(t.elev) + ' ft' })] : []),
      el('button', { class: 'small ghost', text: '✕', title: 'Deselect', onclick: () => { selected = null; draw(); renderTokenHud(); } }));
  }
  function openTokenSize(t) {
    const m = modal('Token size: ' + (t.name || 'token'));
    const val = el('div', { style: 'font-family:var(--display);font-size:2rem;color:var(--p);text-align:center', text: t.size + ' squares' });
    const r = el('input', { type: 'range', min: 0.25, max: 10, step: 0.25, value: t.size, style: 'width:100%', oninput: e => { t.size = Number(e.target.value); val.textContent = t.size + ' squares'; draw(); } });
    m.append(val, r, el('div', { class: 'row', style: 'flex-wrap:wrap;margin:10px 0' }, ...[[0.5, 'Tiny ½'], [1, 'Medium 1'], [2, 'Large 2'], [3, 'Huge 3'], [4, 'Gargantuan 4'], [6, 'Colossal 6']].map(([v, l]) => el('button', { class: 'small', text: l, onclick: () => { r.value = v; r.oninput({ target: r }); } }))),
      el('p', { class: 'dim', style: 'font-size:.8rem', text: 'Size is how many squares wide the token is: Tiny ½, Small/Medium 1, Large 2, Huge 3, Gargantuan 4 (on a 5-foot grid).' }),
      el('div', { class: 'row' }, el('div', { class: 'grow' }), el('button', { class: 'primary', text: 'Done', onclick: () => { setTokenSize(t, t.size); closeModal(); } })));
  }

  // resources bar above the chat: spell slots, limited-use features and ammunition for your active character
  // the characters you control, your own player characters first (the DM's monsters come after)
  function mySheets() { return Object.values(S.sheets).filter(x => canEditSheet(x)).sort((a, b) => ((b.ownerId === me.id) - (a.ownerId === me.id)) || ((a.kind === 'monster') - (b.kind === 'monster')) || a.name.localeCompare(b.name)); }
  function ammoSheet() {
    if (!S) return null;
    const mine = mySheets(); if (!mine.length) return null;
    let cur = S.sheets[LS.get('tf-active-sheet-' + S.id, '')]; if (!cur || !canEditSheet(cur)) cur = mine[0];
    return cur;
  }
  let ammoOpen = LS.get('tf-ammo-open', true);
  function renderAmmoBar() {
    const bar = $('#ammobar'); if (!bar) return;
    const sh = ammoSheet();
    const slots = sh ? [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(l => sh.spellcasting.slots[l].max > 0) : [];
    const ammo = sh ? sh.attacks.map((a, i) => [a, i]).filter(([a]) => a.ammo !== '' && a.ammo !== undefined) : [];
    if (!sh || (!slots.length && !sh.resources.length && !ammo.length && !sh.spellcasting.pact.max)) { bar.classList.add('hidden'); return; }
    bar.classList.remove('hidden'); bar.textContent = '';
    const save = s2 => request({ type: 'sheet.upsert', sheet: s2 });
    bar.append(el('div', { class: 'row', style: 'cursor:pointer', onclick: () => { ammoOpen = !ammoOpen; LS.set('tf-ammo-open', ammoOpen); renderAmmoBar(); } },
      el('span', { class: 'section-h grow', style: 'margin:0', text: (ammoOpen ? '▾ ' : '▸ ') + sh.name + ' · ' + sh.hp.cur + '/' + N.hpMax(sh, ED()) + ' HP' + (sh.hp.temp ? ' +' + sh.hp.temp : '') }),
      ammoOpen ? null : el('span', { class: 'dim', style: 'font-size:.75rem', text: slots.map(l => 'L' + l + ' ' + (sh.spellcasting.slots[l].max - sh.spellcasting.slots[l].used)).join(' ') })));
    if (!ammoOpen) return;
    if (slots.length || sh.spellcasting.pact.max) bar.append(el('div', { class: 'row resrow', style: 'flex-wrap:wrap;gap:6px' }, el('span', { class: 'dim', text: 'Slots' }),
      ...slots.map(l => { const sl = sh.spellcasting.slots[l]; return el('span', { class: 'slotchip' }, 'L' + l + ' ', ...Array.from({ length: sl.max }, (_, k) => el('i', { class: k < sl.max - sl.used ? 'f' : '', onclick: () => { const s2 = N.clone(sh); const x = s2.spellcasting.slots[l]; x.used = k < x.max - x.used ? x.used + 1 : Math.max(0, x.used - 1); save(s2); } }))); }),
      sh.spellcasting.pact.max ? el('span', { class: 'slotchip' }, 'Pact L' + sh.spellcasting.pact.level + ' ', ...Array.from({ length: sh.spellcasting.pact.max }, (_, k) => el('i', { class: k < sh.spellcasting.pact.max - sh.spellcasting.pact.used ? 'f' : '', onclick: () => { const s2 = N.clone(sh); const x = s2.spellcasting.pact; x.used = k < x.max - x.used ? x.used + 1 : Math.max(0, x.used - 1); save(s2); } }))) : null));
    for (const [r, i] of sh.resources.map((r, i) => [r, i])) bar.append(el('div', { class: 'row resrow' }, el('span', { class: 'grow', text: r.name }),
      el('button', { class: 'small', text: '−', onclick: () => { const s2 = N.clone(sh); s2.resources[i].cur = Math.max(0, r.cur - 1); save(s2); } }), el('b', { text: r.cur + '/' + r.max }),
      el('button', { class: 'small', text: '+', onclick: () => { const s2 = N.clone(sh); s2.resources[i].cur = Math.min(r.max, r.cur + 1); save(s2); } })));
    for (const [a, i] of ammo) bar.append(el('div', { class: 'row resrow' }, el('span', { class: 'grow', text: '🏹 ' + a.name + ' ammo' }),
      el('button', { class: 'small', text: '−', onclick: () => { const s2 = N.clone(sh); s2.attacks[i].ammo = Math.max(0, Number(a.ammo) - 1); save(s2); } }), el('b', { class: Number(a.ammo) === 0 ? 'empty' : '', text: String(a.ammo) }),
      el('button', { class: 'small', text: '+', onclick: () => { const s2 = N.clone(sh); s2.attacks[i].ammo = Number(a.ammo) + 1; save(s2); } }),
      el('button', { class: 'small pink', text: '🎯', title: 'Attack your target with this', onclick: () => openAttack(i) })));
  }

  // ================= TARGETING & ATTACKS =================
  let targetId = null;
  function myTokenOnMap() {
    const m = activeMap(); const sh = ammoSheet(); if (!m || !sh) return null;
    return Object.values(m.tokens).find(t => t.sheetId === sh.id) || null;
  }
  function setTarget(t) { targetId = t ? t.id : null; draw(); renderAmmoBar(); if (t) toast('🎯 Target: ' + (t.name || (S.sheets[t.sheetId] && S.sheets[t.sheetId].name) || 'token')); }
  function drawTargeting(m, v) {
    const t = targetId && m.tokens[targetId]; if (!t || (t.hidden && !isGM())) return;
    const g = m.grid.size, p = t.size * g, cx = t.x + p / 2, cy = t.y + p / 2, r = p / 2 + 6 / v.z;
    ctx.save(); ctx.strokeStyle = '#ff3344'; ctx.lineWidth = 2.5 / v.z; ctx.shadowColor = '#ff3344'; ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    for (const a of [0, 1, 2, 3]) { const ang = a * Math.PI / 2; ctx.beginPath(); ctx.moveTo(cx + Math.cos(ang) * (r - 8 / v.z), cy + Math.sin(ang) * (r - 8 / v.z)); ctx.lineTo(cx + Math.cos(ang) * (r + 10 / v.z), cy + Math.sin(ang) * (r + 10 / v.z)); ctx.stroke(); }
    const mine = myTokenOnMap();
    if (mine && mine.id !== t.id) {
      const q = mine.size * g, x1 = mine.x + q / 2, y1 = mine.y + q / 2; const dist = N.tokenDistance(m, mine, t);
      ctx.setLineDash([6 / v.z, 6 / v.z]); ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(cx, cy); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; ctx.shadowBlur = 0;
      const label = '🎯 ' + dist + ' ft'; ctx.font = 'bold ' + (14 / v.z) + 'px ' + mapFont(); const tw = ctx.measureText(label).width;
      const lx = (x1 + cx) / 2 - tw / 2, ly = (y1 + cy) / 2 - 8 / v.z;
      ctx.fillStyle = '#000d'; ctx.fillRect(lx - 4 / v.z, ly - 14 / v.z, tw + 8 / v.z, 19 / v.z); ctx.fillStyle = '#ff3344'; ctx.fillText(label, lx, ly);
    }
    ctx.restore();
  }
  function openAttack(choice) {
    const m = activeMap(); if (!m) return toast('Put up a map first', true);
    const sh = ammoSheet(); if (!sh) return toast('Make a character first', true);
    const me2 = myTokenOnMap(); if (!me2) return toast('Place ' + sh.name + ' on the map first (Sheets → Place)', true);
    const tgt = targetId && m.tokens[targetId];
    if (!tgt || tgt.id === me2.id) return toast('Pick a target first: use the 🎯 tool, or right-click a token → Target', true);
    const tsh = tgt.sheetId && S.sheets[tgt.sheetId]; const tName = (tsh && tsh.name) || tgt.name || 'target';
    const dist = N.tokenDistance(m, me2, tgt); const E = ED();
    const mm = modal('🎯 ' + sh.name + ' attacks ' + tName, true);
    const asel = el('select', { class: 'grow' }, ...sh.attacks.map((a, i) => { const inf = N.attackInfo(sh, a, E); return el('option', { value: String(i), text: a.name + ' · ' + sign(inf.hit) + ' · ' + (inf.dmg || '—') + ' ' + (a.type || '') + ' · ' + (a.range || '5') + ' ft' + (a.ammo !== '' && a.ammo !== undefined ? ' · ' + a.ammo + ' ammo' : ''), selected: String(choice) === String(i) }); }),
      el('option', { value: 'unarmed', text: 'Unarmed strike', selected: choice === 'unarmed' }));
    if (choice === undefined && !sh.attacks.length) asel.value = 'unarmed';
    const adv = el('select', null, el('option', { value: '0', text: 'Normal roll' }), el('option', { value: '1', text: 'Advantage' }), el('option', { value: '-1', text: 'Disadvantage' }));
    adv.value = String(advState);
    const cover = el('select', null, el('option', { value: '0', text: 'No cover' }), el('option', { value: '2', text: 'Half cover (+2 AC)' }), el('option', { value: '5', text: 'Three-quarters cover (+5 AC)' }));
    const extra = el('input', { value: '', placeholder: 'e.g. +2 or -1d4', style: 'width:120px', title: 'Anything else the DM says' });
    const draft = N.clone(sh);
    const chips = el('div');
    const preview = el('div', { class: 'mono', style: 'background:var(--field);border:1px solid var(--line);padding:10px;line-height:1.7;white-space:pre-wrap;margin-top:10px' });
    const modsStr = (kind, crit) => activeMods(draft, kind).map(md => crit ? N.critDice(modValue(draft, md)) : modValue(draft, md)).join('');
    const update = () => {
      const a = asel.value === 'unarmed' ? N.UNARMED : draft.attacks[Number(asel.value)]; const inf = N.attackInfo(draft, a, E); const rg = N.parseRange(a.range);
      const lines = ['Distance to ' + tName + ': ' + dist + ' ft'];
      if (rg.melee) lines.push(dist > rg.normal ? '⚠ Too far: ' + a.name + ' reaches ' + rg.normal + ' ft. Move closer first.' : 'In reach (' + rg.normal + ' ft)');
      else lines.push(dist > rg.long ? '⚠ OUT OF RANGE (max ' + rg.long + ' ft)' : dist > rg.normal ? 'Long range: disadvantage (' + rg.normal + '/' + rg.long + ' ft)' : 'In range (' + rg.normal + '/' + rg.long + ' ft)');
      const tog = modsStr('hit');
      lines.push('Your roll: ' + N.d20(Number(adv.value)) + ' ' + sign(inf.hit) + (tog ? ' ' + tog + ' (toggles)' : '') + (extra.value ? ' ' + extra.value : ''));
      lines.push('Damage on a hit: ' + (inf.dmg || '—') + ' ' + (a.type || '') + (modsStr('dmg') ? ' ' + modsStr('dmg') + ' (toggles)' : '') + ' · natural ' + (a.critOn || 20) + (a.critOn && a.critOn < 20 ? '–20' : '') + ' doubles the dice');
      if (E === '2024' && a.mastery) lines.push('Weapon mastery: ' + a.mastery);
      if (tsh) lines.push(tName + ': AC ' + tsh.ac + (Number(cover.value) ? ' + ' + cover.value + ' cover' : '') + (tsh.resist ? ' · resists ' + tsh.resist : '') + (tsh.immune ? ' · immune ' + tsh.immune : '') + (tsh.vuln ? ' · vulnerable ' + tsh.vuln : ''));
      else if (tgt.sheetId) lines.push(tName + " is the DM's creature: its AC and hit points are worked out by the DM's app.");
      else lines.push(tName + ' has no sheet, so the hit and damage are only reported.');
      preview.textContent = lines.join('\n');
      chips.textContent = ''; chips.append(el('div', { class: 'dim', style: 'font-size:.75rem;margin:6px 0 3px', text: 'Toggles (click to switch on/off):' }), modChips(draft, true, () => { saveSheetNow(draft); update(); }));
    };
    [asel, adv, cover, extra].forEach(x => x.addEventListener('input', update));
    const go = () => {
      const x = (extra.value || '').trim(); if (x && N.cleanModValue(x) === null) return toast('"' + x + '" isn\'t a modifier like +2 or -1d4', true);
      const names = activeMods(draft, 'hit').map(md => md.name + ' ' + modValue(draft, md)).concat(x ? ['DM ' + N.cleanModValue(x)] : []);
      request({ type: 'attack', mapId: m.id, attackerToken: me2.id, targetToken: tgt.id, attack: asel.value, adv: Number(adv.value), cover: Number(cover.value) || 0, hitMod: modsStr('hit') + (x ? N.cleanModValue(x) : ''), dmgMod: modsStr('dmg'), hitNote: names.join(', ') });
      if (!LS.get(ADV_KEY + '-lock', false)) advState = 0;
      closeModal(); if (curTab !== 'chat') flashChat();
    };
    mm.append(el('div', { class: 'col' },
      el('div', { class: 'row' }, el('label', { text: 'Attack' }), asel),
      el('div', { class: 'row', style: 'flex-wrap:wrap' }, el('label', { text: 'Roll' }), adv, el('label', { text: 'Target cover' }), cover, el('label', { text: 'Extra' }), extra)),
      chips, preview,
      el('div', { class: 'row', style: 'margin-top:12px' }, el('div', { class: 'grow' }), el('button', { class: 'ghost', text: 'Cancel', onclick: closeModal }), el('button', { class: 'pink', style: 'padding:10px 22px', text: '⚔ ATTACK', onclick: go })));
    update();
  }
  function combatMsgEl(m) {
    const c = m.combat;
    return el('div', { class: 'msg combat' + (c.hit ? ' hit' : ' miss'), style: '--c:' + (c.hit ? 'var(--red)' : 'var(--dim)') },
      el('span', { class: 'when', text: timeStr(m.ts) }), el('div', { class: 'who', text: '⚔ ' + c.title }),
      el('div', { class: 'total' + (c.crit ? ' nat20' : c.nat1 ? ' nat1' : '') }, c.crit ? 'CRITICAL HIT' : c.hit ? 'HIT' : 'MISS',
        c.hit && c.dmg ? el('span', { class: 'badge b-fail', text: c.dmg + ' DAMAGE' }) : null,
        c.ac !== null && c.ac !== undefined ? el('span', { class: 'badge b-vis', text: c.attack + ' vs AC ' + c.ac }) : el('span', { class: 'badge b-vis', text: 'rolled ' + c.attack }),
        c.nat1 ? el('span', { class: 'badge b-fum', text: 'NAT 1' }) : null),
      el('div', { class: 'brk', style: 'white-space:pre-wrap', text: c.lines.join('\n') }));
  }

  // ================= ANNOUNCEMENTS: push pictures and text to everyone's screen =================
  const canAnnounce = () => !!S && (isGM() || !!(S.settings && S.settings.playerAnnounce));
  // write an announcement (optionally pre-filled when forwarding something)
  function openAnnounce(pre) {
    if (!canAnnounce()) return toast('Only the DM can send announcements in this game', true);
    pre = pre || {};
    const m = modal(pre.forward ? '📣 Forward as an announcement' : '📣 New announcement', true); m.classList.add('announce-compose');
    const title = el('input', { class: 'grow', value: pre.title || '', placeholder: 'Title (optional), e.g. A letter arrives', style: 'font-size:1.1rem' });
    const text = el('textarea', { style: 'width:100%;min-height:150px;line-height:1.5', value: pre.text || '', placeholder: 'What everyone should read. You can also paste or drop pictures here.' });
    let imgs = (pre.imgs || []).slice(0, 8);
    const gal = el('div', { class: 'ann-thumbs' });
    const drawGal = () => { gal.textContent = ''; imgs.forEach((u, i) => gal.append(el('div', { class: 'ann-thumb' }, el('img', { src: u }), el('button', { class: 'small ghost', text: '✕', title: 'Remove', onclick: () => { imgs.splice(i, 1); drawGal(); } })))); if (!imgs.length) gal.append(el('span', { class: 'dim', style: 'font-size:.85rem', text: 'No pictures yet.' })); };
    const addFile = async f => { if (imgs.length >= 8) return toast('Up to 8 pictures per announcement', true); try { const r = await loadImage(f, 1600); imgs.push(r.url); drawGal(); } catch (e) { toast('Could not read that picture', true); } };
    const addFiles = files => { for (const f of files) if (/^image\//.test(f.type)) addFile(f); };
    const pick = () => { const i = el('input', { type: 'file', accept: 'image/*', multiple: true }); i.onchange = () => addFiles(i.files); i.click(); };
    const link = () => askText('Picture link (https://…)', '', u => { if (!/^https:\/\//.test(u)) return toast('Links must start with https://', true); imgs.push(u.trim()); openAnnounce({ title: title.value, text: text.value, imgs, forward: pre.forward }); });
    m.addEventListener('paste', e => { const fs = [...(e.clipboardData && e.clipboardData.files || [])]; if (fs.length) { e.preventDefault(); addFiles(fs); } });
    m.addEventListener('dragover', e => { e.preventDefault(); m.classList.add('drop'); }); m.addEventListener('dragleave', () => m.classList.remove('drop'));
    m.addEventListener('drop', e => { e.preventDefault(); m.classList.remove('drop'); addFiles(e.dataTransfer.files); });
    // who gets it
    const who = el('select', null, el('option', { value: 'all', text: 'Everyone' }), el('option', { value: 'some', text: 'Chosen players…' }));
    const picks = el('div', { class: 'row', style: 'flex-wrap:wrap' }); const chosen = new Set();
    const drawPicks = () => { picks.textContent = ''; if (who.value !== 'some') return; const ps = Object.values(S.players).filter(p => p.id !== me.id); if (!ps.length) picks.append(el('span', { class: 'dim', text: 'Nobody else has joined yet.' }));
      for (const p of ps) picks.append(el('label', { class: 'row', style: 'gap:4px;text-transform:none' }, el('input', { type: 'checkbox', checked: chosen.has(p.id), onchange: e => { e.target.checked ? chosen.add(p.id) : chosen.delete(p.id); } }), p.name + (p.id === S.gmId ? ' (DM)' : ''))); };
    who.onchange = drawPicks; drawGal();
    const send = () => {
      if (!title.value.trim() && !text.value.trim() && !imgs.length) return toast('Add some text or a picture first', true);
      if (who.value === 'some' && !chosen.size) return toast('Tick at least one player', true);
      request({ type: 'announce', announce: { title: title.value.trim(), text: text.value, imgs, from: pre.from || '' }, to: who.value === 'some' ? [...chosen] : null });
      closeModal(); toast('📣 Announcement sent'); if (curTab !== 'chat') flashChat();
    };
    m.append(el('div', { class: 'row', style: 'margin-bottom:8px' }, title), text,
      el('div', { class: 'section-h', text: 'Pictures (up to 8)' }), gal,
      el('div', { class: 'row', style: 'flex-wrap:wrap;margin-top:6px' }, el('button', { class: 'small', text: '🖼 Add pictures…', onclick: pick }), el('button', { class: 'small ghost', text: '🔗 Picture link…', onclick: link }),
        el('span', { class: 'dim', style: 'font-size:.78rem', text: 'or paste (Ctrl+V) / drag pictures onto this box' })),
      pre.from ? el('p', { class: 'dim', style: 'font-size:.8rem', text: 'Forwarded from: ' + pre.from }) : null,
      el('div', { class: 'row', style: 'flex-wrap:wrap;margin-top:12px' }, el('label', { text: 'Send to' }), who), picks,
      isGM() ? el('label', { class: 'row', style: 'margin-top:8px;font-size:.8rem' }, el('input', { type: 'checkbox', checked: !!(S.settings && S.settings.playerAnnounce), onchange: e => request({ type: 'meta', settings: { playerAnnounce: e.target.checked } }) }), 'Let players send announcements too') : null,
      el('div', { class: 'row', style: 'margin-top:12px' }, el('div', { class: 'grow' }), el('button', { class: 'ghost', text: 'Cancel', onclick: closeModal }), el('button', { class: 'pink', style: 'padding:10px 22px', text: '📣 Send', onclick: send })));
    setTimeout(() => (pre.title || pre.text ? text : title).focus(), 0);
  }
  // the pop-up on everyone's screen. Several arriving at once wait in line.
  const annQueue = [];
  function showAnnouncement(msg) {
    if (msg) annQueue.push(msg);
    if ($('#announcePop') || !annQueue.length) return;
    const m = annQueue.shift(); const a = m.announce;
    const close = () => { pop.remove(); showAnnouncement(); };
    const pop = el('div', { id: 'announcePop', class: 'overlay', onclick: e => { if (e.target.id === 'announcePop') close(); } },
      el('div', { class: 'modal frame wide announce-card' },
        el('div', { class: 'ann-head' }, el('span', { class: 'ann-icon', text: '📣' }), el('div', { class: 'grow' }, el('div', { class: 'ann-from', text: (m.name || playerName(m.from)) + (m.to ? ' · just for you' + (m.to.length > 2 ? ' and others' : '') : ' · to everyone') + (a.from ? ' · from ' + a.from : '') }), a.title ? el('h2', { class: 'ann-title', text: a.title }) : null)),
        annBody(a, true),
        el('div', { class: 'row', style: 'margin-top:14px' }, canAnnounce() ? el('button', { class: 'ghost', text: '📣 Forward', onclick: () => { close(); forwardAnnouncement(m); } }) : null, el('div', { class: 'grow' }), el('button', { class: 'primary', style: 'padding:10px 26px', text: 'Got it', onclick: close }))));
    document.body.appendChild(pop);
    playChime();
  }
  function annBody(a, big) {
    const box = el('div', { class: 'ann-body' + (big ? ' big' : '') });
    if (a.imgs && a.imgs.length) box.append(el('div', { class: 'ann-gallery n' + Math.min(a.imgs.length, 4) }, ...a.imgs.map(u => el('img', { src: u, loading: 'lazy', title: 'Click to see it full size', onclick: () => lightbox(u, a.imgs) }))));
    if (a.text) box.append(el('div', { class: 'ann-text', text: a.text }));
    return box;
  }
  function forwardAnnouncement(m) { const a = m.announce; openAnnounce({ title: a.title, text: a.text, imgs: a.imgs, from: a.from || (m.name || playerName(m.from)), forward: true }); }
  function announceMsgEl(m) {
    const a = m.announce;
    return el('div', { class: 'msg announce' + (m.to ? ' priv' : ''), style: '--c:' + playerColor(m.from) },
      el('span', { class: 'when', text: timeStr(m.ts) }), el('div', { class: 'who', text: '📣 ' + (m.name || playerName(m.from)) + (m.to ? ' (to ' + m.to.filter(id => id !== m.from && id !== S.gmId).map(playerName).join(', ') + ')' : '') }),
      a.title ? el('div', { class: 'ann-title small', text: a.title }) : null, annBody(a, false),
      el('div', { class: 'row', style: 'gap:4px;margin-top:4px' }, el('button', { class: 'small ghost', text: 'Show big', onclick: () => showAnnouncement(m) }), canAnnounce() ? el('button', { class: 'small ghost', text: '📣 Forward', onclick: () => forwardAnnouncement(m) }) : null));
  }
  // full-size picture viewer, arrows for the others
  function lightbox(u, all) {
    all = all && all.length ? all : [u]; let i = Math.max(0, all.indexOf(u));
    const img = el('img'); const show = () => { img.src = all[i]; };
    const lb = el('div', { class: 'lightbox', onclick: e => { if (e.target === lb || e.target === img) lb.remove(); } }, img,
      all.length > 1 ? el('button', { class: 'lb-prev', text: '◀', onclick: e => { e.stopPropagation(); i = (i - 1 + all.length) % all.length; show(); } }) : null,
      all.length > 1 ? el('button', { class: 'lb-next', text: '▶', onclick: e => { e.stopPropagation(); i = (i + 1) % all.length; show(); } }) : null,
      canAnnounce() ? el('button', { class: 'lb-fwd pink', text: '📣 Announce this picture', onclick: e => { e.stopPropagation(); lb.remove(); openAnnounce({ imgs: [all[i]], forward: true }); } }) : null);
    show(); document.body.appendChild(lb);
  }
  function playChime() {
    if (vol.mute) return;
    try { const ac = new (window.AudioContext || window.webkitAudioContext)(); const t = ac.currentTime;
      [660, 880].forEach((f, k) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; o.type = 'triangle'; g.gain.setValueAtTime(0.0001, t + k * 0.14); g.gain.exponentialRampToValueAtTime(0.18 * (vol.sfx ?? 0.9), t + k * 0.14 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + k * 0.14 + 0.5); o.connect(g).connect(ac.destination); o.start(t + k * 0.14); o.stop(t + k * 0.14 + 0.55); });
      setTimeout(() => ac.close(), 1200); } catch (e) { }
  }
  // the pictures inside a piece of homebrew markdown
  function imgsIn(md) { return [...String(md || '').matchAll(/!\[[^\]]*\]\((https:\/\/[^)\s]+)\)/g)].map(x => x[1]).slice(0, 8); }
  $('#announceBtn').onclick = () => openAnnounce();
  document.addEventListener('click', e => { const im = e.target.closest && e.target.closest('.brew img'); if (im) { const all = [...im.closest('.brew').querySelectorAll('img')].map(x => x.src); lightbox(im.src, all); } });

  // ================= MY LIBRARY: tokens, NPCs and characters kept on this computer, for every game =================
  // Each item: { id, kind: 'character' | 'npc' | 'token', name, folder, sheet?, look?, savedAt, updatedAt, origin? }
  // look = the token's appearance (picture, colour, size, faces, facing). Nothing here is shared until you add it to a game.
  let vaultCache = null, vaultKind = LS.get('tf-vault-kind', 'all'), vaultQ = '', vaultFolder = LS.get('tf-vault-folder', '');
  const VAULT_KINDS = [['all', 'All'], ['character', 'Characters'], ['npc', 'NPCs & monsters'], ['token', 'Tokens']];
  async function vaultAll() { if (!vaultCache) { try { vaultCache = await DB.all('vault'); } catch (e) { vaultCache = []; } } return vaultCache; }
  async function vaultPut(it) { it.updatedAt = Date.now(); await DB.put(it, 'vault'); vaultCache = null; if (curTab === 'vault') renderVault(); }
  async function vaultDel(id) { await DB.del(id, 'vault'); vaultCache = null; if (curTab === 'vault') renderVault(); }
  function lookOf(t) { return t ? { img: t.img || '', color: t.color, size: t.size, faces: t.faces || [], rot: t.rot || 0, flip: !!t.flip } : null; }
  function tokenFor(sheetId) { for (const m of Object.values(S.maps)) for (const t of Object.values(m.tokens)) if (t.sheetId === sheetId) return t; return null; }
  function thumbOf(it) { return (it.look && it.look.img) || (it.sheet && it.sheet.portrait) || ''; }
  // save a character / NPC sheet (and its token's look). Saving the same one again from the same game updates it.
  async function vaultSaveSheet(sh, asNew, quiet) {
    const all = await vaultAll(); const src = N.clone(sh); const t = tokenFor(sh.id);
    const kind = sh.kind === 'pc' ? 'character' : 'npc';
    let it = !asNew && all.find(x => x.origin && x.origin.sheetId === sh.id && x.origin.game === S.id);
    if (it) { it.sheet = src; it.name = sh.name; if (t) it.look = lookOf(t); it.kind = kind; await vaultPut(it); if (!quiet) toast('📦 Updated "' + sh.name + '" in your library'); return it; }
    it = { id: N.uid(), kind, name: sh.name, folder: quiet ? S.name : (vaultFolder || ''), sheet: src, look: lookOf(t), savedAt: Date.now(), origin: { game: S.id, gameName: S.name, sheetId: sh.id }, auto: !!quiet };
    await vaultPut(it); if (!quiet) toast('📦 Saved "' + sh.name + '" to your library'); return it;
  }
  async function vaultSaveToken(t) {
    const it = { id: N.uid(), kind: 'token', name: t.name || 'Token', folder: vaultFolder || '', look: Object.assign(lookOf(t), { name: t.name || '' }), savedAt: Date.now() };
    await vaultPut(it); toast('📦 Saved token "' + it.name + '" to your library');
  }
  // keep a copy of every character you own in your library automatically (the game itself stays with the DM)
  const autoKeepOn = () => LS.get('tf-auto-keep', true);
  const keepTimers = {};
  function autoKeep(sh) {
    if (!S || !sh || sh.ownerId !== me.id || !autoKeepOn()) return;
    clearTimeout(keepTimers[sh.id]); keepTimers[sh.id] = setTimeout(() => { const cur = S && S.sheets[sh.id]; if (cur && cur.ownerId === me.id) vaultSaveSheet(cur, false, true).catch(() => { }); }, 2500);
  }
  function autoKeepAll() { if (S) for (const sh of Object.values(S.sheets)) autoKeep(sh); }
  // put a library item into the current game
  function vaultUse(it, place) {
    if (!S) return;
    if (it.kind === 'token') {
      if (!isGM()) return toast('Only the DM can place plain tokens. Save a character instead to place it.', true);
      if (!activeMap()) return toast('Show a map first', true);
      placeToken(Object.assign({ name: it.look.name || it.name, color: it.look.color || '#b33a3a', img: it.look.img || '', size: it.look.size || 1 }, { faces: it.look.faces, rot: it.look.rot, flip: it.look.flip }));
      return;
    }
    const sh = N.clone(it.sheet); const id = N.uid(); sh.id = id; sh.updatedAt = Date.now();
    if (isGM()) { sh.ownerId = it.kind === 'character' ? me.id : null; if (it.kind === 'npc' && sh.kind === 'pc') sh.kind = 'npc'; }
    else { sh.ownerId = me.id; sh.kind = 'pc'; }
    const dupes = Object.values(S.sheets).filter(x => x.name === sh.name || x.name.startsWith(sh.name + ' #')).length; if (dupes && it.kind !== 'character') sh.name += ' #' + (dupes + 1);
    request({ type: 'sheet.upsert', sheet: sh });
    toast((it.kind === 'character' ? '🧙 ' : '🐉 ') + sh.name + ' added to this game' + (!isGM() && it.kind === 'npc' ? ' (as a character you control)' : ''));
    if (!place) return;
    if (!activeMap()) return toast('There is no map up yet, so it was only added to Sheets', true);
    // the DM's app keeps our id; a player's sheet gets a new id from the DM, so wait for it to arrive
    const doPlace = sid => placeSheetToken(S.sheets[sid] || Object.assign({}, sh, { id: sid }), Object.assign({ color: (it.look && it.look.color) || (isGM() ? '#b33a3a' : playerColor(me.id)), size: (it.look && it.look.size) || sizeSquares(sh.size), img: (it.look && it.look.img) || sh.portrait || '' }, it.look ? { faces: it.look.faces, rot: it.look.rot, flip: it.look.flip } : {}));
    if (isGM()) return setTimeout(() => doPlace(id), 40);
    let tries = 0; const wait = () => { const f = Object.values(S.sheets).filter(x => x.ownerId === me.id && x.name === sh.name).sort((a, b) => b.updatedAt - a.updatedAt)[0]; if (f) doPlace(f.id); else if (tries++ < 20) setTimeout(wait, 250); }; setTimeout(wait, 250);
  }
  function vaultDownload(items, name) { downloadJSON({ type: 'tf-vault', v: 1, items }, name || 'table-forge-library.json'); }
  function vaultImport() {
    const inp = el('input', { type: 'file', accept: '.json,application/json', multiple: true });
    inp.onchange = async () => {
      let n = 0;
      for (const f of inp.files) {
        try {
          const o = JSON.parse(await f.text());
          const items = o.type === 'tf-vault' ? o.items : o.type === 'tf-character' ? [{ kind: o.sheet.kind === 'pc' ? 'character' : 'npc', name: o.sheet.name, sheet: o.sheet }] : N.importSheets(o).map(sh => ({ kind: sh.kind === 'pc' ? 'character' : 'npc', name: sh.name, sheet: sh }));
          for (const x of items || []) {
            if (!x || !['character', 'npc', 'token'].includes(x.kind)) continue;
            const it = { id: N.uid(), kind: x.kind, name: String(x.name || 'Item').slice(0, 80), folder: String(x.folder || vaultFolder || '').slice(0, 60), savedAt: Date.now() };
            if (x.sheet) it.sheet = N.sanitizeSheet(x.sheet);
            if (x.look) it.look = { img: N.isImg(x.look.img) ? x.look.img : '', color: /^#[0-9a-f]{6}$/i.test(x.look.color) ? x.look.color : '#b33a3a', size: Math.max(0.25, Math.min(10, Number(x.look.size) || 1)), faces: Array.isArray(x.look.faces) ? x.look.faces.filter(fc => fc && N.isImg(fc.img)).slice(0, 8) : [], rot: Number(x.look.rot) || 0, flip: !!x.look.flip, name: String(x.look.name || '').slice(0, 60) };
            if (it.kind !== 'token' && !it.sheet) continue; if (it.kind === 'token' && !it.look) continue;
            await DB.put(Object.assign(it, { updatedAt: Date.now() }), 'vault'); n++;
          }
        } catch (e) { toast(f.name + ": that isn't a Table Forge library or character file", true); }
      }
      vaultCache = null; renderVault(); if (n) toast('📦 Added ' + n + ' item' + (n === 1 ? '' : 's') + ' to your library');
    };
    inp.click();
  }
  async function renderVault() {
    const box = $('#vaultPane'); if (!box) return;
    const all = await vaultAll(); box.textContent = '';
    const folders = [...new Set(all.map(x => x.folder || '').filter(Boolean))].sort();
    if (vaultFolder && !folders.includes(vaultFolder)) vaultFolder = '';
    box.append(el('div', { class: 'dim', style: 'font-size:.8rem;margin-bottom:6px', text: 'Your own library on this computer: tokens, NPCs and characters you can bring into any game. Only you can see it.' }),
      el('label', { class: 'row', style: 'font-size:.8rem;margin-bottom:6px' }, el('input', { type: 'checkbox', checked: autoKeepOn(), onchange: e => { LS.set('tf-auto-keep', e.target.checked); if (e.target.checked) autoKeepAll(); } }), 'Keep a copy of my characters here automatically (in a folder named after the game)'),
      el('details', { style: 'font-size:.78rem;margin-bottom:8px' }, el('summary', { class: 'dim', text: 'What is stored where?' }), el('div', { class: 'dim', style: 'line-height:1.5;padding:4px 0', text: (isGM() ? 'You are the DM: ' : '') + 'The game itself (maps, tokens, every character, journal, music, homebrew, chat) is stored only on the DM\'s computer. Players\' apps only hold it while they are playing. A player\'s computer keeps just: the list of games they joined, their private notepad, the places they have seen in fog, their settings and look, the core rules and books they added, and this Library (their own characters and tokens).' })));
    const q = el('input', { class: 'grow', placeholder: 'Search your library', value: vaultQ, oninput: e => { vaultQ = e.target.value; drawList(); } });
    box.append(el('button', { class: 'pink', style: 'width:100%;margin-bottom:6px', text: '🪙 Make a new token…', title: 'Make a token picture and keep it here', onclick: () => openTokenMaker(url => { const nm = prompt('Name for this token', 'Token') || 'Token'; vaultPut({ id: N.uid(), kind: 'token', name: nm.slice(0, 60), folder: vaultFolder || '', look: { img: url, color: '#b33a3a', size: 1, faces: [], rot: 0, flip: false, name: nm.slice(0, 60) }, savedAt: Date.now() }).then(() => toast('📦 Token saved to your library')); }, { keep: false, saveLabel: '✓ Save to my library' }) }));
    box.append(el('div', { class: 'row' }, q, el('button', { class: 'small', text: '⇩ Import', title: 'Load a library file, or a character file', onclick: vaultImport }), el('button', { class: 'small ghost', text: '⇧ Export', title: 'Save your whole library (or this folder) as a file: move it to another computer or share it', onclick: () => { const items = all.filter(x => !vaultFolder || x.folder === vaultFolder); if (!items.length) return toast('Nothing to export yet', true); vaultDownload(items, 'table-forge-library' + (vaultFolder ? '-' + vaultFolder.replace(/[^\w-]+/g, '_') : '') + '.json'); } })),
      el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' }, ...VAULT_KINDS.map(([k, l]) => el('button', { class: 'small' + (vaultKind === k ? ' primary' : ' ghost'), text: l + ' (' + (k === 'all' ? all.length : all.filter(x => x.kind === k).length) + ')', onclick: () => { vaultKind = k; LS.set('tf-vault-kind', k); renderVault(); } }))),
      el('div', { class: 'row' }, el('span', { class: 'dim', text: 'Folder' }), el('select', { class: 'grow', onchange: e => { vaultFolder = e.target.value; LS.set('tf-vault-folder', vaultFolder); renderVault(); } }, el('option', { value: '', text: 'All folders' }), ...folders.map(f => el('option', { value: f, text: f, selected: vaultFolder === f }))),
        el('button', { class: 'small ghost', text: '+ Folder', onclick: () => askText('New folder name (e.g. Curse of Strahd, My PCs, Undead)', '', n => { n = n.trim().slice(0, 60); if (!n) return; vaultFolder = n; LS.set('tf-vault-folder', n); renderVault(); toast('Folder "' + n + '": things you save now go into it'); }) })));
    // quick save from this game
    if (S) {
      const mine = Object.values(S.sheets).filter(x => canEditSheet(x));
      box.append(el('div', { class: 'section-h', text: 'Save from this game' }),
        el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' },
          el('select', { class: 'grow', id: 'vaultPick' }, ...(mine.length ? mine.map(x => el('option', { value: x.id, text: x.name + (x.kind === 'pc' ? '' : ' (' + (x.kind === 'monster' ? 'monster' : 'NPC') + ')') })) : [el('option', { value: '', text: 'No characters here yet' })])),
          el('button', { class: 'small primary', text: '📦 Save', disabled: !mine.length, onclick: () => { const sh = S.sheets[$('#vaultPick').value]; if (sh) vaultSaveSheet(sh); } }),
          mine.filter(x => x.ownerId === me.id).length > 1 ? el('button', { class: 'small ghost', text: 'Save all mine', onclick: async () => { for (const sh of Object.values(S.sheets).filter(x => x.ownerId === me.id)) await vaultSaveSheet(sh); } }) : null),
        el('div', { class: 'dim', style: 'font-size:.75rem', text: 'Tip: right-click a token → "Save token to my library". Saving the same character again updates the saved copy.' + (vaultFolder ? ' New saves go into "' + vaultFolder + '".' : '') }));
    }
    const list = el('div', { class: 'col', style: 'gap:4px;margin-top:8px' }); box.append(list);
    const drawList = () => {
      list.textContent = ''; const t = vaultQ.trim().toLowerCase();
      const items = all.filter(x => (vaultKind === 'all' || x.kind === vaultKind) && (!vaultFolder || x.folder === vaultFolder) && (!t || (x.name + ' ' + (x.folder || '') + ' ' + (x.sheet ? [x.sheet.cls, x.sheet.species, x.sheet.ctype].join(' ') : '')).toLowerCase().includes(t)))
        .sort((a, b) => (a.folder || '').localeCompare(b.folder || '') || a.name.localeCompare(b.name));
      if (!items.length) { list.append(el('p', { class: 'dim', text: all.length ? 'Nothing matches.' : 'Your library is empty. Save a character, an NPC or a token and it will be here in every game.' })); return; }
      let lastF = null;
      for (const it of items) {
        if (!vaultFolder && (it.folder || '') !== lastF) { lastF = it.folder || ''; list.append(el('div', { class: 'section-h', style: 'margin:8px 0 2px', text: lastF || 'No folder' })); }
        const th = thumbOf(it); const sh = it.sheet;
        const sub = it.kind === 'token' ? 'Token · size ' + ((it.look && it.look.size) || 1) + (it.look && it.look.faces && it.look.faces.length ? ' · ' + it.look.faces.length + ' faces' : '')
          : sh.kind === 'monster' ? 'Monster · CR ' + (sh.cr || '?') + ' · AC ' + sh.ac + ' · ' + sh.hp.max + ' HP'
          : (it.kind === 'character' ? 'Character' : 'NPC') + ' · ' + [sh.species, sh.cls ? sh.cls + ' ' + sh.level : 'Level ' + sh.level].filter(Boolean).join(' ') + ' · AC ' + sh.ac + ' · ' + sh.hp.max + ' HP';
        const linked = S && sh && it.origin && it.origin.game === S.id && S.sheets[it.origin.sheetId];
        list.append(el('div', { class: 'item vault-item' },
          el('div', { class: 'avatar', style: (th ? 'background-image:url("' + th.replace(/"/g, '%22') + '");' : '') + 'border-color:' + ((it.look && it.look.color) || 'var(--s)') }, th ? '' : (it.kind === 'token' ? '🪙' : (it.name[0] || '?').toUpperCase())),
          el('div', { class: 'grow', style: 'min-width:0' }, el('div', { style: 'font-weight:700', text: it.name }), el('div', { class: 'dim', style: 'font-size:12px', text: sub + (it.origin && it.origin.gameName ? ' · from ' + it.origin.gameName : '') })),
          S && it.kind !== 'token' ? el('button', { class: 'small', text: '+ Add', title: 'Add to this game\'s Sheets', onclick: () => vaultUse(it, false) }) : null,
          S && (it.kind !== 'token' || isGM()) && activeMap() ? el('button', { class: 'small primary', text: it.kind === 'token' ? 'Place' : 'Add & place', onclick: () => vaultUse(it, true) }) : null,
          el('button', { class: 'small ghost', text: '⋯', title: 'More', onclick: e => vaultMenu(it, linked, e) })));
      }
    };
    drawList();
  }
  function vaultMenu(it, linked, e) {
    const items = [];
    if (it.sheet) items.push(['👁 Look at the sheet', () => { if (it.sheet.kind === 'monster') previewMonster(N.clone(it.sheet)); else { const m = modal(it.name, true); const b = el('div', { class: 'brew' }); b.innerHTML = '<p><b>' + N.esc([it.sheet.species, it.sheet.cls && it.sheet.cls + ' ' + it.sheet.level, it.sheet.background].filter(Boolean).join(' · ')) + '</b></p><p>AC ' + it.sheet.ac + ' · HP ' + it.sheet.hp.max + ' · Speed ' + it.sheet.speed + ' ft</p><table><tr>' + N.ABILS.map(a => '<th>' + a + '</th>').join('') + '</tr><tr>' + N.ABILS.map(a => '<td>' + N.abilScore(it.sheet, a) + ' (' + sign(N.abilMod(it.sheet, a)) + ')</td>').join('') + '</tr></table>' + (it.sheet.attacks.length ? '<p><b>Attacks:</b> ' + N.esc(it.sheet.attacks.map(a => a.name).join(', ')) + '</p>' : '') + (it.sheet.spells.length ? '<p><b>Spells:</b> ' + N.esc(it.sheet.spells.map(s => s.name).join(', ')) + '</p>' : '') + (it.sheet.notes ? '<p>' + N.esc(it.sheet.notes.slice(0, 1500)) + '</p>' : ''); m.append(b); } }]);
    if (linked) items.push(['⟳ Update from this game', () => vaultSaveSheet(S.sheets[it.origin.sheetId])]);
    items.push(['✎ Rename…', () => askText('Name', it.name, n => { it.name = n.trim() || it.name; if (it.sheet) it.sheet.name = it.name; if (it.look) it.look.name = it.name; vaultPut(it); })]);
    items.push(['📁 Move to folder…', () => askText('Folder name (leave empty for none)', it.folder || '', n => { it.folder = n.trim().slice(0, 60); vaultPut(it); })]);
    if (it.kind !== 'token') items.push([it.kind === 'character' ? '↔ Make it an NPC' : '↔ Make it a character', () => { it.kind = it.kind === 'character' ? 'npc' : 'character'; if (it.sheet) it.sheet.kind = it.kind === 'character' ? 'pc' : (it.sheet.kind === 'monster' ? 'monster' : 'npc'); vaultPut(it); }]);
    items.push(['🖼 Change token picture…', () => pickImage(256, url => { it.look = Object.assign({ color: '#b33a3a', size: 1, faces: [] }, it.look || {}, { img: url }); vaultPut(it); })]);
    items.push(['⧉ Duplicate', () => { const c = N.clone(it); c.id = N.uid(); c.name += ' (copy)'; if (c.sheet) c.sheet.name = c.name; delete c.origin; c.savedAt = Date.now(); vaultPut(c); }]);
    items.push(['⇧ Download as a file', () => vaultDownload([it], it.name.replace(/[^\w-]+/g, '_') + '.tf-library.json')]);
    items.push(['🗑 Delete', () => askConfirm('Delete "' + it.name + '" from your library?', 'Copies already in games stay.', 'Delete', () => vaultDel(it.id))]);
    closeCtx();
    const box = el('div', { id: 'ctx', style: 'left:' + Math.min(e.clientX, innerWidth - 230) + 'px;top:' + Math.min(e.clientY, innerHeight - items.length * 34 - 10) + 'px' });
    for (const [label, fn] of items) box.appendChild(el('button', { text: label, onclick: () => { closeCtx(); fn(); } }));
    document.body.appendChild(box);
  }
  // pick from the library without leaving the Sheets tab
  async function openVaultPicker() {
    const all = (await vaultAll()).filter(x => x.kind !== 'token');
    const m = modal('📦 Add from my library');
    if (!all.length) { m.append(el('p', { class: 'dim', text: 'Your library is empty. Open a character and click "📦 Save to library", or use the Library tab.' })); return; }
    const q = el('input', { class: 'grow', placeholder: 'Search' }); const list = el('div', { class: 'col', style: 'gap:4px;max-height:60vh;overflow:auto;margin-top:8px' });
    const draw = () => { list.textContent = ''; const t = q.value.trim().toLowerCase(); for (const it of all.filter(x => !t || x.name.toLowerCase().includes(t)).sort((a, b) => a.name.localeCompare(b.name))) list.append(el('div', { class: 'item' }, el('div', { class: 'grow' }, el('b', { text: it.name }), el('div', { class: 'dim', style: 'font-size:12px', text: (it.kind === 'character' ? 'Character' : 'NPC / monster') + (it.folder ? ' · ' + it.folder : '') })),
      el('button', { class: 'small', text: '+ Add', onclick: () => { vaultUse(it, false); closeModal(); } }), activeMap() ? el('button', { class: 'small primary', text: 'Add & place', onclick: () => { closeModal(); vaultUse(it, true); } }) : null)); };
    q.oninput = draw; draw(); m.append(q, list);
  }

  // ================= FOG OF WAR & VISION =================
  // Two kinds: 'manual' (the DM paints darkness and reveals it with rectangles, circles or a brush)
  // and 'vision' (walls block sight, light sources and darkvision decide what each player's characters can see).
  const FOG_MAX = 2048; // fog is drawn on an off-screen canvas this big at most
  const fogC = { mask: null, key: '', vis: null, visKey: '', visData: null, dim: null, explored: {} };
  const ftToPx = (m, ft) => ft / N.sqFt(m) * m.grid.size;
  const fogScale = m => Math.min(1, FOG_MAX / Math.max(m.w, m.h));
  function offscreen(m) { const k = fogScale(m); const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(m.w * k)); c.height = Math.max(1, Math.ceil(m.h * k)); const x = c.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0); return [c, x, k]; }
  function polyPath(x, pts) { x.beginPath(); x.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); x.closePath(); }
  // manual fog: black where it's hidden
  function manualMask(m) {
    const f = m.fog; const key = m.id + '|' + m.w + 'x' + m.h + '|' + f.startDark + '|' + f.shapes.length + '|' + JSON.stringify(f.shapes[f.shapes.length - 1] || 0);
    if (fogC.key === key && fogC.mask) return fogC.mask;
    const [c, x] = offscreen(m);
    if (f.startDark) { x.fillStyle = '#000'; x.fillRect(0, 0, m.w, m.h); }
    for (const sh of f.shapes) {
      x.globalCompositeOperation = sh.hide ? 'source-over' : 'destination-out'; x.fillStyle = '#000';
      if (sh.k === 'rect') x.fillRect(sh.pts[0], sh.pts[1], sh.pts[2], sh.pts[3]);
      else if (sh.k === 'circle') { x.beginPath(); x.arc(sh.pts[0], sh.pts[1], Math.abs(sh.pts[2]), 0, Math.PI * 2); x.fill(); }
      else { polyPath(x, sh.pts); x.fill(); }
    }
    x.globalCompositeOperation = 'source-over';
    fogC.mask = c; fogC.key = key; fogC.maskData = null; return c;
  }
  // who this person sees through on this map
  function viewers(m, asPlayers) {
    const toks = Object.values(m.tokens);
    if (asPlayers) return toks.filter(t => t.ownerId);
    if (m.fog.shared) return toks.filter(t => t.ownerId);
    return toks.filter(t => t.ownerId === me.id);
  }
  const centre = (m, t) => { const h = t.size * m.grid.size / 2; return [t.x + h, t.y + h]; };
  // vision: white where the viewers can see now; 'dim' = seen, but only in dim light or by darkvision
  function visionMasks(m, asPlayers, live) {
    const f = m.fog; const vs = viewers(m, asPlayers); const lights = Object.values(m.tokens).filter(t => t.light);
    const pos = t => { const d = live && drag && drag.id === t.id ? (q => [q.x, q.y])(snapTok(m, drag.x, drag.y, t)) : [t.x, t.y]; return d; };
    const key = [m.id, m.w, m.h, f.light, asPlayers, m.walls.length, m.walls.filter(w => w.door && w.open).map(w => w.id).join(','), m.walls.length ? m.walls[m.walls.length - 1].id : '',
      vs.map(t => t.id + ':' + pos(t) + ':' + t.size + ':' + JSON.stringify(t.vision || 0) + ':' + darkFt(m, t)).join(';'), lights.map(t => t.id + ':' + pos(t) + ':' + t.light.bright + '/' + t.light.dim).join(';')].join('|');
    if (fogC.visKey === key && fogC.vis) return fogC;
    const [vis, vx] = offscreen(m), [lit, lx] = offscreen(m), [bri, bx] = offscreen(m);
    const big = Math.hypot(m.w, m.h) * 1.5;
    const losCache = new Map(); const los = (t) => { const [px, py] = pos(t); const h = t.size * m.grid.size / 2; const k = (px + h) + ',' + (py + h); if (!losCache.has(k)) losCache.set(k, N.visibilityPolygon(m, px + h, py + h, big)); return [px + h, py + h, losCache.get(k)]; };
    // where there is light (and bright light)
    if (f.light === 'day') { lx.fillStyle = '#fff'; lx.fillRect(0, 0, m.w, m.h); bx.fillStyle = '#fff'; bx.fillRect(0, 0, m.w, m.h); }
    else if (f.light === 'dim') { lx.fillStyle = '#fff'; lx.fillRect(0, 0, m.w, m.h); }
    for (const L of lights) {
      const [cx, cy, poly] = los(L);
      for (const [x, r] of [[lx, ftToPx(m, L.light.dim)], [bx, ftToPx(m, L.light.bright)]]) { if (r <= 0) continue; x.save(); polyPath(x, poly); x.clip(); x.fillStyle = '#fff'; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); x.restore(); }
    }
    // darkvision counts as dim light around the one who has it
    for (const t of vs) { const dv = darkFt(m, t); if (!dv) continue; const [cx, cy, poly] = los(t); lx.save(); polyPath(lx, poly); lx.clip(); lx.fillStyle = '#fff'; lx.beginPath(); lx.arc(cx, cy, ftToPx(m, dv), 0, Math.PI * 2); lx.fill(); lx.restore(); }
    // what the viewers have line of sight to, limited to lit places
    vx.fillStyle = '#fff'; for (const t of vs) { if (t.vision && t.vision.blind) continue; const [, , poly] = los(t); polyPath(vx, poly); vx.fill(); }
    vx.globalCompositeOperation = 'destination-in'; vx.setTransform(1, 0, 0, 1, 0, 0); vx.drawImage(lit, 0, 0);
    // remember explored places (on this computer)
    const ek = (S && S.id) + ':' + m.id; let ex = fogC.explored[ek];
    if (!ex) { [ex] = offscreen(m); fogC.explored[ek] = ex; const saved = LS.get('tf-explored-' + ek, ''); if (saved) { const im = new Image(); im.onload = () => { ex.getContext('2d').drawImage(im, 0, 0, ex.width, ex.height); draw(); }; im.src = saved; } }
    if (!asPlayers) { ex.getContext('2d').drawImage(vis, 0, 0); clearTimeout(fogC.saveT); fogC.saveT = setTimeout(() => { try { const s = document.createElement('canvas'); const k = Math.min(1, 512 / Math.max(ex.width, ex.height)); s.width = ex.width * k; s.height = ex.height * k; s.getContext('2d').drawImage(ex, 0, 0, s.width, s.height); LS.set('tf-explored-' + ek, s.toDataURL('image/png')); } catch (e) { } }, 1500); }
    fogC.vis = vis; fogC.bright = bri; fogC.visKey = key; fogC.visData = null; fogC.ex = ex; fogC.viewerCount = vs.length;
    return fogC;
  }
  function darkFt(m, t) { const sh = t.sheetId && S.sheets[t.sheetId]; return N.darkvisionOf(t, sh); }
  // is a world point visible to this player (used to hide tokens in the dark)
  function pointSeen(m, x, y) {
    const f = m.fog; if (!f || f.mode === 'off' || isGM()) return true;
    const k = fogScale(m);
    if (f.mode === 'manual') { const c = manualMask(m); if (!fogC.maskData) fogC.maskData = c.getContext('2d').getImageData(0, 0, c.width, c.height); const d = fogC.maskData, px = Math.floor(x * k), py = Math.floor(y * k); if (px < 0 || py < 0 || px >= d.width || py >= d.height) return false; return d.data[(py * d.width + px) * 4 + 3] < 128; }
    const v = visionMasks(m, false, true); if (!v.visData) v.visData = v.vis.getContext('2d').getImageData(0, 0, v.vis.width, v.vis.height);
    const d = v.visData, px = Math.floor(x * k), py = Math.floor(y * k); if (px < 0 || py < 0 || px >= d.width || py >= d.height) return false; return d.data[(py * d.width + px) * 4 + 3] > 100;
  }
  function tokenSeen(m, t) { if (isGM() || t.ownerId === me.id || !m.fog || m.fog.mode === 'off') return true; const [cx, cy] = centre(m, t); return pointSeen(m, cx, cy); }
  let fogPreview = LS.get('tf-fog-preview', false); // the DM sees the fog the players see
  function drawFog(m, v) {
    const f = m.fog; if (!f || f.mode === 'off') return;
    const gm = isGM(); const asPlayers = gm && fogPreview;
    ctx.save();
    if (f.mode === 'manual') {
      const c = manualMask(m); ctx.globalAlpha = gm ? (fogPreview ? 0.92 : 0.5) : 1; ctx.imageSmoothingEnabled = true; ctx.drawImage(c, 0, 0, m.w, m.h);
    } else {
      if (gm && !fogPreview) { drawWalls(m, v); ctx.restore(); return; }
      const r = visionMasks(m, asPlayers, true);
      const [o, ox] = offscreen(m); ox.setTransform(1, 0, 0, 1, 0, 0);
      ox.fillStyle = '#000'; ox.fillRect(0, 0, o.width, o.height);
      if (f.explored && r.ex) { ox.globalCompositeOperation = 'destination-out'; ox.globalAlpha = 0.5; ox.drawImage(r.ex, 0, 0); ox.globalAlpha = 1; }
      ox.globalCompositeOperation = 'destination-out'; ox.drawImage(r.vis, 0, 0);
      // dim places (not bright light) stay a little dark
      if (f.light !== 'day') { const [dm, dx] = offscreen(m); dx.setTransform(1, 0, 0, 1, 0, 0); dx.drawImage(r.vis, 0, 0); dx.globalCompositeOperation = 'destination-out'; dx.drawImage(r.bright, 0, 0); dx.globalCompositeOperation = 'source-in'; dx.fillStyle = '#000'; dx.fillRect(0, 0, dm.width, dm.height); ox.globalCompositeOperation = 'source-over'; ox.globalAlpha = 0.35; ox.drawImage(dm, 0, 0); ox.globalAlpha = 1; }
      ctx.globalAlpha = gm ? 0.85 : 1; ctx.drawImage(o, 0, 0, m.w, m.h);
      if (!gm && !r.viewerCount) { ctx.restore(); hint('Your character isn\'t on this map, so you can\'t see anything yet.\nPlace your character from the Sheets tab.'); return; }
      if (gm) drawWalls(m, v);
    }
    ctx.restore();
  }
  function drawWalls(m, v) {
    if (!isGM() && !(tool === 'move')) return;
    for (const w of m.walls) {
      if (!isGM() && !w.door) continue; // players only see doors (so they can open them)
      if (!isGM() && !pointSeen(m, (w.x1 + w.x2) / 2, (w.y1 + w.y2) / 2)) continue;
      ctx.save(); ctx.lineCap = 'round';
      ctx.strokeStyle = w.door ? (w.open ? '#5fd068' : '#ffb000') : '#ff5a36'; ctx.lineWidth = (w.door ? 6 : 4) / v.z; if (w.door && w.open) ctx.setLineDash([6 / v.z, 6 / v.z]);
      if (!isGM()) ctx.globalAlpha = 0.8; else if (tool !== 'walls') ctx.globalAlpha = 0.55;
      ctx.beginPath(); ctx.moveTo(w.x1, w.y1); ctx.lineTo(w.x2, w.y2); ctx.stroke();
      if (w.door) { ctx.setLineDash([]); ctx.fillStyle = ctx.strokeStyle; ctx.font = 'bold ' + (14 / v.z) + 'px ' + mapFont(); ctx.fillText(w.open ? '🚪' : '🚪', (w.x1 + w.x2) / 2 - 7 / v.z, (w.y1 + w.y2) / 2 + 5 / v.z); }
      ctx.restore();
    }
    if (isGM() && tool === 'walls' && wallDraft && wallDraft.pts.length) {
      ctx.save(); ctx.strokeStyle = wallOpts.door ? '#ffb000' : '#ff5a36'; ctx.lineWidth = 4 / v.z; ctx.setLineDash([8 / v.z, 5 / v.z]); ctx.beginPath(); ctx.moveTo(wallDraft.pts[0], wallDraft.pts[1]);
      for (let i = 2; i < wallDraft.pts.length; i += 2) ctx.lineTo(wallDraft.pts[i], wallDraft.pts[i + 1]); if (wallDraft.hover) ctx.lineTo(wallDraft.hover.x, wallDraft.hover.y); ctx.stroke(); ctx.restore();
    }
    // light ranges of the selected token (DM)
    const sel = isGM() && selected && m.tokens[selected];
    if (sel && sel.light) { const [cx, cy] = centre(m, sel); ctx.save(); ctx.setLineDash([6 / v.z, 6 / v.z]); ctx.lineWidth = 2 / v.z; ctx.strokeStyle = '#ffe066'; for (const r of [sel.light.bright, sel.light.dim]) { if (!r) continue; ctx.beginPath(); ctx.arc(cx, cy, ftToPx(m, r), 0, Math.PI * 2); ctx.stroke(); } ctx.restore(); }
  }
  // doors: click a door to open or close it (the DM always; players when allowed and they can see it)
  function hitDoor(m, wx, wy) {
    const z = view().z; let best = null, bd = 14 / z;
    for (const w of m.walls || []) { if (!w.door) continue; const mx = (w.x1 + w.x2) / 2, my = (w.y1 + w.y2) / 2; const d = Math.hypot(wx - mx, wy - my); if (d < bd) { bd = d; best = w; } }
    return best;
  }
  function hitWall(m, wx, wy) {
    const z = view().z; let best = null, bd = 10 / z;
    for (const w of m.walls || []) { const dx = w.x2 - w.x1, dy = w.y2 - w.y1; const L = dx * dx + dy * dy || 1; const t = Math.max(0, Math.min(1, ((wx - w.x1) * dx + (wy - w.y1) * dy) / L)); const d = Math.hypot(wx - (w.x1 + t * dx), wy - (w.y1 + t * dy)); if (d < bd) { bd = d; best = w; } }
    return best;
  }
  // ---- the DM's drawing tools ----
  let fogOpts = Object.assign({ hide: false, shape: 'rect' }, LS.get('tf-fog-opts', {}));
  let wallOpts = Object.assign({ door: false, erase: false, snap: true }, LS.get('tf-wall-opts', {}));
  let fogDraft = null, wallDraft = null;
  function toolPanel() {
    let p = $('#toolopts'); if (p) p.remove();
    if (tool === 'draw' || tool === 'aoe') return extraToolPanel();
    if (!isGM() || (tool !== 'fog' && tool !== 'walls')) return;
    const m = activeMap(); if (!m) return;
    const save = () => { LS.set('tf-fog-opts', fogOpts); LS.set('tf-wall-opts', wallOpts); toolPanel(); draw(); };
    const seg = (opts, cur, set) => el('div', { class: 'seg' }, ...opts.map(([v, l]) => el('button', { class: 'small' + (cur === v ? ' primary' : ' ghost'), text: l, onclick: () => { set(v); save(); } })));
    if (tool === 'fog') {
      if (m.fog.mode !== 'manual') { p = el('div', { id: 'toolopts', class: 'frame' }, el('b', { text: '🌫 Fog' }), el('p', { class: 'dim', text: 'Painting fog is for the "Draw it" fog. This map uses ' + (m.fog.mode === 'vision' ? 'vision (walls and light)' : 'no fog') + '.' }), el('button', { class: 'small primary', text: 'Switch this map to "Draw it" fog', onclick: () => { request({ type: 'fog.set', mapId: m.id, patch: { mode: 'manual' } }); setTimeout(toolPanel, 100); } })); }
      else p = el('div', { id: 'toolopts', class: 'frame' }, el('b', { text: '🌫 Paint fog' }),
        seg([[false, '☀ Reveal'], [true, '🌑 Darken']], fogOpts.hide, v => { fogOpts.hide = v; }),
        seg([['rect', '▭ Box'], ['circle', '◯ Circle'], ['brush', '✎ Freehand']], fogOpts.shape, v => { fogOpts.shape = v; }),
        el('div', { class: 'dim', style: 'font-size:.75rem', text: 'Drag on the map. Hold Shift to do the opposite.' }),
        el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' },
          el('button', { class: 'small', text: '↶ Undo', onclick: () => request({ type: 'fog.undo', mapId: m.id }) }),
          el('button', { class: 'small', text: '🌑 Cover all', onclick: () => request({ type: 'fog.set', mapId: m.id, patch: { startDark: true, shapes: [] } }) }),
          el('button', { class: 'small', text: '☀ Clear all', onclick: () => request({ type: 'fog.set', mapId: m.id, patch: { startDark: false, shapes: [] } }) })),
        el('label', { class: 'row', style: 'font-size:.78rem' }, el('input', { type: 'checkbox', checked: fogPreview, onchange: e => { fogPreview = e.target.checked; LS.set('tf-fog-preview', fogPreview); draw(); } }), 'See it like the players'));
    } else {
      p = el('div', { id: 'toolopts', class: 'frame' }, el('b', { text: '🧱 Walls & doors' }),
        seg([[false, '🧱 Wall'], [true, '🚪 Door']], wallOpts.erase ? null : wallOpts.door, v => { wallOpts.door = v; wallOpts.erase = false; }),
        el('button', { class: 'small' + (wallOpts.erase ? ' primary' : ' ghost'), text: '🧽 Erase walls', onclick: () => { wallOpts.erase = !wallOpts.erase; save(); } }),
        el('div', { class: 'dim', style: 'font-size:.75rem;line-height:1.4', text: wallOpts.erase ? 'Click a wall or door to remove it.' : 'Click to start, click again for each corner. Double-click, Enter or right-click to finish. Esc cancels.' }),
        el('label', { class: 'row', style: 'font-size:.78rem' }, el('input', { type: 'checkbox', checked: wallOpts.snap, onchange: e => { wallOpts.snap = e.target.checked; save(); } }), 'Snap to grid corners'),
        el('label', { class: 'row', style: 'font-size:.78rem' }, el('input', { type: 'checkbox', checked: fogPreview, onchange: e => { fogPreview = e.target.checked; LS.set('tf-fog-preview', fogPreview); draw(); } }), 'See it like the players'),
        m.fog.mode !== 'vision' ? el('button', { class: 'small pink', text: 'Turn on vision for this map', onclick: () => { request({ type: 'fog.set', mapId: m.id, patch: { mode: 'vision' } }); setTimeout(toolPanel, 100); } }) : null,
        el('button', { class: 'small ghost danger', text: 'Remove all walls', onclick: () => askConfirm('Remove every wall and door on this map?', '', 'Remove', () => request({ type: 'wall.delete', mapId: m.id, ids: m.walls.map(w => w.id) })) }));
    }
    p.append(el('button', { class: 'small ghost', text: '📖 How it works', onclick: () => openFogTutorial() }));
    $('#stage').appendChild(p);
  }
  const snapCorner = (m, w) => { if (!wallOpts.snap) return w; const g = m.grid.size, hs = g / 2; return { x: Math.round((w.x - m.grid.ox) / hs) * hs + m.grid.ox, y: Math.round((w.y - m.grid.oy) / hs) * hs + m.grid.oy }; };
  // pointer events for the fog and wall tools (called from the map's handlers); true = handled
  function fogPointer(kind, e, w) {
    const m = activeMap(); if (!m || !isGM()) return false;
    if (tool === 'fog' && m.fog.mode === 'manual') {
      if (kind === 'down' && e.button === 0) { fogDraft = { x: w.x, y: w.y, pts: [w.x, w.y], hide: e.shiftKey ? !fogOpts.hide : fogOpts.hide }; return true; }
      if (kind === 'move' && fogDraft) { fogDraft.cx = w.x; fogDraft.cy = w.y; if (fogOpts.shape === 'brush') fogDraft.pts.push(w.x, w.y); draw(); return true; }
      if (kind === 'up' && fogDraft) {
        const d = fogDraft; fogDraft = null; const x2 = d.cx ?? d.x, y2 = d.cy ?? d.y; let shape;
        if (fogOpts.shape === 'rect') { const x = Math.min(d.x, x2), y = Math.min(d.y, y2), ww = Math.abs(x2 - d.x), hh = Math.abs(y2 - d.y); if (ww < 4 || hh < 4) { draw(); return true; } shape = { k: 'rect', pts: [x, y, ww, hh] }; }
        else if (fogOpts.shape === 'circle') { const r = Math.hypot(x2 - d.x, y2 - d.y); if (r < 4) { draw(); return true; } shape = { k: 'circle', pts: [d.x, d.y, r] }; }
        else { if (d.pts.length < 6) { draw(); return true; } const pts = []; for (let i = 0; i < d.pts.length; i += 2) if (!pts.length || Math.hypot(d.pts[i] - pts[pts.length - 2], d.pts[i + 1] - pts[pts.length - 1]) > 4 / view().z) pts.push(d.pts[i], d.pts[i + 1]); if (pts.length < 6) { draw(); return true; } shape = { k: 'poly', pts }; }
        shape.hide = d.hide; request({ type: 'fog.shape', mapId: m.id, shape }); draw(); return true;
      }
      return false;
    }
    if (tool === 'walls') {
      if (kind === 'down' && e.button === 0) {
        if (wallOpts.erase) { const hw = hitWall(m, w.x, w.y); if (hw) request({ type: 'wall.delete', mapId: m.id, ids: [hw.id] }); return true; }
        const c = snapCorner(m, w); if (!wallDraft) wallDraft = { pts: [c.x, c.y] }; else { const n = wallDraft.pts.length; if (c.x !== wallDraft.pts[n - 2] || c.y !== wallDraft.pts[n - 1]) wallDraft.pts.push(c.x, c.y); }
        draw(); return true;
      }
      if (kind === 'down' && e.button === 2 && wallDraft) { finishWalls(); return true; }
      if (kind === 'move' && wallDraft) { wallDraft.hover = snapCorner(m, w); draw(); return false; }
      if (kind === 'dbl' && wallDraft) { finishWalls(); return true; }
      return kind === 'up';
    }
    return false;
  }
  function finishWalls() {
    const m = activeMap(); const d = wallDraft; wallDraft = null; if (!m || !d || d.pts.length < 4) { draw(); return; }
    const walls = []; for (let i = 2; i < d.pts.length; i += 2) walls.push({ x1: d.pts[i - 2], y1: d.pts[i - 1], x2: d.pts[i], y2: d.pts[i + 1], door: wallOpts.door });
    request({ type: 'wall.add', mapId: m.id, walls }); draw();
  }
  function drawFogDraft(m, v) {
    if (!fogDraft || tool !== 'fog') return; const d = fogDraft; const x2 = d.cx ?? d.x, y2 = d.cy ?? d.y;
    ctx.save(); ctx.fillStyle = d.hide ? 'rgba(0,0,0,.5)' : 'rgba(255,255,200,.25)'; ctx.strokeStyle = d.hide ? '#000' : '#ffe066'; ctx.lineWidth = 2 / v.z; ctx.setLineDash([6 / v.z, 4 / v.z]);
    if (fogOpts.shape === 'rect') { ctx.fillRect(Math.min(d.x, x2), Math.min(d.y, y2), Math.abs(x2 - d.x), Math.abs(y2 - d.y)); ctx.strokeRect(Math.min(d.x, x2), Math.min(d.y, y2), Math.abs(x2 - d.x), Math.abs(y2 - d.y)); }
    else if (fogOpts.shape === 'circle') { ctx.beginPath(); ctx.arc(d.x, d.y, Math.hypot(x2 - d.x, y2 - d.y), 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    else if (d.pts.length >= 4) { polyPath(ctx, d.pts); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }
  document.addEventListener('keydown', e => { if (tool === 'walls' && wallDraft) { if (e.key === 'Enter') finishWalls(); if (e.key === 'Escape') { wallDraft = null; draw(); } } });

  // ---- light and vision on a token ----
  const LIGHTS = [['None', 0, 0], ['Candle', 5, 10], ['Torch', 20, 40], ['Lamp', 15, 45], ['Hooded lantern', 30, 60], ['Bullseye lantern (cone as circle)', 60, 120], ['Light cantrip', 20, 40], ['Daylight spell', 60, 120], ['Campfire', 20, 40], ['Glowing (dim only)', 0, 5]];
  function openLightDialog(t) {
    const m = activeMap(); const sh = t.sheetId && S.sheets[t.sheetId];
    const md = modal('💡 Light & vision: ' + (t.name || (sh && sh.name) || 'token'));
    const br = el('input', { type: 'number', min: 0, max: 1000, value: (t.light && t.light.bright) || 0, style: 'width:80px' }), dm = el('input', { type: 'number', min: 0, max: 1000, value: (t.light && t.light.dim) || 0, style: 'width:80px' });
    const auto = N.darkvisionOf({}, sh);
    const dv = el('input', { type: 'number', min: 0, max: 1000, placeholder: 'from sheet: ' + auto, value: t.vision && t.vision.dark !== null && t.vision.dark !== undefined ? t.vision.dark : '', style: 'width:120px' });
    const blind = el('input', { type: 'checkbox', checked: !!(t.vision && t.vision.blind) });
    md.append(el('div', { class: 'section-h', text: 'Light it gives off' }),
      el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' }, ...LIGHTS.map(([n, b, d]) => el('button', { class: 'small ghost', text: n + (b || d ? ' ' + b + '/' + d : ''), onclick: () => { br.value = b; dm.value = d; } }))),
      el('div', { class: 'row' }, el('label', { text: 'Bright light (ft)' }), br, el('label', { text: 'then dim light up to (ft)' }), dm),
      el('div', { class: 'section-h', text: 'How it sees' }),
      el('div', { class: 'row' }, el('label', { text: 'Darkvision (ft)' }), dv, el('span', { class: 'dim', style: 'font-size:.8rem', text: 'Leave empty to use the sheet\'s senses (' + (auto ? auto + ' ft' : 'none') + ')' })),
      el('label', { class: 'row' }, blind, 'Blinded (sees nothing)'),
      el('p', { class: 'dim', style: 'font-size:.8rem', text: 'Light only matters on maps using vision fog. A torch gives bright light for 20 ft and dim light for 20 ft more. Darkvision lets a creature see in the dark as if it were dim light.' }),
      el('div', { class: 'row' }, el('div', { class: 'grow' }), el('button', { class: 'ghost', text: 'Cancel', onclick: closeModal }),
        el('button', { class: 'primary', text: 'Save', onclick: () => { request({ type: 'token.update', mapId: m.id, id: t.id, patch: { light: { bright: Number(br.value) || 0, dim: Number(dm.value) || 0 }, vision: { dark: dv.value === '' ? null : Number(dv.value), blind: blind.checked } } }); closeModal(); } })));
  }
  function addLightSource() {
    const m = activeMap(); if (!m) return;
    placeToken({ name: 'Light', color: '#ffe066', size: 0.5, hidden: true, light: { bright: 20, dim: 40 } });
    toast('A hidden light was placed in the middle of your view. Drag it where you want it; right-click it to change its brightness.');
  }

  // ---- easy setup: the Fog & vision section in the Maps tab ----
  function fogSetupBox(m) {
    const f = m.fog; const up = patch => request({ type: 'fog.set', mapId: m.id, patch });
    const big = (mode, icon, title, sub) => el('button', { class: 'fogmode' + (f.mode === mode ? ' on' : ''), onclick: () => { up({ mode }); if (mode === 'manual' && !f.shapes.length) toast('The map is covered. Pick the 🌫 tool on the left and drag to reveal.'); if (mode === 'vision' && !m.walls.length) toast('Vision is on. Pick the 🧱 tool on the left to draw walls.'); } }, el('b', { text: icon + ' ' + title }), el('small', { text: sub }));
    const box = el('div', { class: 'pagebox' },
      el('div', { class: 'row', style: 'justify-content:space-between' }, el('b', { text: 'Fog of war' }), el('button', { class: 'small ghost', text: '📖 How it works', onclick: () => openFogTutorial() })),
      el('div', { class: 'fogmodes' }, big('off', '☀', 'Off', 'Players see the whole map'), big('manual', '🌫', 'Draw it', 'You paint darkness and reveal places by hand'), big('vision', '🔦', 'Vision', 'Walls block sight; light and darkvision decide what each character sees')));
    if (f.mode === 'manual') box.append(el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' },
      el('button', { class: 'small primary', text: '🌫 Paint fog tool', onclick: () => pickTool('fog') }), el('button', { class: 'small', text: '🌑 Cover all', onclick: () => up({ startDark: true, shapes: [] }) }),
      el('button', { class: 'small', text: '☀ Clear all', onclick: () => up({ startDark: false, shapes: [] }) }), el('button', { class: 'small ghost', text: '↶ Undo', onclick: () => request({ type: 'fog.undo', mapId: m.id }) })));
    if (f.mode === 'vision') box.append(
      el('div', { class: 'row' }, el('span', { class: 'grow', text: 'Light on this map' }), el('select', { onchange: e => up({ light: e.target.value }) }, ...[['day', '☀ Daylight (see as far as walls allow)'], ['dim', '🌥 Dim (dusk, moonlight)'], ['dark', '🌑 Dark (only light and darkvision)']].map(([v, l]) => el('option', { value: v, text: l, selected: f.light === v })))),
      el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' }, el('button', { class: 'small primary', text: '🧱 Draw walls & doors', onclick: () => pickTool('walls') }), el('button', { class: 'small', text: '💡 Add a light', onclick: addLightSource }), el('span', { class: 'dim', style: 'font-size:.75rem', text: m.walls.length + ' walls' })),
      el('label', { class: 'row', style: 'font-size:.8rem' }, el('input', { type: 'checkbox', checked: f.shared, onchange: e => up({ shared: e.target.checked }) }), 'Party vision: every player sees what any character sees'),
      el('label', { class: 'row', style: 'font-size:.8rem' }, el('input', { type: 'checkbox', checked: f.explored, onchange: e => up({ explored: e.target.checked }) }), 'Keep places they\'ve seen (shown darker)'),
      el('label', { class: 'row', style: 'font-size:.8rem' }, el('input', { type: 'checkbox', checked: f.doors, onchange: e => up({ doors: e.target.checked }) }), 'Players can open and close doors'));
    if (f.mode !== 'off') box.append(el('label', { class: 'row', style: 'font-size:.8rem' }, el('input', { type: 'checkbox', checked: fogPreview, onchange: e => { fogPreview = e.target.checked; LS.set('tf-fog-preview', fogPreview); draw(); } }), 'Show me what the players see'));
    return box;
  }
  function pickTool(t) { const b = $('#tools button[data-tool=' + t + ']'); if (b) b.click(); if (isPhone()) selectTab('map'); }
  function openFogTutorial(page) {
    const steps = [
      ['Two kinds of fog', 'Open the Maps tab and find "Fog of war". Pick one for each map:\n\n🌫 Draw it: the map starts dark, and you reveal places by hand. Quick and simple, good for any map.\n\n🔦 Vision: you draw walls, and each player sees only what their character could really see: around corners, by torchlight, with darkvision. Best for dungeons.\n\nYou (the DM) always see the whole map. Tick "Show me what the players see" to check.'],
      ['🌫 Draw it, in 3 steps', '1. In the Maps tab, click 🌫 Draw it. The whole map goes dark for players.\n2. Pick the 🌫 tool on the left toolbar.\n3. Drag on the map to reveal a box, circle or freehand shape. Switch to 🌑 Darken to hide places again, or hold Shift.\n\nUndo, Cover all and Clear all are in the little panel. Tokens in the fog are hidden from players.'],
      ['🔦 Vision, step 1: walls', '1. In the Maps tab, click 🔦 Vision.\n2. Pick the 🧱 tool on the left.\n3. Click along the walls of your map: click to start, click at each corner, double-click (or press Enter) to finish. Walls snap to grid corners.\n4. For a door, switch the panel to 🚪 Door and draw it across the doorway. Anyone can click the middle of a door to open or close it (you can switch that off).\n\nPlayers can\'t walk through walls, and they can\'t see through them.'],
      ['🔦 Vision, step 2: light', 'Choose the light for the map: ☀ Daylight, 🌥 Dim or 🌑 Dark.\n\nIn the dark, characters only see what is lit, or what is within their darkvision. Darkvision is read from the character sheet ("Darkvision 60 ft" in Senses) by itself.\n\nTo give a character a torch, right-click its token → 💡 Light & vision → Torch. For a brazier or a glowing crystal, click "💡 Add a light": it places an invisible light you can drag around.'],
      ['🔦 Vision, step 3: play', 'Players place their characters and simply move them. Fog lifts around them as they walk, and places they have seen stay faintly visible.\n\nTick "Party vision" if everyone should share what any character sees.\n\nThat\'s it. Tip: if a player says they see nothing, check that their character token is on this map.']];
    let i = page || 0;
    const m = modal('📖 Fog of war: ' + steps[i][0]);
    m.append(el('div', { style: 'white-space:pre-wrap;line-height:1.6;font-size:1.02rem', text: steps[i][1] }),
      el('div', { class: 'row', style: 'margin-top:14px' }, el('span', { class: 'dim', text: (i + 1) + ' / ' + steps.length }), el('div', { class: 'grow' }),
        i > 0 ? el('button', { class: 'ghost', text: '◀ Back', onclick: () => openFogTutorial(i - 1) }) : null,
        i < steps.length - 1 ? el('button', { class: 'primary', text: 'Next ▶', onclick: () => openFogTutorial(i + 1) }) : el('button', { class: 'primary', text: 'Got it', onclick: closeModal })));
  }

  // ---- players on different maps ----
  function playersOnMapsBox() {
    const ps = Object.values(S.players).filter(p => p.id !== S.gmId);
    const box = el('div', { class: 'pagebox' }, el('b', { text: 'Who is on which map' }),
      el('div', { class: 'dim', style: 'font-size:.78rem', text: 'Split the party: each player can be on their own map. "Main map" follows the one marked LIVE.' }));
    if (!ps.length) box.append(el('div', { class: 'dim', text: 'No players have joined yet.' }));
    for (const p of ps) {
      const cur = S.playerMaps && S.playerMaps[p.id] && S.maps[S.playerMaps[p.id]] ? S.playerMaps[p.id] : '';
      box.append(el('div', { class: 'row' }, el('span', { class: 'grow', style: 'color:' + p.color, text: p.name }),
        el('select', { onchange: e => request({ type: 'player.map', pid: p.id, mapId: e.target.value || null }) }, el('option', { value: '', text: '⭐ Main map (' + ((S.maps[S.activeMapId] || {}).name || 'none') + ')' }), ...Object.values(S.maps).map(mp => el('option', { value: mp.id, text: mp.name, selected: cur === mp.id })))));
    }
    if (ps.length && Object.keys(S.playerMaps || {}).length) box.append(el('button', { class: 'small', text: 'Bring everyone back to the main map', onclick: () => request({ type: 'map.activate', id: S.activeMapId, everyone: true }) }));
    return box;
  }

  // ================= RIGHT-CLICK: only the game's own menus =================
  // (text boxes keep the normal copy / paste menu)
  document.addEventListener('contextmenu', e => { if (!(e.target.closest && e.target.closest('input,textarea,[contenteditable="true"]'))) e.preventDefault(); });

  // ================= TOKEN: TURN / FLIP =================
  function tokenNow(t) { const m = activeMap(); return m && m.tokens[t.id]; }
  function updTok(t, patch) { const m = activeMap(); if (m) request({ type: 'token.update', mapId: m.id, id: t.id, patch }); }
  function openTurn(t0) {
    const m = modal('Turn / flip: ' + (t0.name || 'token'));
    const dirs = [['↖', 315], ['↑', 0], ['↗', 45], ['←', 270], ['', null], ['→', 90], ['↙', 225], ['↓', 180], ['↘', 135]];
    const slider = el('input', { type: 'range', min: 0, max: 359, step: 1, value: t0.rot || 0, class: 'grow' });
    const deg = el('span', { class: 'mono', style: 'width:48px', text: (t0.rot || 0) + '°' });
    const set = rot => { slider.value = rot; deg.textContent = rot + '°'; updTok(t0, { rot }); };
    slider.oninput = () => { deg.textContent = slider.value + '°'; };
    slider.onchange = () => set(Number(slider.value));
    m.append(el('p', { class: 'dim', text: 'Point the token the way it faces. Tip: select a token and press Q / E to turn it 45° (hold Shift for 15°), F to flip.' }),
      el('div', { class: 'turngrid' }, ...dirs.map(([a, r]) => r === null ? el('div', { class: 'turnc', text: '◎' }) : el('button', { class: 'turnb', text: a, title: r + '°', onclick: () => set(r) }))),
      el('div', { class: 'row', style: 'margin-top:10px' }, el('label', { text: 'Exact' }), slider, deg),
      el('div', { class: 'row', style: 'margin-top:10px' },
        el('button', { text: '⟲ 45°', onclick: () => set((((tokenNow(t0) || t0).rot || 0) + 315) % 360) }),
        el('button', { text: '⟳ 45°', onclick: () => set((((tokenNow(t0) || t0).rot || 0) + 45) % 360) }),
        el('button', { class: 'pink', text: '⇋ Flip (mirror)', onclick: () => updTok(t0, { flip: !(tokenNow(t0) || t0).flip }) }),
        el('div', { class: 'grow' }),
        el('button', { class: 'ghost', text: 'Reset', onclick: () => { set(0); updTok(t0, { flip: false }); } })));
  }

  // ================= TOKEN: FACES (transformations) =================
  function openFaces(t0) {
    const m = modal('Faces / transform: ' + (t0.name || 'token'), true);
    const list = el('div', { class: 'faces' });
    const sh = t0.sheetId && S.sheets[t0.sheetId];
    const draw = () => {
      const t = tokenNow(t0) || t0; const faces = t.faces || []; list.textContent = '';
      const card = (img, name, idx) => el('div', { class: 'facecard' + ((t.face || 0) === idx ? ' on' : ''), title: 'Switch to ' + name, onclick: () => { updTok(t, { face: idx }); setTimeout(draw, 80); } },
        img ? el('img', { src: img }) : el('div', { class: 'faceblank', text: (t.name || '?').slice(0, 2).toUpperCase() }), el('div', { class: 'fn', text: name }),
        idx > 0 ? el('button', { class: 'small ghost fx', text: '✕', title: 'Remove this face', onclick: e => { e.stopPropagation(); const nf = faces.filter((_, i) => i !== idx - 1); updTok(t, { faces: nf, face: (t.face === idx ? 0 : t.face > idx ? t.face - 1 : t.face) }); setTimeout(draw, 80); } }) : null);
      list.append(card(t.img || (sh && sh.portrait) || '', 'Normal', 0));
      faces.forEach((f, i) => list.append(card(f.img, f.name, i + 1)));
    };
    const addFace = url => { const t = tokenNow(t0) || t0; const faces = (t.faces || []).slice(); if (faces.length >= 8) return toast('A token can have up to 8 extra faces', true);
      askText('Name this face (e.g. "Combat mode", "Wolf form")', 'Face ' + (faces.length + 1), name => { faces.push({ name: name || 'Face', img: url }); updTok(t, { faces, face: faces.length }); setTimeout(() => openFaces(t0), 120); }); };
    m.append(el('p', { class: 'dim', text: 'Give this token extra looks for Wild Shape, polymorph, disguises or transformations. Click a face to switch to it; everyone sees the change.' }), list,
      el('div', { class: 'row', style: 'margin-top:12px' },
        el('button', { class: 'primary', text: '+ Add face from a picture…', onclick: () => pickImage(320, url => addFace(url)) }),
        el('button', { class: 'pink', text: '🪙 Make one in the token maker…', onclick: () => openTokenMaker(url => addFace(url)) })));
    draw();
  }

  // ================= TOKEN: CONDITIONS =================
  function openConditions(t0) {
    const m = modal('Conditions: ' + (t0.name || 'token'));
    const box = el('div', { class: 'condgrid' });
    const draw = () => {
      const t = tokenNow(t0) || t0; const on = new Set(t.conds || []); box.textContent = '';
      for (const [k, label, icon] of N.CONDITIONS) box.append(el('button', { class: 'cond' + (on.has(k) ? ' on' : ''), onclick: () => { const n = new Set((tokenNow(t0) || t0).conds || []); n.has(k) ? n.delete(k) : n.add(k); updTok(t0, { conds: [...n] }); setTimeout(draw, 80); } },
        el('span', { class: 'ci', text: icon }), label));
    };
    m.append(el('p', { class: 'dim', text: 'Markers show as badges on the token for everyone.' }), box,
      el('div', { class: 'row', style: 'margin-top:10px' }, el('div', { class: 'grow' }), el('button', { class: 'ghost', text: 'Clear all', onclick: () => { updTok(t0, { conds: [] }); setTimeout(draw, 80); } })));
    draw();
  }

  // ================= TOKEN MAKER =================
  // Opens on top of whatever window is open (a character sheet stays open underneath).
  // opts: { src, name, saveLabel, keep (offer "also keep in my library") }
  const TM_SHAPES = [['circle', '●', 'Circle'], ['rounded', '▢', 'Rounded square'], ['square', '■', 'Square'], ['hex', '⬢', 'Hexagon'], ['octagon', '⯃', 'Octagon'], ['diamond', '◆', 'Diamond'], ['shield', '⛉', 'Shield']];
  const TM_RINGS = [['none', 'No ring'], ['thin', 'Thin'], ['solid', 'Solid'], ['double', 'Double'], ['glow', 'Glow'], ['metal', 'Metal'], ['bevel', 'Carved'], ['dashed', 'Dashed'],
    ['dotted', 'Dotted'], ['beads', 'Beads'], ['rope', 'Rope'], ['runes', 'Runes'], ['brackets', 'Brackets'], ['tech', 'Tech'], ['vine', 'Vine & leaves'], ['spikes', 'Spikes']];
  const TM_SWATCHES = [['#3fbf5f', 'Ally (green)'], ['#d63031', 'Enemy (red)'], ['#e6b422', 'Neutral (gold)'], ['#9b4dff', 'Boss (purple)'], ['#2f80ed', 'Blue'], ['#05d9e8', 'Cyan'], ['#ff2a6d', 'Pink'],
    ['#d4af37', 'Gold'], ['#c0c0c0', 'Silver'], ['#b87333', 'Bronze'], ['#6b4423', 'Wood'], ['#7d7d7d', 'Stone'], ['#ffffff', 'White'], ['#111111', 'Black']];
  const TM_PRESETS = [
    ['Hero', { shape: 'circle', ring: 'metal', color: '#d4af37', color2: '#7a5a00', width: 12, bgMode: 'blur' }],
    ['Monster', { shape: 'circle', ring: 'spikes', color: '#d63031', color2: '#3a0a0a', width: 10, bgMode: 'blur' }],
    ['Boss', { shape: 'hex', ring: 'runes', color: '#9b4dff', color2: '#e6b422', width: 14, bgMode: 'blur' }],
    ['Townsfolk', { shape: 'circle', ring: 'bevel', color: '#6b4423', color2: '#c8a165', width: 12, bgMode: 'blur' }],
    ['Cottage', { shape: 'circle', ring: 'vine', color: '#6a8f4e', color2: '#e8a0b4', width: 9, bgMode: 'color', bg: '#f3ead7' }],
    ['Neon', { shape: 'circle', ring: 'glow', color: '#05d9e8', color2: '#ff2a6d', width: 9, bgMode: 'color', bg: '#0b0f1a' }],
    ['Object', { shape: 'square', ring: 'thin', color: '#c0c0c0', color2: '#555555', width: 6, bgMode: 'none' }]];
  const tmShade = (hex, f) => { const n = parseInt(String(hex).slice(1), 16); if (!isFinite(n)) return hex; let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    if (f > 0) { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; } else { r *= 1 + f; g *= 1 + f; b *= 1 + f; }
    return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); };
  // the token's outline as points (circle: many points), radius r around (cx, cy)
  function tmOutline(shape, cx, cy, r) {
    const poly = (n, off) => Array.from({ length: n }, (_, i) => { const a = off + i * Math.PI * 2 / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
    if (shape === 'hex') return poly(6, Math.PI / 6);
    if (shape === 'octagon') return poly(8, Math.PI / 8).map(([x, y]) => [cx + (x - cx) * 1.03, cy + (y - cy) * 1.03]);
    if (shape === 'diamond') return poly(4, -Math.PI / 2);
    if (shape === 'square') return [[cx - r, cy - r], [cx + r, cy - r], [cx + r, cy + r], [cx - r, cy + r]];
    if (shape === 'rounded' || shape === 'shield') {
      const pts = []; const k = shape === 'rounded' ? r * 0.32 : r * 0.18;
      const corner = (x, y, a0) => { for (let i = 0; i <= 8; i++) { const a = a0 + i * Math.PI / 16; pts.push([x + Math.cos(a) * k, y + Math.sin(a) * k]); } };
      corner(cx + r - k, cy - r + k, -Math.PI / 2); // top right
      if (shape === 'rounded') { corner(cx + r - k, cy + r - k, 0); corner(cx - r + k, cy + r - k, Math.PI / 2); }
      else { for (let i = 1; i <= 12; i++) { const t = i / 12; pts.push([cx + r * (1 - t) * (1 - t * 0.15), cy + r * 0.15 + (r * 0.85) * Math.sin(t * Math.PI / 2)]); } for (let i = 11; i >= 0; i--) { const t = i / 12; pts.push([cx - r * (1 - t) * (1 - t * 0.15), cy + r * 0.15 + (r * 0.85) * Math.sin(t * Math.PI / 2)]); } }
      corner(cx - r + k, cy - r + k, Math.PI); return pts;
    }
    return poly(120, 0);
  }
  function tmPath(c, pts) { c.beginPath(); pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.closePath(); }
  // evenly spaced spots along the outline: { x, y, a (direction of the edge), nx, ny (outward) }
  function tmAlong(pts, count, cx, cy) {
    const segs = []; let total = 0;
    for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); segs.push([a, b, L]); total += L; }
    const out = []; let si = 0, acc = 0;
    for (let k = 0; k < count; k++) {
      const d = (k + 0.5) * total / count; while (si < segs.length - 1 && acc + segs[si][2] < d) { acc += segs[si][2]; si++; }
      const [a, b, L] = segs[si]; const t = L ? (d - acc) / L : 0; const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t;
      const ang = Math.atan2(b[1] - a[1], b[0] - a[0]); let nx = Math.sin(ang), ny = -Math.cos(ang); if ((x - cx) * nx + (y - cy) * ny < 0) { nx = -nx; ny = -ny; }
      out.push({ x, y, a: ang, nx, ny });
    }
    return out;
  }
  // draw a whole token onto canvas context c of size S from state st (picture, framing and style)
  function tmRender(c, S, st, opt) {
    opt = opt || {}; const k = S / 400, cx = S / 2, cy = S / 2;
    const ring = st.ring, bw = ring === 'none' ? 0 : st.width * k;
    const pad = (ring === 'glow' ? 12 : ring === 'spikes' ? 4 + bw * 1.1 : ring === 'vine' ? 6 + bw * 0.9 : 3) * (ring === 'spikes' || ring === 'vine' ? 1 : k);
    const r = S / 2 - bw / 2 - pad;
    const pts = tmOutline(st.shape, cx, cy, r);
    c.clearRect(0, 0, S, S);
    // background + picture, clipped to the shape
    c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; tmPath(c, pts); c.clip();
    if (st.bgMode === 'color' || (!st.img && st.bgMode !== 'none')) { c.fillStyle = st.bg; c.fillRect(0, 0, S, S); }
    else if (st.bgMode === 'gradient') { const gr = c.createRadialGradient(cx, cy * 0.8, r * 0.1, cx, cy, r * 1.1); gr.addColorStop(0, tmShade(st.bg, 0.35)); gr.addColorStop(1, st.bg); c.fillStyle = gr; c.fillRect(0, 0, S, S); }
    const im = st.img;
    if (im) {
      const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height;
      if (st.bgMode === 'blur') { const cover = Math.max(2 * r / iw, 2 * r / ih) * 1.15; c.save(); try { c.filter = 'blur(' + Math.round(8 * k) + 'px) brightness(0.7)'; } catch (e) { } c.drawImage(im, cx - iw * cover / 2, cy - ih * cover / 2, iw * cover, ih * cover); c.restore(); }
      c.save(); c.translate(cx + st.x * k, cy + st.y * k); c.rotate(st.rot * Math.PI / 180); if (st.flip) c.scale(-1, 1);
      const base = Math.max(2 * r / iw, 2 * r / ih) * st.z; c.drawImage(im, -iw * base / 2, -ih * base / 2, iw * base, ih * base); c.restore();
    }
    if (st.inner && bw) { const gr = c.createRadialGradient(cx, cy, r * 0.7, cx, cy, r); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = gr; c.fillRect(0, 0, S, S); }
    c.restore();
    // the ring
    const col = st.color, col2 = st.color2;
    const stroke = (w, style, dash) => { c.lineWidth = w; c.strokeStyle = style; c.setLineDash(dash || []); tmPath(c, pts); c.stroke(); c.setLineDash([]); };
    const inset = d => tmOutline(st.shape, cx, cy, r - d);
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    switch (ring) {
      case 'thin': stroke(Math.max(1.5, bw * 0.45), col); break;
      case 'solid': stroke(bw, col); stroke(Math.max(1, k), 'rgba(0,0,0,.45)'); break;
      case 'double': stroke(bw, col); c.lineWidth = Math.max(1, bw * 0.4); c.strokeStyle = col2; tmPath(c, inset(bw * 1.05)); c.stroke(); break;
      case 'glow': c.shadowColor = col; c.shadowBlur = 16 * k; stroke(bw, col); c.shadowBlur = 0; stroke(Math.max(1, bw * 0.3), '#ffffffcc'); break;
      case 'metal': { const gr = c.createLinearGradient(0, 0, S, S); gr.addColorStop(0, tmShade(col, 0.6)); gr.addColorStop(0.35, col); gr.addColorStop(0.55, tmShade(col, -0.45)); gr.addColorStop(0.75, tmShade(col, 0.3)); gr.addColorStop(1, tmShade(col, -0.3));
        stroke(bw, gr); c.lineWidth = Math.max(1, k * 1.2); c.strokeStyle = tmShade(col, -0.6); tmPath(c, tmOutline(st.shape, cx, cy, r + bw / 2)); c.stroke(); tmPath(c, inset(bw / 2)); c.stroke(); break; }
      case 'bevel': stroke(bw, col); c.lineWidth = Math.max(1, bw * 0.22); c.strokeStyle = tmShade(col, 0.35); tmPath(c, tmOutline(st.shape, cx, cy, r + bw * 0.32)); c.stroke(); c.strokeStyle = tmShade(col, -0.5); tmPath(c, inset(bw * 0.32)); c.stroke();
        c.lineWidth = Math.max(1, k); c.strokeStyle = col2; c.setLineDash([bw * 1.8, bw * 2.6]); tmPath(c, pts); c.stroke(); c.setLineDash([]); break;
      case 'dashed': stroke(bw * 0.35, tmShade(col, -0.5)); stroke(bw, col, [bw * 1.6, bw * 0.9]); break;
      case 'dotted': stroke(Math.max(1, bw * 0.25), col); for (const p of tmAlong(pts, Math.round(r * 2 * Math.PI / (bw * 2.2 + 1)), cx, cy)) { c.beginPath(); c.arc(p.x, p.y, bw * 0.42, 0, Math.PI * 2); c.fillStyle = col; c.fill(); } break;
      case 'beads': stroke(bw * 0.3, tmShade(col, -0.5)); tmAlong(pts, Math.max(8, Math.round(r * 2 * Math.PI / (bw * 1.35 + 1))), cx, cy).forEach((p, i) => { c.beginPath(); c.arc(p.x, p.y, bw * 0.58, 0, Math.PI * 2); const gr = c.createRadialGradient(p.x - bw * 0.2, p.y - bw * 0.2, 0, p.x, p.y, bw * 0.6); const b = i % 2 ? col2 : col; gr.addColorStop(0, tmShade(b, 0.6)); gr.addColorStop(1, b); c.fillStyle = gr; c.fill(); }); break;
      case 'rope': stroke(bw, tmShade(col, -0.35)); c.lineWidth = bw * 0.5; c.strokeStyle = tmShade(col, 0.25); for (const p of tmAlong(pts, Math.round(r * 2 * Math.PI / (bw * 0.9 + 1)), cx, cy)) { c.beginPath(); const dx = Math.cos(p.a + 0.9) * bw * 0.45, dy = Math.sin(p.a + 0.9) * bw * 0.45; c.moveTo(p.x - dx, p.y - dy); c.lineTo(p.x + dx, p.y + dy); c.stroke(); } break;
      case 'runes': { stroke(bw, tmShade(col, -0.55)); c.lineWidth = Math.max(1, k * 1.2); c.strokeStyle = col; tmPath(c, tmOutline(st.shape, cx, cy, r + bw * 0.45)); c.stroke(); tmPath(c, inset(bw * 0.45)); c.stroke();
        c.strokeStyle = col2; c.lineWidth = Math.max(1, bw * 0.13); const h = bw * 0.3; let seed = 7;
        for (const p of tmAlong(pts, Math.max(10, Math.round(r * 2 * Math.PI / (bw * 1.3 + 2))), cx, cy)) { seed = (seed * 9301 + 49297) % 233280; const v = seed % 5; c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.beginPath();
          if (v === 0) { c.moveTo(-h * 0.6, -h); c.lineTo(-h * 0.6, h); c.moveTo(-h * 0.6, 0); c.lineTo(h * 0.6, -h); } else if (v === 1) { c.moveTo(0, -h); c.lineTo(0, h); c.moveTo(-h * 0.6, -h * 0.3); c.lineTo(h * 0.6, h * 0.3); }
          else if (v === 2) { c.moveTo(-h * 0.6, h); c.lineTo(0, -h); c.lineTo(h * 0.6, h); } else if (v === 3) { c.moveTo(-h * 0.5, -h); c.lineTo(h * 0.5, 0); c.lineTo(-h * 0.5, h); } else { c.moveTo(0, -h); c.lineTo(0, h); c.moveTo(0, -h * 0.4); c.lineTo(h * 0.6, -h); }
          c.stroke(); c.restore(); } break; }
      case 'brackets': { stroke(Math.max(1, bw * 0.3), col); c.lineWidth = bw; c.strokeStyle = col2; c.lineCap = 'butt'; const sp = tmAlong(pts, 96, cx, cy);
        for (const da of [-3, -1, 1, 3].map(q => q * Math.PI / 4)) { let bi = 0, bd = 9; sp.forEach((p, i) => { let d = Math.abs(Math.atan2(p.y - cy, p.x - cx) - da); d = Math.min(d, Math.PI * 2 - d); if (d < bd) { bd = d; bi = i; } });
          c.beginPath(); for (let j = -6; j <= 6; j++) { const p = sp[(bi + j + 96) % 96]; c[j === -6 ? 'moveTo' : 'lineTo'](p.x, p.y); } c.stroke(); } break; }
      case 'tech': stroke(bw, '#000'); stroke(bw, col, [r * 0.42, r * 0.12]); c.lineWidth = Math.max(1, bw * 0.3); c.strokeStyle = col2; tmPath(c, inset(bw * 0.9)); c.stroke(); break;
      case 'vine': { stroke(bw * 0.45, col); c.lineWidth = Math.max(1, bw * 0.18); c.strokeStyle = tmShade(col, -0.3); c.setLineDash([bw * 1.2, bw * 0.8]); tmPath(c, tmOutline(st.shape, cx, cy, r + bw * 0.25)); c.stroke(); c.setLineDash([]);
        tmAlong(pts, Math.max(10, Math.round(r * 2 * Math.PI / (bw * 2 + 2))), cx, cy).forEach((p, i) => {
          if (i % 4 === 0) { c.beginPath(); c.fillStyle = col2; for (let j = 0; j < 5; j++) { const a = j * Math.PI * 2 / 5; c.moveTo(p.x, p.y); c.arc(p.x + Math.cos(a) * bw * 0.35, p.y + Math.sin(a) * bw * 0.35, bw * 0.3, 0, Math.PI * 2); } c.fill(); c.beginPath(); c.fillStyle = '#f7d774'; c.arc(p.x, p.y, bw * 0.15, 0, Math.PI * 2); c.fill(); return; }
          const side = i % 2 ? 1 : -1; c.save(); c.translate(p.x + p.nx * bw * 0.25 * side, p.y + p.ny * bw * 0.25 * side); c.rotate(p.a + side * 0.7); c.beginPath(); c.ellipse(0, 0, bw * 0.55, bw * 0.24, 0, 0, Math.PI * 2); c.fillStyle = i % 3 ? col : tmShade(col, 0.25); c.fill(); c.restore(); }); break; }
      case 'spikes': { stroke(bw * 0.6, tmShade(col, -0.4)); c.fillStyle = col; const L = bw * 1.1;
        for (const p of tmAlong(pts, Math.max(12, Math.round(r * 2 * Math.PI / (bw * 1.6 + 2))), cx, cy)) { const tx = Math.cos(p.a), ty = Math.sin(p.a); c.beginPath(); c.moveTo(p.x - tx * bw * 0.45, p.y - ty * bw * 0.45); c.lineTo(p.x + p.nx * L, p.y + p.ny * L); c.lineTo(p.x + tx * bw * 0.45, p.y + ty * bw * 0.45); c.closePath(); c.fill(); }
        stroke(bw * 0.5, col); stroke(Math.max(1, k), col2); break; }
    }
    c.restore();
    // name banner and number badge
    const font = (px, w) => (w || 700) + ' ' + Math.round(px) + 'px ' + (opt.font || 'Georgia,serif');
    if (st.banner && st.label) {
      const bh = S * 0.15, by = S * 0.78, bwid = S * 0.86;
      c.save(); c.fillStyle = st.bannerColor || tmShade(col, -0.35); c.strokeStyle = tmShade(col, 0.3); c.lineWidth = Math.max(1, 2 * k);
      c.beginPath(); c.moveTo(cx - bwid / 2 - bh * 0.35, by); c.lineTo(cx - bwid / 2, by + bh / 2); c.lineTo(cx - bwid / 2 - bh * 0.35, by + bh); c.lineTo(cx + bwid / 2 + bh * 0.35, by + bh); c.lineTo(cx + bwid / 2, by + bh / 2); c.lineTo(cx + bwid / 2 + bh * 0.35, by); c.closePath(); c.fill(); c.stroke();
      let fs = bh * 0.62; c.font = font(fs); while (fs > 6 && c.measureText(st.label).width > bwid * 0.92) { fs -= 1; c.font = font(fs); }
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#000'; c.shadowBlur = 3 * k; c.fillText(st.label, cx, by + bh / 2 + k); c.restore();
    }
    if (st.number) {
      const br = S * 0.12, bx = S - br - 4 * k, byy = br + 4 * k;
      c.save(); c.beginPath(); c.arc(bx, byy, br, 0, Math.PI * 2); c.fillStyle = st.numberColor || '#111'; c.fill(); c.lineWidth = Math.max(1, 3 * k); c.strokeStyle = col; c.stroke();
      c.fillStyle = '#fff'; c.font = font(br * (String(st.number).length > 2 ? 0.85 : 1.15)); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(st.number), bx, byy + k); c.restore();
    }
  }
  function openTokenMaker(onDone, opts) {
    opts = opts || {};
    const OUT = 400, P = 440;
    const m = layer('🪙 Token maker', true);
    const saved = LS.get('tf-tm2', null) || {};
    const st = Object.assign({ shape: 'circle', ring: 'metal', color: '#d4af37', color2: '#7a5a00', width: 12, bg: '#1d2233', bgMode: 'blur', inner: true, banner: false, label: opts.name || '', bannerColor: '', number: 0 }, saved,
      { img: null, x: 0, y: 0, z: 1, rot: 0, flip: false, label: opts.name || '', number: 0 });
    const cv = el('canvas', { width: P, height: P, class: 'tm-canvas', tabindex: 0, title: 'Drag to move the picture · scroll or pinch to zoom · arrow keys nudge' });
    const g = cv.getContext('2d');
    const minis = [96, 60, 36].map(sz => el('canvas', { width: sz * 2, height: sz * 2, style: 'width:' + sz + 'px;height:' + sz + 'px', title: 'How it looks on the map at ' + sz + ' px' }));
    const styleKeys = ['shape', 'ring', 'color', 'color2', 'width', 'bg', 'bgMode', 'inner', 'banner', 'bannerColor'];
    const remember = () => { const o = {}; for (const k of styleKeys) o[k] = st[k]; LS.set('tf-tm2', o); };
    let ringBtns = [];
    const draw = () => {
      tmRender(g, P, st, { font: mapFont() });
      if (!st.img) { g.save(); g.fillStyle = '#ffffffcc'; g.font = '600 17px ' + mapFont(); g.textAlign = 'center'; g.fillText('Drop, paste or pick a picture', P / 2, P / 2 - 6); g.font = '13px ' + mapFont(); g.fillStyle = '#ffffff99'; g.fillText('(Ctrl+V works too)', P / 2, P / 2 + 16); g.restore(); }
      for (const mc of minis) tmRender(mc.getContext('2d'), mc.width, st, { font: mapFont() });
    };
    const drawRings = () => { for (const [b, key] of ringBtns) { const c = b.querySelector('canvas'); tmRender(c.getContext('2d'), c.width, Object.assign({}, st, { ring: key, banner: false, number: 0, width: Math.max(st.width, 10) }), {}); b.classList.toggle('on', st.ring === key); } };
    const update = (patch, rings) => { Object.assign(st, patch || {}); remember(); draw(); if (rings !== false) drawRings(); syncInputs(); };
    // ---- picture in ----
    const setImg = (src, quiet) => {
      const im = new Image(); if (/^https?:/.test(src)) im.crossOrigin = 'anonymous';
      im.onload = () => { st.img = im; st.x = st.y = 0; st.z = 1; st.rot = 0; st.flip = false; update(); cv.focus(); };
      im.onerror = () => { if (!quiet) toast(/^https?:/.test(src) ? "That website doesn't let other apps use its pictures. Save the picture to your computer, then pick or drop the file." : "Couldn't open that picture", true); };
      im.src = src;
    };
    const fromFile = f => { if (!f || !/^image\//.test(f.type)) return toast('That is not a picture', true); const rd = new FileReader(); rd.onload = () => setImg(rd.result); rd.readAsDataURL(f); };
    const file = el('input', { type: 'file', accept: 'image/*', class: 'hidden', onchange: e => fromFile(e.target.files[0]) });
    const fromUrl = () => { const u = prompt('Paste the picture\'s web address (it must start with https://)'); if (u && /^https:\/\//.test(u.trim())) setImg(u.trim()); else if (u) toast('That is not a web address', true); };
    // ---- move / zoom on the picture ----
    const pointers = new Map(); let gesture = null;
    const scaleOf = () => P / cv.getBoundingClientRect().width;
    const zoomAt = (f, px, py) => { const nz = Math.max(0.1, Math.min(10, st.z * f)); const real = nz / st.z; const ox = (px - P / 2), oy = (py - P / 2); st.x = ox - (ox - st.x) * real; st.y = oy - (oy - st.y) * real; st.z = nz; update(null, false); };
    cv.addEventListener('pointerdown', e => { if (!st.img) return file.click(); pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { cv.setPointerCapture(e.pointerId); } catch (er) { }
      gesture = { ox: st.x, oy: st.y, z: st.z, pts: new Map([...pointers].map(([k, v]) => [k, Object.assign({}, v)])) }; cv.style.cursor = 'grabbing'; });
    cv.addEventListener('pointermove', e => {
      if (!pointers.has(e.pointerId) || !gesture) return; pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); const sc = scaleOf();
      const now = [...pointers.values()], was = [...gesture.pts.values()];
      if (now.length >= 2 && was.length >= 2) { const d0 = Math.hypot(was[0].x - was[1].x, was[0].y - was[1].y), d1 = Math.hypot(now[0].x - now[1].x, now[0].y - now[1].y); if (d0 > 5) { st.z = Math.max(0.1, Math.min(10, gesture.z * d1 / d0)); } }
      else { const p0 = was[0], p1 = now[0]; st.x = gesture.ox + (p1.x - p0.x) * sc; st.y = gesture.oy + (p1.y - p0.y) * sc; }
      update(null, false);
    });
    const up = e => { pointers.delete(e.pointerId); gesture = pointers.size ? { ox: st.x, oy: st.y, z: st.z, pts: new Map([...pointers].map(([k, v]) => [k, Object.assign({}, v)])) } : null; cv.style.cursor = ''; if (!pointers.size) drawRings(); };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', e => { if (!st.img) return; e.preventDefault(); const r = cv.getBoundingClientRect(), sc = scaleOf(); zoomAt(e.deltaY < 0 ? 1.08 : 1 / 1.08, (e.clientX - r.left) * sc, (e.clientY - r.top) * sc); clearTimeout(cv._t); cv._t = setTimeout(drawRings, 200); }, { passive: false });
    cv.addEventListener('keydown', e => { const d = e.shiftKey ? 10 : 2; const mv = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }[e.key]; if (mv && st.img) { e.preventDefault(); update({ x: st.x + mv[0], y: st.y + mv[1] }); } if ((e.key === '+' || e.key === '=') && st.img) update({ z: Math.min(10, st.z * 1.08) }); if (e.key === '-' && st.img) update({ z: Math.max(0.1, st.z / 1.08) }); });
    const box = m.closest('.overlay'); box.addEventListener('dragover', e => e.preventDefault()); box.addEventListener('drop', e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) fromFile(f); else { const u = e.dataTransfer.getData('text/uri-list') || e.dataTransfer.getData('text/plain'); if (/^https:/.test(u)) setImg(u.trim()); } });
    const onPaste = e => { if (!document.body.contains(cv)) return document.removeEventListener('paste', onPaste); const it = [...((e.clipboardData || {}).items || [])].find(i => i.type.startsWith('image/')); if (it) { e.preventDefault(); fromFile(it.getAsFile()); } };
    document.addEventListener('paste', onPaste);
    const fit = mode => { if (!st.img) return; const iw = st.img.naturalWidth, ih = st.img.naturalHeight; const cover = Math.max(1 / iw, 1 / ih), contain = Math.min(1 / iw, 1 / ih); update({ x: 0, y: mode === 'face' ? (ih > iw ? Math.min(60, (ih / iw - 1) * 200) : 0) : 0, z: mode === 'fit' ? contain / cover : mode === 'face' ? (ih > iw ? 1.25 : 1) : 1, rot: 0 }); };
    // ---- controls ----
    const sec = (title, ...kids) => el('div', { class: 'tm-sec' }, el('div', { class: 'tm-h', text: title }), ...kids);
    const zoomI = el('input', { type: 'range', min: 0.1, max: 6, step: 0.01, class: 'grow', oninput: e => update({ z: Number(e.target.value) }, false), onchange: drawRings });
    const rotI = el('input', { type: 'range', min: -180, max: 180, step: 1, class: 'grow', oninput: e => update({ rot: Number(e.target.value) }, false), onchange: drawRings });
    const widthI = el('input', { type: 'range', min: 3, max: 30, step: 1, class: 'grow', oninput: e => update({ width: Number(e.target.value) }, false), onchange: drawRings });
    const c1 = el('input', { type: 'color', title: 'Ring colour', oninput: e => update({ color: e.target.value }, false), onchange: drawRings });
    const c2 = el('input', { type: 'color', title: 'Second colour (accents, leaves, beads)', oninput: e => update({ color2: e.target.value }, false), onchange: drawRings });
    const bgI = el('input', { type: 'color', title: 'Background colour', oninput: e => update({ bg: e.target.value, bgMode: st.bgMode === 'blur' || st.bgMode === 'none' ? 'color' : st.bgMode }) });
    const labelI = el('input', { class: 'grow', placeholder: 'Name on the banner', value: st.label, oninput: e => update({ label: e.target.value, banner: !!e.target.value.trim() || st.banner }, false), onchange: drawRings });
    const bannerC = el('input', { type: 'checkbox', onchange: e => update({ banner: e.target.checked }) });
    const numI = el('input', { type: 'number', min: 0, max: 999, style: 'width:64px', title: 'A number in the corner, for telling the goblins apart (0 = none)', oninput: e => update({ number: Math.max(0, Math.min(999, parseInt(e.target.value, 10) || 0)) }, false) });
    const innerC = el('input', { type: 'checkbox', onchange: e => update({ inner: e.target.checked }) });
    const shapeBtns = TM_SHAPES.map(([k, ic, l]) => el('button', { class: 'small tm-chip', title: l, text: ic + ' ' + l.split(' ')[0], onclick: () => update({ shape: k }) }));
    const bgBtns = [['blur', 'Blurred picture'], ['color', 'Colour'], ['gradient', 'Soft glow'], ['none', 'See-through']].map(([k, l]) => el('button', { class: 'small tm-chip', text: l, onclick: () => update({ bgMode: k }) }));
    ringBtns = TM_RINGS.map(([k, l]) => [el('button', { class: 'tm-ring', title: l, onclick: () => update({ ring: k }) }, el('canvas', { width: 64, height: 64 }), el('span', { text: l })), k]);
    const swatches = (key) => el('div', { class: 'tm-swatches' }, ...TM_SWATCHES.map(([hex, l]) => el('button', { class: 'tm-sw', title: l, style: 'background:' + hex, onclick: () => update(key === 'color' ? { color: hex, color2: st.ring === 'metal' || st.ring === 'bevel' ? tmShade(hex, -0.5) : st.color2 } : { [key]: hex }) })));
    function syncInputs() {
      zoomI.value = st.z; rotI.value = st.rot; widthI.value = st.width; c1.value = st.color; c2.value = st.color2; bgI.value = st.bg; bannerC.checked = !!st.banner; innerC.checked = !!st.inner; numI.value = st.number || 0;
      shapeBtns.forEach((b, i) => b.classList.toggle('primary', TM_SHAPES[i][0] === st.shape)); bgBtns.forEach((b, i) => b.classList.toggle('primary', ['blur', 'color', 'gradient', 'none'][i] === st.bgMode));
    }
    // saved looks (style only, not the picture)
    const myLooks = () => LS.get('tf-tm-looks', []);
    const looksRow = el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' });
    const renderLooks = () => { looksRow.textContent = '';
      for (const [n, p] of TM_PRESETS) looksRow.append(el('button', { class: 'small ghost', text: n, title: 'Ready-made look', onclick: () => update(Object.assign({ inner: true, bg: st.bg }, p)) }));
      for (const [i, lk] of myLooks().entries()) looksRow.append(el('span', { class: 'tm-mylook' }, el('button', { class: 'small', text: '★ ' + lk.name, onclick: () => update(lk.style) }), el('button', { class: 'small ghost', text: '✕', title: 'Forget this look', onclick: () => { const a = myLooks(); a.splice(i, 1); LS.set('tf-tm-looks', a); renderLooks(); } })));
      looksRow.append(el('button', { class: 'small pink', text: '+ Save this look', onclick: () => { const n = prompt('Name for this look (e.g. "My party")'); if (!n) return; const o = {}; for (const k of styleKeys) o[k] = st[k]; const a = myLooks(); a.push({ name: n.slice(0, 24), style: o }); LS.set('tf-tm-looks', a.slice(-20)); renderLooks(); } }));
    };
    const keep = el('input', { type: 'checkbox', checked: LS.get('tf-tm-keep', false), onchange: e => LS.set('tf-tm-keep', e.target.checked) });
    const exportUrl = size => { const out = el('canvas', { width: size, height: size }); tmRender(out.getContext('2d'), size, st, { font: mapFont() }); let url; try { url = out.toDataURL('image/png'); if (url.length > 600000) url = out.toDataURL('image/webp', 0.92); } catch (e) { return null; } return url; };
    const finish = () => {
      if (!st.img) return toast('Pick a picture first', true);
      const url = exportUrl(OUT); if (!url) return toast("That picture can't be used (the website it came from blocks it). Save it to your computer and pick the file instead.", true);
      if (opts.keep !== false && keep.checked && typeof vaultPut === 'function') vaultPut({ id: N.uid(), kind: 'token', name: st.label || opts.name || 'Token', folder: '', look: { img: url, color: st.color, size: 1, faces: [], rot: 0, flip: false, name: st.label || opts.name || '' }, savedAt: Date.now() }).catch(() => { });
      document.removeEventListener('paste', onPaste); closeLayer(); onDone && onDone(url);
    };
    const dl = () => { if (!st.img) return toast('Pick a picture first', true); const u = exportUrl(512); if (!u) return toast("That picture can't be saved (the website it came from blocks it)", true); const a = el('a', { href: u, download: (st.label || 'token').replace(/[^\w -]/g, '') + '.png' }); document.body.append(a); a.click(); a.remove(); };
    m.append(el('div', { class: 'tm' },
      el('div', { class: 'tm-left' }, cv,
        el('div', { class: 'row', style: 'flex-wrap:wrap' }, el('button', { class: 'primary grow', text: '🖼 Pick a picture…', onclick: () => file.click() }), el('button', { class: 'ghost', text: '🔗 Web address', onclick: fromUrl }),
          opts.src ? el('button', { class: 'ghost', text: '👤 Current picture', onclick: () => setImg(opts.src) }) : null, file),
        el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' }, el('button', { class: 'small', text: '⤢ Fill', title: 'Picture fills the token', onclick: () => fit('fill') }), el('button', { class: 'small', text: '⤡ Show all', title: 'Whole picture fits inside', onclick: () => fit('fit') }),
          el('button', { class: 'small', text: '🙂 Face', title: 'Zoom towards the top, where faces usually are', onclick: () => fit('face') }), el('button', { class: 'small', text: '⇋ Flip', onclick: () => update({ flip: !st.flip }) }),
          el('button', { class: 'small', text: '⟲ Reset', onclick: () => update({ x: 0, y: 0, z: 1, rot: 0, flip: false }) })),
        el('div', { class: 'row' }, el('span', { class: 'dim', text: 'Zoom' }), zoomI), el('div', { class: 'row' }, el('span', { class: 'dim', text: 'Turn' }), rotI),
        el('div', { class: 'tm-minis' }, el('span', { class: 'dim', text: 'On the map:' }), ...minis),
        el('div', { class: 'row', style: 'margin-top:4px;flex-wrap:wrap' }, el('button', { class: 'ghost small', text: '⬇ Download PNG', onclick: dl }),
          opts.keep === false ? null : el('label', { class: 'row', style: 'font-size:.8rem', title: 'Also save this picture as a token in your Library' }, keep, '📦 Keep in my library')),
        el('button', { class: 'pink', style: 'padding:12px 22px;width:100%', text: opts.saveLabel || '✓ Use this token', onclick: finish })),
      el('div', { class: 'tm-right col' },
        sec('Quick looks', looksRow),
        sec('Shape', el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' }, ...shapeBtns)),
        sec('Ring', el('div', { class: 'tm-rings' }, ...ringBtns.map(x => x[0])), el('div', { class: 'row' }, el('span', { class: 'dim', text: 'Thickness' }), widthI)),
        sec('Colours', el('div', { class: 'row' }, el('span', { class: 'dim', style: 'width:70px', text: 'Ring' }), c1, swatches('color')),
          el('div', { class: 'row' }, el('span', { class: 'dim', style: 'width:70px', text: 'Accent' }), c2, swatches('color2'))),
        sec('Behind the picture', el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' }, ...bgBtns, bgI), el('label', { class: 'row' }, innerC, 'Shadow on the inside of the ring')),
        sec('Name & number', el('div', { class: 'row' }, el('label', { class: 'row' }, bannerC, 'Banner'), labelI), el('div', { class: 'row' }, el('span', { class: 'dim', text: 'Number in the corner' }), numI, el('span', { class: 'dim', style: 'font-size:.75rem', text: '0 = none' }))))));
    renderLooks(); syncInputs(); draw(); drawRings();
    if (opts.src) setImg(opts.src, true);
  }

  // ================= MONSTER LIBRARY (DM only) =================
  // Monsters from the core rules (if on for this game) and from this game's homebrew, ready to drop onto the map.
  async function openNpcLibrary() {
    if (!isGM()) return;
    const m = modal('🐉 Monster library', true);
    const E = ED();
    const c = useCore() ? await coreLoad(E) : {};
    const all = [];
    for (const d of homebrewDocs()) for (const mo of brewParsed(d).monsters) all.push({ src: d.title, cr: N.crNum(mo.cr), get: () => N.clone(mo), name: mo.name, sub: (mo.ctype || '') + ' · CR ' + (mo.cr || '?') + ' · AC ' + mo.ac + ' · ' + mo.hp.max + ' HP' });
    for (const it of (c.monsters || [])) all.push({ src: 'Core rules', cr: N.crNum(it.data.challenge_rating), get: () => N.fromSRDMonster(it.data), name: it.name, sub: (it.data.size || '') + ' ' + (it.data.type || '') + ' · CR ' + it.data.challenge_rating + ' · AC ' + ((Array.isArray(it.data.armor_class) ? it.data.armor_class[0].value : it.data.armor_class) || '?') + ' · ' + it.data.hit_points + ' HP' });
    const q = el('input', { class: 'grow', placeholder: 'Find a monster, e.g. goblin, dragon' });
    const crMin = el('input', { type: 'number', value: 0, min: 0, max: 30, style: 'width:60px', title: 'Lowest CR' }), crMax = el('input', { type: 'number', value: 30, min: 0, max: 30, style: 'width:60px', title: 'Highest CR' });
    const srcSel = el('select', null, el('option', { value: '', text: 'All sources' }), ...[...new Set(all.map(x => x.src))].map(s => el('option', { value: s, text: s })));
    const list = el('div', { class: 'col', style: 'gap:4px;max-height:60vh;overflow:auto' });
    const draw = () => {
      list.textContent = ''; const t = q.value.trim().toLowerCase(); let n = 0;
      for (const x of all.sort((a, b) => a.cr - b.cr || a.name.localeCompare(b.name))) {
        if (t && !x.name.toLowerCase().includes(t)) continue; if (x.cr < Number(crMin.value) || x.cr > Number(crMax.value)) continue; if (srcSel.value && x.src !== srcSel.value) continue; if (n++ > 300) break;
        list.append(el('div', { class: 'item' }, el('div', { class: 'grow' }, el('div', { style: 'font-weight:700', text: x.name }), el('div', { class: 'dim', style: 'font-size:.78rem', text: x.sub + ' · ' + x.src })),
          el('button', { class: 'small ghost', text: 'Look', onclick: () => previewMonster(x.get()) }),
          el('button', { class: 'small primary', text: '+ Add', title: 'Add to this game (DM only)', onclick: () => addMonster(x.get(), false) }),
          activeMap() ? el('button', { class: 'small pink', text: '+ Add & place', onclick: () => { addMonster(x.get(), true); closeModal(); } }) : null));
      }
      if (!list.children.length) list.append(el('div', { class: 'dim', text: all.length ? 'Nothing matches.' : (useCore() ? 'No monsters yet. Download the core rules in the Books tab, or import homebrew with monster stat blocks.' : 'The core rules are switched off for this game. Import homebrew with monster stat blocks.') }));
    };
    [q, crMin, crMax, srcSel].forEach(x => x.addEventListener('input', draw)); draw();
    m.append(el('div', { class: 'row', style: 'margin-bottom:8px;flex-wrap:wrap' }, q, el('label', { text: 'CR' }), crMin, el('span', { text: '–' }), crMax, srcSel), list,
      el('div', { class: 'row', style: 'margin-top:8px' }, el('button', { class: 'ghost', text: 'Paste a stat block…', title: 'Paste a monster stat block (Homebrewery or plain text)', onclick: () => { const mm = modal('Paste a stat block'); const ta = el('textarea', { style: 'width:100%;min-height:240px', placeholder: '## Goblin\n*Small humanoid*\n**Armor Class** 15\n**Hit Points** 7 (2d6)\n…' }); mm.append(ta, el('div', { class: 'row', style: 'margin-top:8px' }, el('div', { class: 'grow' }), el('button', { class: 'primary', text: 'Read it', onclick: () => { try { previewMonster(N.fromBrewMonster(ta.value)); } catch (e) { toast("Couldn't read that stat block", true); } } }))); } })));
  }
  function addMonster(sh, place) {
    sh.id = N.uid(); sh.ownerId = null; sh.kind = 'monster';
    const same = Object.values(S.sheets).filter(x => x.name === sh.name || x.name.startsWith(sh.name + ' #')).length; if (same) sh.name += ' #' + (same + 1);
    request({ type: 'sheet.upsert', sheet: sh }); toast(sh.name + ' added (DM only)');
    if (place) setTimeout(() => placeToken({ name: sh.name, color: '#b33a3a', sheetId: sh.id, size: sizeSquares(sh.size), img: sh.portrait || '' }), 60);
  }
  function previewMonster(s) {
    const E = ED(); const m = modal(s.name, true);
    const box = el('div', { class: 'brew statblock' });
    const ab = N.ABILS.map(a => '<td>' + N.abilScore(s, a) + ' (' + sign(N.abilMod(s, a)) + ')</td>').join('');
    const saves = N.ABILS.filter(a => s.abil[a].save).map(a => a + ' ' + sign(N.saveBonus(s, a, E))).join(', ');
    const skills = N.skillsOf(s).filter(k => s.skills[k[0]]).map(k => k[1] + ' ' + sign(N.skillBonus(s, k[0], E))).join(', ');
    const line = (k, v) => v ? '<p><b>' + N.esc(k) + '</b> ' + N.esc(v) + '</p>' : '';
    box.innerHTML = '<p><i>' + N.esc(s.ctype || s.size) + '</i></p><hr>' + line('Armor Class', String(s.ac)) + line('Hit Points', s.hp.max + (s.hitDice ? ' (' + s.hitDice + ')' : '')) + line('Speed', s.speedText || s.speed + ' ft.') + '<hr>' +
      '<table><tr>' + N.ABILS.map(a => '<th>' + a + '</th>').join('') + '</tr><tr>' + ab + '</tr></table><hr>' + line('Saving Throws', saves) + line('Skills', skills) + line('Damage Resistances', s.resist) + line('Damage Immunities', s.immune) + line('Damage Vulnerabilities', s.vuln) +
      line('Condition Immunities', s.condImmune) + line('Senses', s.senses) + line('Languages', s.languages) + line('Challenge', s.cr ? s.cr + ' (proficiency ' + sign(N.profBonus(s)) + ')' : '') + '<hr>' +
      s.features.filter(f => !f.kind || f.kind === 'trait').map(f => '<p><b><i>' + N.esc(f.name) + '.</i></b> ' + N.esc(f.text) + '</p>').join('') +
      (s.attacks.length || s.features.some(f => f.kind === 'action') ? '<h3>Actions</h3>' : '') + s.attacks.map(a => '<p><b><i>' + N.esc(a.name) + '.</i></b> ' + sign(N.attackInfo(s, a, E).hit) + ' to hit, ' + N.esc(a.range || '5') + ' ft. Hit: ' + N.esc(N.attackInfo(s, a, E).dmg) + ' ' + N.esc(a.type) + ' damage.</p>').join('') +
      ['action', 'bonus', 'reaction', 'legendary'].map(k => { const fs = s.features.filter(f => f.kind === k); return fs.length ? (k === 'action' ? '' : '<h3>' + ({ bonus: 'Bonus Actions', reaction: 'Reactions', legendary: 'Legendary Actions' })[k] + '</h3>') + fs.map(f => '<p><b><i>' + N.esc(f.name) + '.</i></b> ' + N.esc(f.text) + '</p>').join('') : ''; }).join('');
    m.append(box, isGM() ? el('div', { class: 'row', style: 'margin-top:10px' }, el('button', { class: 'ghost', text: '📦 Save to my library', onclick: async () => { const it = { id: N.uid(), kind: 'npc', name: s.name, folder: vaultFolder || '', sheet: N.clone(s), look: null, savedAt: Date.now() }; await vaultPut(it); toast('📦 Saved  + s.name +  to your library'); } }), el('div', { class: 'grow' }), el('button', { class: 'primary', text: '+ Add to game', onclick: () => { addMonster(N.clone(s), false); closeModal(); } }), activeMap() ? el('button', { class: 'pink', text: '+ Add & place on map', onclick: () => { addMonster(N.clone(s), true); closeModal(); } }) : null) : null);
  }

  // =====================================================================
  // MAP BAR (Roll20-style page bar), LAYERS, HOVER CARD, UNDO, GAME MENU, CONTROLS
  // =====================================================================

  // ---------- DM undo / redo (Ctrl+Z / Ctrl+Y) ----------
  const undoStack = [], redoStack = []; let undoing = false, undoOpen = null;
  const tokKeys = ['x', 'y', 'size', 'name', 'color', 'img', 'rot', 'flip', 'conds', 'hidden', 'layer', 'aura', 'elev', 'effects', 'light', 'vision', 'face', 'move'];
  function undoRecord(req, ops) {
    if (undoing || !isGM() || !S) return;
    const inv = [];
    for (const op of ops) {
      const m = S.maps[op.mapId];
      if (op.type === 'token.update' && m && m.tokens[op.id]) { const t = m.tokens[op.id]; const back = {}; for (const k of Object.keys(op.patch)) if (tokKeys.includes(k)) back[k] = N.clone(t[k] === undefined ? null : t[k]); if (Object.keys(back).length) inv.push({ type: 'token.update', mapId: op.mapId, id: op.id, patch: back, undo: true }); }
      else if (op.type === 'token.add') inv.push({ type: 'token.delete', mapId: op.mapId, id: op.token.id });
      else if (op.type === 'token.delete' && m && m.tokens[op.id]) inv.push({ type: 'token.add', mapId: op.mapId, token: N.clone(m.tokens[op.id]) });
      else if (op.type === 'draw.add') inv.push({ type: 'draw.delete', mapId: op.mapId, ids: [op.d.id] });
      else if (op.type === 'draw.delete' && m) for (const d of (m.drawings || []).filter(x => op.ids.includes(x.id))) inv.push({ type: 'draw.add', mapId: op.mapId, d: N.clone(d) });
      else if (op.type === 'tmpl.set' && m) { const ex = (m.tmpls || {})[op.t.id]; inv.push(ex ? { type: 'tmpl.set', mapId: op.mapId, t: N.clone(ex) } : { type: 'tmpl.delete', mapId: op.mapId, id: op.t.id }); }
      else if (op.type === 'tmpl.delete' && m && (m.tmpls || {})[op.id]) inv.push({ type: 'tmpl.set', mapId: op.mapId, t: N.clone(m.tmpls[op.id]) });
    }
    if (!inv.length) return;
    // actions sent together (a group drag, a multi-delete) undo together
    if (undoOpen && Date.now() - undoOpen.at < 60) { undoOpen.inv = inv.concat(undoOpen.inv); undoOpen.redo.push(N.clone(req)); return; }
    undoOpen = { at: Date.now(), inv, redo: [N.clone(req)], label: req.type };
    undoStack.push(undoOpen); if (undoStack.length > 60) undoStack.shift(); redoStack.length = 0;
  }
  const UNDO_WORDS = { 'token.update': 'token change', 'token.delete': 'delete', 'token.add': 'new token', 'draw.add': 'drawing', 'draw.delete': 'rubbed-out drawing', 'tmpl.set': 'spell area', 'tmpl.delete': 'removed spell area' };
  function doUndo(redo) {
    if (!isGM()) return toast('Only the DM can undo', true);
    const from = redo ? redoStack : undoStack, to = redo ? undoStack : redoStack; const e = from.pop(); undoOpen = null;
    if (!e) return toast(redo ? 'Nothing to redo' : 'Nothing to undo');
    undoing = true; try { for (const r of (redo ? e.redo : e.inv)) request(r); } finally { undoing = false; }
    to.push(e); toast((redo ? '↷ Redone: ' : '↶ Undone: ') + (UNDO_WORDS[e.label] || e.label.replace('.', ' ')));
  }

  // ---------- layers (DM): map pictures under the tokens, the token layer, a DM-only layer ----------
  let curLayer = 'tokens';
  const LAYER_INFO = [['map', '🗺 Map', 'Pictures under the tokens: tables, rugs, extra map pieces'], ['tokens', '♟ Tokens', 'Characters, monsters and things the players see'], ['gm', '🔒 DM only', 'Notes and tokens only you can see']];
  function setLayer(L) { curLayer = L; selSet.clear(); selected = null; renderLayerBar(); renderTokenHud(); draw(); }
  function renderLayerBar() {
    const bar = $('#layerbar'); if (!bar) return; const show = !!(S && isGM() && activeMap()); bar.classList.toggle('hidden', !show); if (!show) return; bar.textContent = '';
    bar.append(el('span', { class: 'lb-cap', text: 'Layer' }), ...LAYER_INFO.map(([k, l, t]) => el('button', { class: 'small' + (curLayer === k ? ' on' : ''), text: l, title: t + ' (L switches)', 'aria-pressed': String(curLayer === k), onclick: () => setLayer(k) })));
    if (curLayer === 'map') bar.append(el('button', { class: 'small primary', text: '＋ Picture', title: 'Add a picture to the map layer', onclick: addMapPicture }));
    if (curLayer === 'gm') bar.append(el('button', { class: 'small', text: '＋ Note token', title: 'A marker only you can see', onclick: () => { const m = activeMap(); const w = toWorld(W / 2, H / 2); const q = snapTok(m, w.x - m.grid.size / 2, w.y - m.grid.size / 2); request({ type: 'token.add', mapId: m.id, token: { name: 'DM note', color: '#9b4dff', x: q.x, y: q.y, layer: 'gm' } }); } }));
  }
  function addMapPicture() {
    const m = activeMap(); if (!m) return;
    pickImage(2048, (url, w, h, name) => { const g = m.grid.size; const size = Math.max(1, Math.min(10, Math.round(Math.max(w, h) / 200))); const c = toWorld(W / 2, H / 2); const p = size * g;
      const q = snapTok(m, c.x - p / 2, c.y - p / 2); request({ type: 'token.add', mapId: m.id, token: { name: (name || 'Picture').replace(/\.[^.]+$/, ''), img: url, x: q.x, y: q.y, size, layer: 'map', color: '#888888' } }); toast('Picture added to the map layer. Drag to place it; right-click to resize.'); });
  }
  function drawMapPic(t, m, v) {
    const p = tokenPx(t, m); const sp = shownPos(t, m); const im = getImg(t.img);
    const ar = im && im.naturalWidth ? im.naturalHeight / im.naturalWidth : 1; const w = p, h = p * ar;
    ctx.save(); if (isGM() && curLayer !== 'map') ctx.globalAlpha = 0.9;
    const rot = (t.rot || 0) * Math.PI / 180; ctx.translate(sp.x + w / 2, sp.y + h / 2); if (rot) ctx.rotate(rot); if (t.flip) ctx.scale(-1, 1);
    if (im) ctx.drawImage(im, -w / 2, -h / 2, w, h); else { ctx.fillStyle = t.color + '66'; ctx.fillRect(-w / 2, -h / 2, w, h); }
    if (isGM() && curLayer === 'map' && (selSet.has(t.id) || selected === t.id)) { ctx.strokeStyle = TH.t; ctx.lineWidth = 2 / v.z; ctx.setLineDash([6 / v.z, 4 / v.z]); ctx.strokeRect(-w / 2, -h / 2, w, h); }
    ctx.restore();
  }

  // ---------- hover card on tokens ----------
  let hoverT = null, hoverTimer = null;
  function hideHover() { clearTimeout(hoverTimer); hoverTimer = null; hoverT = null; const c = $('#hovercard'); if (c) c.classList.add('hidden'); }
  function hoverAt(e, t) {
    if (!LS.get('tf-hovercard', true) || drag || pan || selBox || (ruler && ruler.active) || !t || t.layer === 'map') return hideHover();
    if (hoverT === t.id) { placeHover(e); return; }
    hideHover(); hoverT = t.id; const sx = e.offsetX, sy = e.offsetY;
    hoverTimer = setTimeout(() => { if (hoverT === t.id) showHover(t, { offsetX: sx, offsetY: sy }); }, 350);
  }
  function placeHover(e) { const c = $('#hovercard'); if (!c || c.classList.contains('hidden')) return; const st = $('#stage').getBoundingClientRect(); let x = e.offsetX + 18, y = e.offsetY + 14; if (x + c.offsetWidth > st.width - 8) x = e.offsetX - c.offsetWidth - 14; if (y + c.offsetHeight > st.height - 8) y = st.height - c.offsetHeight - 8; c.style.left = x + 'px'; c.style.top = Math.max(8, y) + 'px'; }
  function showHover(t, e) {
    const m = activeMap(); const c = $('#hovercard'); if (!m || !c || !m.tokens[t.id]) return; t = m.tokens[t.id];
    const sh = t.sheetId && S.sheets[t.sheetId]; const E = ED(); const seeHp = isGM() || (sh && sh.ownerId === me.id);
    const mine = myTokenOnMap(); const dist = mine && mine.id !== t.id ? N.tokenDistance(m, mine, t) : null;
    c.textContent = '';
    c.append(el('div', { class: 'hc-top' }, el('b', { text: t.name || (sh && sh.name) || 'Token' }), dist != null ? el('span', { class: 'dim', text: dist + ' ' + N.gridUnit(m) + ' from ' + (mine.name || 'you') }) : null));
    if (sh) {
      const max = N.hpMax(sh, E), cur = sh.hp.cur; const st = N.hpStatus(sh, E);
      if (seeHp) { const pct = Math.max(0, Math.min(100, max ? cur / max * 100 : 0)); c.append(el('div', { class: 'hc-bar' }, el('i', { style: 'width:' + pct + '%;background:' + (pct > 50 ? 'var(--green)' : pct > 25 ? 'var(--t)' : 'var(--red)') }))); }
      c.append(el('div', { class: 'hc-line', text: (seeHp ? 'HP ' + cur + ' / ' + max + (sh.hp.temp ? ' (+' + sh.hp.temp + ' temp)' : '') : st.label) + (seeHp || isGM() ? ' · AC ' + sh.ac : '') + (N.tokenSpeed(S, t) != null ? ' · ' + N.tokenSpeed(S, t) + ' ft' : '') }));
    }
    const chips = [];
    for (const k of (t.conds || [])) { const cd = N.CONDITIONS.find(x => x[0] === k); chips.push(el('span', { class: 'hc-chip', text: (cd ? cd[2] + ' ' + cd[1] : k) })); }
    for (const ef of (t.effects || [])) chips.push(el('span', { class: 'hc-chip fx', text: '✨ ' + ef.name + (ef.rounds > 0 ? ' · ' + ef.rounds + ' round' + (ef.rounds === 1 ? '' : 's') : '') }));
    if (t.elev) chips.push(el('span', { class: 'hc-chip', text: (t.elev > 0 ? '↑ ' : '↓ ') + Math.abs(t.elev) + ' ft' }));
    if (isGM() && t.hidden) chips.push(el('span', { class: 'hc-chip', text: '🙈 hidden' })); if (isGM() && t.layer === 'gm') chips.push(el('span', { class: 'hc-chip', text: '🔒 DM layer' }));
    if (chips.length) c.append(el('div', { class: 'hc-chips' }, ...chips));
    if (sh) c.append(el('div', { class: 'hc-foot dim', text: 'Double-click to open the sheet' }));
    c.classList.remove('hidden'); placeHover(e);
  }
  cv.addEventListener('pointermove', e => { if (e.pointerType === 'touch' || !S || !activeMap()) return; const w = toWorld(e.offsetX, e.offsetY); hoverAt(e, tool === 'move' || tool === 'target' ? hitToken(w.x, w.y) : null); });
  cv.addEventListener('pointerleave', hideHover); cv.addEventListener('pointerdown', hideHover); cv.addEventListener('wheel', hideHover, { passive: true });

  // ---------- Game ▾ menu ----------
  { const btn = $('#gameBtn'), menu = $('#gameMenu');
    const close = () => { menu.classList.add('hidden'); btn.setAttribute('aria-expanded', 'false'); };
    btn.onclick = e => { e.stopPropagation(); const open = menu.classList.contains('hidden'); menu.classList.toggle('hidden', !open); btn.setAttribute('aria-expanded', String(open)); };
    menu.addEventListener('click', e => { if (e.target.closest('.gm-item') && e.target.closest('#webBtn') == null) close(); });
    document.addEventListener('pointerdown', e => { if (!e.target.closest('.gamemenu-wrap')) close(); });
    $('#connBtn').onclick = () => openConnection(); $('#keysBtn').onclick = () => openShortcuts(); }

  // ---------- controls & shortcuts (press ?) ----------
  function openShortcuts() {
    const md = modal('⌨ Controls'); const k = (...keys) => el('span', null, ...keys.map(x => el('kbd', { text: x })));
    const row = (what, how) => el('div', { class: 'kb-row' }, el('span', { text: what }), how);
    const col = (title, rows) => el('div', { class: 'kb-col' }, el('div', { class: 'section-h', text: title }), ...rows);
    md.append(el('div', { class: 'kb-grid' },
      col('Map', [row('Pan', el('span', null, k('Space'), ' + drag, or right-drag')), row('Zoom', el('span', null, k('+'), k('−'), ' or the wheel')), row('Fit the whole map', el('span', null, k('0'), ' or click the %')), row('Measure', el('span', null, k('R'), ' (ruler)')), row('Ping a spot', el('span', null, k('Alt'), ' + click')), row('Waypoint while measuring', k('Space'))]),
      col('Tokens', [row('Select several', el('span', null, 'drag a box, or ', k('Shift'), '-click')), row('Nudge one square', k('←', '→', '↑', '↓')), row('Waypoint while dragging', k('Space')), row('Rotate / flip', k('Q', 'E', 'F')), row('Open the sheet', el('span', { text: 'double-click' })), row('Token menu', el('span', { text: 'right-click' }))]),
      isGM() ? col('DM only', [row('Undo', k('Ctrl', 'Z')), row('Redo', k('Ctrl', 'Y')), row('Delete selection', k('Del')), row('Switch layer', k('L')), row('Hide / show token', k('H')), row('Move players', el('span', { text: 'drag ▼ Players in the map bar' }))]) : null,
      col('Chat', [row('Whisper', el('span', { class: 'mono', text: '/w Name message' })), row('Roll', el('span', { class: 'mono', text: '/r 1d20+5' })), row('Close windows', k('Esc'))])),
      el('label', { class: 'row', style: 'margin-top:10px;font-size:.85rem' }, el('input', { type: 'checkbox', checked: LS.get('tf-hovercard', true), onchange: e => LS.set('tf-hovercard', e.target.checked) }), 'Show a token card when the mouse rests on a token'));
  }
  document.addEventListener('keydown', e => {
    if (!S || !$('#table') || $('#table').classList.contains('hidden') || (e.target.matches && e.target.matches('input,textarea,select,[contenteditable]'))) return;
    if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === 'z' || e.key === 'Z')) { if ($('#overlay') || $('.notewin:focus-within')) return; e.preventDefault(); doUndo(e.shiftKey); return; }
    if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || e.key === 'Y')) { if ($('#overlay')) return; e.preventDefault(); doUndo(true); return; }
    if (e.ctrlKey || e.metaKey || e.altKey || $('#overlay')) return;
    if (e.key === '?') { e.preventDefault(); openShortcuts(); return; }
    if (e.key === '0') { fitView(true); return; }
    if ((e.key === 'r' || e.key === 'R') && !drag) { const b = $('#tools button[data-tool=ruler]'); if (b) b.click(); return; }
    if ((e.key === 'l' || e.key === 'L') && isGM()) { const i = LAYER_INFO.findIndex(x => x[0] === curLayer); setLayer(LAYER_INFO[(i + 1) % 3][0]); toast('Layer: ' + LAYER_INFO[(i + 1) % 3][1]); return; }
    if ((e.key === 'h' || e.key === 'H') && isGM() && (selected || selSet.size) && activeMap()) { const m = activeMap(); for (const id of new Set([...selSet, selected].filter(Boolean))) { const t = m.tokens[id]; if (t) request({ type: 'token.update', mapId: m.id, id, patch: { hidden: !t.hidden } }); } return; }
  });
  function keysTipOnce() { if (LS.get('tf-tip-keys', false)) return; LS.set('tf-tip-keys', true); setTimeout(() => toast('Tip: press ? to see all controls and shortcuts'), 1500); }

  // ---------- players moved to another map: a short fade ----------
  function movedFade(name) {
    const f = $('#mapfade'); if (!f) return; f.querySelector('b').textContent = name || 'another map';
    f.classList.remove('hidden', 'go'); void f.offsetWidth; f.classList.add('go'); clearTimeout(movedFade.t); movedFade.t = setTimeout(() => f.classList.add('hidden'), 1900);
  }

  // ---------- the map bar (DM) ----------
  const sortedMaps = () => Object.values(S.maps).sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0) || String(a.name).localeCompare(b.name));
  const thumbStyle = m => m.img ? 'background-image:url("' + m.img.replace(/"/g, '%22') + '")' : 'background:' + (m.bg || '#2b2418');
  function renderMapBar() {
    const bar = $('#mapbar'); if (!bar) return; const show = !!(S && isGM()); bar.classList.toggle('hidden', !show); $('#stage').classList.toggle('has-mapbar', show && LS.get('tf-mapbar', true)); if (!show) return;
    const open = LS.get('tf-mapbar', true); bar.classList.toggle('closed', !open); bar.textContent = '';
    const toggle = el('button', { class: 'small ghost mb-toggle', text: open ? '▴' : '🗺 Maps ▾', title: open ? 'Hide the map bar' : 'Show the map bar', 'aria-expanded': String(open), onclick: () => { LS.set('tf-mapbar', !open); renderMapBar(); renderLayerBar(); } });
    if (!open) { bar.append(toggle); return; }
    const players = Object.values(S.players).filter(p => p.id !== S.gmId);
    const split = id => players.filter(p => (S.playerMaps || {})[p.id] === id && S.maps[id]);
    const onMain = players.filter(p => !(S.playerMaps || {})[p.id] || !S.maps[(S.playerMaps || {})[p.id]]);
    const viewing = activeMap() && activeMap().id;
    const list = el('div', { class: 'mb-list', role: 'list' });
    for (const m of sortedMaps().filter(x => !x.archived)) {
      const main = m.id === S.activeMapId;
      const card = el('div', { class: 'mb-card' + (main ? ' main' : '') + (viewing === m.id ? ' viewing' : ''), role: 'listitem', draggable: 'true', title: m.name + ' · click to look at it (players stay where they are)', tabindex: '0' });
      const thumb = el('div', { class: 'mb-thumb', style: thumbStyle(m) },
        el('button', { class: 'mb-gear', title: 'Map settings', 'aria-label': 'Settings for ' + m.name, onclick: ev => { ev.stopPropagation(); openMapSetup({ map: m }); } }, '⚙'),
        viewing === m.id ? el('span', { class: 'mb-eye', text: '👁 viewing' }) : null);
      if (main) { const rib = el('div', { class: 'mb-ribbon', draggable: 'true', title: 'Drag onto another map to move everyone there', text: '▼ Players (' + onMain.length + ')' });
        rib.addEventListener('dragstart', ev => { ev.stopPropagation(); ev.dataTransfer.setData('text/plain', 'players'); ev.dataTransfer.effectAllowed = 'move'; }); thumb.append(rib); }
      const chips = el('div', { class: 'mb-chips' }, ...split(m.id).map(p => { const c = el('span', { class: 'mb-chip', draggable: 'true', style: 'border-color:' + p.color, title: 'Drag ' + p.name + ' onto another map', text: p.name });
        c.addEventListener('dragstart', ev => { ev.stopPropagation(); ev.dataTransfer.setData('text/plain', 'player:' + p.id); }); return c; }));
      card.append(thumb, chips, el('div', { class: 'mb-name', text: m.name }));
      card.onclick = () => { gmView = m.id; fitView(false); renderAll(); toolPanel(); };
      card.onkeydown = ev => { if (ev.key === 'Enter') card.onclick(); };
      card.addEventListener('contextmenu', ev => { ev.preventDefault(); mapMenu(m, ev.clientX, ev.clientY); });
      card.addEventListener('dragstart', ev => { ev.dataTransfer.setData('text/plain', 'map:' + m.id); });
      card.addEventListener('dragover', ev => { ev.preventDefault(); card.classList.add('drop'); });
      card.addEventListener('dragleave', () => card.classList.remove('drop'));
      card.addEventListener('drop', ev => { ev.preventDefault(); card.classList.remove('drop'); dropOnMap(ev.dataTransfer.getData('text/plain'), m); });
      list.append(card);
    }
    // the players who are on their own map but not on any shown map, plus a hint for an empty game
    list.append(el('button', { class: 'mb-card mb-new', title: 'New map', 'aria-label': 'New map', onclick: ev => newMapMenu(ev.currentTarget) }, el('div', { class: 'mb-thumb plus', text: '+' }), el('div', { class: 'mb-name', text: 'New map' })));
    const arch = sortedMaps().filter(x => x.archived);
    bar.append(toggle, list, el('div', { class: 'mb-side' },
      el('div', { class: 'dim', text: 'Drag ▼ Players to move everyone · drag a name to move one player' }),
      arch.length ? el('button', { class: 'small ghost', text: '🗄 ' + arch.length + ' archived', onclick: ev => archiveMenu(ev.currentTarget) }) : null));
  }
  function dropOnMap(what, m) {
    if (!what) return;
    if (what === 'players') { request({ type: 'map.activate', id: m.id, everyone: true }); gmView = m.id; toast('Everyone moved to ' + m.name); return; }
    if (what.startsWith('player:')) { const pid = what.slice(7); const p = S.players[pid]; request({ type: 'player.map', pid, mapId: m.id === S.activeMapId ? null : m.id }); toast((p ? p.name : 'Player') + ' moved to ' + m.name); return; }
    if (what.startsWith('map:')) { const id = what.slice(4); if (id === m.id) return; const list = sortedMaps().filter(x => !x.archived && x.id !== id); const at = list.findIndex(x => x.id === m.id); list.splice(at, 0, S.maps[id]);
      list.forEach((x, i) => { if ((Number(x.order) || 0) !== i + 1) request({ type: 'map.update', id: x.id, patch: { order: i + 1 } }); }); }
  }
  function popAt(x, y, items) { $$('.popover').forEach(p => p.remove()); const pop = el('div', { class: 'popover mb-pop', role: 'menu' }, ...items.filter(Boolean).map(([l, fn, cls]) => el('button', { class: 'small ghost ' + (cls || ''), role: 'menuitem', text: l, onclick: () => { pop.remove(); fn(); } })));
    document.body.append(pop); pop.style.left = Math.min(x, innerWidth - pop.offsetWidth - 8) + 'px'; pop.style.top = Math.min(y, innerHeight - pop.offsetHeight - 8) + 'px';
    setTimeout(() => document.addEventListener('pointerdown', function off(e) { if (!pop.contains(e.target)) { pop.remove(); document.removeEventListener('pointerdown', off); } }), 0); }
  function mapMenu(m, x, y) {
    popAt(x, y, [
      m.id === S.activeMapId ? null : ['⭐ Move everyone here', () => dropOnMap('players', m)],
      ['⚙ Settings…', () => openMapSetup({ map: m })],
      ['✎ Rename…', () => askText('Rename map', m.name, v => { if (v && v.trim()) request({ type: 'map.update', id: m.id, patch: { name: v.trim() } }); })],
      ['⧉ Duplicate', () => request({ type: 'map.duplicate', id: m.id })],
      m.id === S.activeMapId ? null : ['🗄 Archive', () => request({ type: 'map.update', id: m.id, patch: { archived: true } })],
      ['✕ Delete…', () => askConfirm('Delete map "' + m.name + '"?', 'Its tokens are deleted too.', 'Delete', () => request({ type: 'map.delete', id: m.id })), 'danger']]);
  }
  function newMapMenu(btn) { const r = btn.getBoundingClientRect(); const q = LS.get('tf-map-quality', 4096);
    popAt(r.left, r.bottom + 4, [['⬆ Upload a map picture…', () => pickImage(q, (url, w, h, name) => openMapSetup({ name: name.replace(/\.[^.]+$/, ''), img: url, w, h }))], ['＋ Blank map…', () => openMapSetup({ name: 'Blank map' })]]); }
  function archiveMenu(btn) { const r = btn.getBoundingClientRect();
    popAt(r.left - 120, r.bottom + 4, sortedMaps().filter(x => x.archived).map(m => ['↩ Restore "' + m.name + '"', () => request({ type: 'map.update', id: m.id, patch: { archived: false } })])); }

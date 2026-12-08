(function (global) {
  "use strict";

  const PIXEL_SCALE = 3;

  function makeCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }

  function renderGrid(rows, palette, scale = PIXEL_SCALE, flipX = false) {
    const h = rows.length;
    const w = rows[0].length;
    const canvas = makeCanvas(w * scale, h * scale);
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;

    for (let y = 0; y < h; y++) {
      const row = rows[y];
      for (let x = 0; x < w; x++) {
        const ch = row[x];
        if (ch === "." || ch === " ") continue;
        const color = palette[ch];
        if (!color) continue;
        ctx.fillStyle = color;
        const drawX = flipX ? (w - 1 - x) * scale : x * scale;
        ctx.fillRect(drawX, y * scale, scale, scale);
      }
    }
    return canvas;
  }

  function makePair(rows, palette, scale = PIXEL_SCALE) {
    return {
      right: renderGrid(rows, palette, scale, false),
      left: renderGrid(rows, palette, scale, true),
    };
  }

  // ---------- PALETTES ----------
  const PLAYER_PAL = {
    K: "#1d100c", // dark outline
    H: "#d9a95b", // hat main
    h: "#a37332", // hat shadow
    b: "#f5d794", // hat highlight
    S: "#f3c194", // skin
    s: "#cf9362", // skin shade
    E: "#1d100c", // eye
    W: "#ffffff", // eye white
    R: "#d6322b", // scarf red
    r: "#8c1915", // scarf shadow
    T: "#2b6ca3", // tunic blue
    t: "#1b466e", // tunic shadow
    G: "#f2c14e", // gold buckle/trim
    P: "#6e472b", // pants/boots
    p: "#422715", // boot shadow
  };

  const COBRA_PAL = {
    K: "#2b0303", // deep maroon outline
    R: "#e62424", // bright red scales
    L: "#ff5c4d", // crimson highlight
    D: "#a31014", // dark red shade
    B: "#ffd166", // gold hood/belly stripe
    b: "#d48f2a", // dark gold belly
    Y: "#fff04d", // glowing yellow eye
    P: "#ff789e", // forked tongue
    W: "#fff5e6", // fang glint
  };

  const WING_PAL = {
    ...COBRA_PAL,
    N: "#780b12", // wing membrane dark red
    M: "#c41d24", // wing membrane mid
    F: "#ff944d", // wing feather/tip
  };

  const COIN_PAL = {
    K: "#4a2a04", // bronze outline
    G: "#ffd700", // gold
    L: "#fff7a8", // bright glint
    D: "#d48806", // shaded gold
    A: "#a86103", // deep gold
  };

  const HEART_PAL = {
    K: "#2b0509",
    R: "#f02e3a",
    L: "#ff8c94",
    D: "#990f1d",
    E: "#4a2b2e",
    e: "#2e191b",
  };

  const TILE_PAL = {
    K: "#4f3116", // dark outline/crack
    S: "#e2b06b", // sandstone main
    L: "#f7d494", // sandstone top highlight
    M: "#c9924d", // sandstone mid
    D: "#9c682e", // sandstone shadow
    B: "#73461a", // deep brick groove
    G: "#e8ba48", // gold hieroglyph trim
    T: "#2d6a7a", // turquoise trim
    P: "#e6392f", // danger spike/ruby
    I: "#c7ced4", // spike steel
    i: "#7d8894", // spike shade
  };

  // ---------- EXPLORER SPRITES (16x18) ----------
  const PLAYER_IDLE = [
    ".....KKKKKK.....",
    "....KbbbbbbK....",
    "...KHHHHHHHHK...",
    ".KKhhhhhhhhhhKK.",
    "KhhhhhhhhhhhhhhK",
    "...KSSSSSSSSK...",
    "...KSSWESSWEK...",
    "...KSSSSSSSSK...",
    "....KRRRRRRK....",
    "...KrrTTTTTTK...",
    "..KTTGGGGGGTTK..",
    "..KTTtTTTTtTTK..",
    "..KSSKGGGGKSSK..",
    "...KKKPPPPKKK...",
    "....KPPPPPPK....",
    "....KPPKKPPK....",
    "....KppKKppK....",
    "....KKKKKKKK....",
  ];

  const PLAYER_RUN_0 = [
    ".....KKKKKK.....",
    "....KbbbbbbK....",
    "...KHHHHHHHHK...",
    ".KKhhhhhhhhhhKK.",
    "KhhhhhhhhhhhhhhK",
    "...KSSSSSSSSK...",
    "...KSSWESSWEK...",
    "...KSSSSSSSSK...",
    "....KRRRRRRK....",
    "..KrrrTTTTTTK...",
    ".KSSKGGGGGGTTK..",
    "..KKKtTTTTtSSK..",
    "....KGGGGGGKK...",
    "...KPPPPPPPPK...",
    "..KPPK....KPPK..",
    "..KppK....KppK..",
    "..KKKK....KKKK..",
    "................",
  ];

  const PLAYER_RUN_1 = [
    "................",
    ".....KKKKKK.....",
    "....KbbbbbbK....",
    "...KHHHHHHHHK...",
    ".KKhhhhhhhhhhKK.",
    "KhhhhhhhhhhhhhhK",
    "...KSSSSSSSSK...",
    "...KSSWESSWEK...",
    "...KSSSSSSSSK...",
    "....KRRRRRRK....",
    "...KrrTTTTTTK...",
    "...KTTGGGGTTK...",
    "...KSSKGGKSSK...",
    "....KKPPPPKK....",
    "....KPPPPPPK....",
    ".....KPPKPPK....",
    ".....KppKppK....",
    ".....KKKKKKK....",
  ];

  const PLAYER_RUN_2 = [
    ".....KKKKKK.....",
    "....KbbbbbbK....",
    "...KHHHHHHHHK...",
    ".KKhhhhhhhhhhKK.",
    "KhhhhhhhhhhhhhhK",
    "...KSSSSSSSSK...",
    "...KSSWESSWEK...",
    "...KSSSSSSSSK...",
    "....KRRRRRRK....",
    "...KrrTTTTTTKK..",
    "...KTTGGGGGGSSK.",
    "...KSSKtTTtKKK..",
    "....KKGGGGGGK...",
    "....KPPPPPPPK...",
    "...KPPK...KPPK..",
    "...KppK...KppK..",
    "...KKKK...KKKK..",
    "................",
  ];

  const PLAYER_JUMP = [
    ".....KKKKKK.....",
    "....KbbbbbbK....",
    "...KHHHHHHHHK...",
    ".KKhhhhhhhhhhKK.",
    "KhhhhhhhhhhhhhhK",
    "...KSSSSSSSSK...",
    "...KSSWESSWEK...",
    "...KSSSSSSSSK...",
    "..KKKRRRRRRKKK..",
    ".KSSKTTTTTTKSSK.",
    "..KKKGGGGGGKKK..",
    "....KtTTTTtK....",
    "....KGGGGGGK....",
    "...KPPPPPPPPK...",
    "..KPPK....KPPK..",
    "..KppK....KppK..",
    "..KKKK....KKKK..",
    "................",
  ];

  const PLAYER_HURT = [
    ".....KKKKKK.....",
    "....KRRRRRRK....",
    "...KRRRRRRRRK...",
    ".KKrrrrrrrrrrKK.",
    "KrrrrrrrrrrrrrrK",
    "...KSSSSSSSSK...",
    "...KSKESSKEK....",
    "...KSSSSSSSSK...",
    "....KRRRRRRK....",
    "..KSSKTTTTKSSK..",
    "..KKKGGGGGGKKK..",
    "....KTTTTTTK....",
    "....KPPPPPPK....",
    "...KPPK..KPPK...",
    "..KppK....KppK..",
    "..KKKK....KKKK..",
    "................",
    "................",
  ];

  // ---------- RED GROUND COBRA (18x16) ----------
  const COBRA_0 = [
    ".....KKKKKK.......",
    "....KLLLLLLK......",
    "...KLRRRRRRLK.....",
    "..KLRRYKKYRRLK....",
    "..KLRKBRRBKRLK..PP",
    "..KDRRBRRBRRDK.PP.",
    "..KDRRRRRRRRDKKP..",
    "...KDRRBBBRRDK....",
    "....KDRBBBRDK.....",
    "....KDRBBBRDK.....",
    "...KDRRRBRRRDK....",
    "..KDRRRBBBDRRRK...",
    ".KDRRBBBBBBBDRRK..",
    "KDRRBBBBBBBBBBDRK.",
    "KDDDDDDDDDDDDDDDK.",
    ".KKKKKKKKKKKKKKK..",
  ];

  const COBRA_1 = [
    "......KKKKKK......",
    ".....KLLLLLLK.....",
    "....KLRRRRRRLK....",
    "...KLRRYKKYRRLK...",
    "...KLRKBRRBKRLK.PP",
    "...KDRRBRRBRRDKPP.",
    "...KDRRRRRRRRDKP..",
    "....KDRRBBBRRDK...",
    ".....KDRBBBRDK....",
    "....KDRRBBBRDK....",
    "...KDRRBBBDRRRK...",
    "..KDRRBBBBBDRRRK..",
    ".KDRRBBBBBBBDRRRK.",
    "KDRRBBBBBBBBBBDRRK",
    "KDDDDDDDDDDDDDDDDK",
    ".KKKKKKKKKKKKKKKK.",
  ];

  const COBRA_2 = [
    "....KKKKKK........",
    "...KLLLLLLK.......",
    "..KLRRRRRRLK......",
    ".KLRRYKKYRRLK.....",
    ".KLRKBRRBKRLK.PP..",
    ".KDRRBRRBRRDKPP...",
    ".KDRRRRRRRRDKP....",
    "..KDRRBBBRRDK.....",
    "...KDRBBBRDK......",
    "...KDRBBBRDK......",
    "..KDRRRBRRRDK.....",
    ".KDRRRBBBDRRRK....",
    "KDRRBBBBBBBDRRRK..",
    "KDRBBBBBBBBBDRRRK.",
    "KDDDDDDDDDDDDDDDK.",
    ".KKKKKKKKKKKKKKK..",
  ];

  const COBRA_SQUASH = [
    "..................",
    "..................",
    "..................",
    "..................",
    "..................",
    "..................",
    "..................",
    "..................",
    "..................",
    "....KKKKKKKKKK....",
    "..KKLLLLLLLLLLKK..",
    ".KLRRYKKRRKKYRRLK.",
    "KDRRBBBBBBBBBBDRRK",
    "KDDDDDDDDDDDDDDDDK",
    ".KKKKKKKKKKKKKKKK.",
    "..................",
  ];

  // ---------- FLYING RED COBRA (22x18) ----------
  const FLY_COBRA_UP = [
    ".KKKK............KKKK.",
    "KFFMMK..........KMMFFK",
    "KFFMMNK........KNMMFFK",
    ".KFMMNNK.KKKK.KNNMMFK.",
    "..KMMNNNKLLLLKNNNMMK..",
    "...KMNKKLRRRRLKKNMK...",
    "....KKKLRRYKYRRLKK....",
    "......KLRRBBBRRLK.PP..",
    "......KDRRWWWRRDKPP...",
    ".......KDRBBBRDK......",
    ".......KDRBBBRDK......",
    "......KDRRBBBRDK......",
    ".....KDRRBBDRRDK......",
    ".....KDRBBDRRDK.......",
    "......KDRBDRDK........",
    ".......KDRRDK.........",
    "........KKKK..........",
    "......................",
  ];

  const FLY_COBRA_MID = [
    "......................",
    "........KKKKKK........",
    ".......KLLLLLLK.......",
    ".KKKK.KLRRRRRRLK.KKKK.",
    "KFFMMKKLRRYKYRRLKKMMFK",
    "KFMNNNKLRRBBBRRLKNNMFK",
    ".KMNNNKDRRWWWRRDKNNMK.",
    "..KKKK.KDRBBBRDK.KKK..",
    ".......KDRBBBRDK......",
    "......KDRRBBBRDK......",
    ".....KDRRBBDRRDK......",
    ".....KDRBBDRRDK.......",
    "......KDRBDRDK........",
    ".......KDRRDK.........",
    "........KKKK..........",
    "......................",
    "......................",
    "......................",
  ];

  const FLY_COBRA_DOWN = [
    "......................",
    "........KKKKKK........",
    ".......KLLLLLLK.......",
    "......KLRRRRRRLK......",
    ".....KLRRYKKYRRLK.....",
    ".....KLRRBBBBRRLK.PP..",
    ".....KDRRWWWWWRDKPP...",
    "...KKK.KDRBBBRDK.KKK..",
    "..KNNKKKDRBBBRDK.KNNK.",
    ".KMMNNKDRRBBBRDK.KNNMK",
    "KFFMMNKDRRBBDRRDKNMMFK",
    "KFFMMK.KDRBBDRRDKKMFFK",
    ".KKKK...KDRBDRDK..KKK.",
    ".........KDRRDK.......",
    "..........KKKK........",
    "......................",
    "......................",
    "......................",
  ];

  // ---------- GOLD COIN (12x12) ----------
  const COIN_0 = [
    "...KKKKKK...",
    "..KGGGGGGK..",
    ".KGGLLLLGGK.",
    "KGGLLAAALGGK",
    "KGGLLAKALGGK",
    "KGGLLAAALGGK",
    "KGGLLAKALGGK",
    "KGGLLAKALGGK",
    "KGGDDAAADGGK",
    ".KGGDDDDGGK.",
    "..KGGGGGGK..",
    "...KKKKKK...",
  ];

  const COIN_1 = [
    "....KKKK....",
    "...KGGGGK...",
    "..KGGLLGGK..",
    "..KGGLAGGK..",
    "..KGGLAGGK..",
    "..KGGLAGGK..",
    "..KGGLAGGK..",
    "..KGGLAGGK..",
    "..KGGDAGGK..",
    "..KGGDDGGK..",
    "...KGGGGK...",
    "....KKKK....",
  ];

  const COIN_2 = [
    ".....KK.....",
    "....KLLK....",
    "....KGGK....",
    "....KGLK....",
    "....KGLK....",
    "....KGLK....",
    "....KGLK....",
    "....KGLK....",
    "....KGDK....",
    "....KGGK....",
    "....KGGK....",
    ".....KK.....",
  ];

  const COIN_3 = [
    "....KKKK....",
    "...KGGGGK...",
    "..KGGDDGGK..",
    "..KGGADGGK..",
    "..KGGADGGK..",
    "..KGGADGGK..",
    "..KGGADGGK..",
    "..KGGADGGK..",
    "..KGGLDGGK..",
    "..KGGLLGGK..",
    "...KGGGGK...",
    "....KKKK....",
  ];

  // ---------- HEART (11x10) ----------
  const HEART_FULL = [
    ".KKK...KKK.",
    "KLLRK.KRRRK",
    "KLRLRKRDRRK",
    "KRRRRRRRRDK",
    "KRRRRRRRDDK",
    ".KRRRRRDDK.",
    "..KRRRDDK..",
    "...KRRDK...",
    "....KDK....",
    ".....K.....",
  ];

  const HEART_EMPTY = [
    ".KKK...KKK.",
    "KEEEK.KEEEK",
    "KEeEEKEeEEK",
    "KEEEEEEEEeK",
    "KEEEEEEEeeK",
    ".KEEEEEeeK.",
    "..KEEEeeK..",
    "...KEEeeK..",
    "....KeK....",
    ".....K.....",
  ];

  // ---------- SANDSTONE TILES (16x16) ----------
  const TILE_GROUND_TOP = [
    "LLLLLLLLLLLLLLLL",
    "LLLSLLLSLLLLSLLL",
    "SSSSSSSSSSSSSSSS",
    "GGGGGGGGGGGGGGGG",
    "TTTTGGGGTTTTGGGG",
    "KKKKKKKKKKKKKKKK",
    "SSSMSSSKSSSMSSSK",
    "SMMMMMMKSMMMMMMK",
    "SMMDMMMKSMMDMMMK",
    "KKKKKKKKKKKKKKKK",
    "SSKSSSSSMSSSKSSS",
    "MMKSMMMMMMMMKSMM",
    "DDKSMMDDMMMMKSDD",
    "KKKKKKKKKKKKKKKK",
    "SSSMSSSKSSSMSSSK",
    "DDDDDDDKDDDDDDDK",
  ];

  const TILE_GROUND_DEEP = [
    "DDDDMMMKDDDDMMMK",
    "DDDDDDDKDDDDDDDK",
    "BBBBBBBBBBBBBBBB",
    "DDKDDDDMMMDKDDDD",
    "DDKDDDDDDDDKDDDD",
    "BBBBBBBBBBBBBBBB",
    "DDDDMMMKDDDDMMMK",
    "DDDDDDDKDDDDDDDK",
    "BBBBBBBBBBBBBBBB",
    "DDKDDDDMMMDKDDDD",
    "DDKDDDDDDDDKDDDD",
    "BBBBBBBBBBBBBBBB",
    "DDDDMMMKDDDDMMMK",
    "DDDDDDDKDDDDDDDK",
    "BBBBBBBBBBBBBBBB",
    "DDDDDDDDDDDDDDDD",
  ];

  const TILE_PLATFORM = [
    "LLLLLLLLLLLLLLLL",
    "LSSSLSSSSSLSSSSL",
    "GGGGTTTTTTTTGGGG",
    "KKKKKKKKKKKKKKKK",
    "SSSMSSSKSSSMSSSK",
    "SMMDMMMKSMMDMMMK",
    "KKKKKKKKKKKKKKKK",
    ".BBBBBBBBBBBBBB.",
  ];

  const TILE_PIT_SPIKES = [
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "....I......I....",
    "...IIi....IIi...",
    "...IIi....IIi...",
    "..IIIIi..IIIIi..",
    "..IIPIi..IIPIi..",
    ".IIIIIIiIIIIIIi.",
    ".KIIPIIKKIIPIIK.",
    "KKKKKKKKKKKKKKKK",
    "BBBBBBBBBBBBBBBB",
    "KKKKKKKKKKKKKKKK",
  ];

  // ---------- TEMPLE GOAL PORTAL (24x28) ----------
  const TEMPLE_GOAL = [
    "...........KK...........",
    "..........KGGK..........",
    ".........KGLLGK.........",
    "........KGGGGGGK........",
    ".......KGGDDDDGGK.......",
    "......KKKKKKKKKKKK......",
    ".....KLLLLLLLLLLLLK.....",
    "....KSSSSSSSSSSSSSSK....",
    "...KTTTTGGGGGGGGTTTTK...",
    "..KKKKKKKKKKKKKKKKKKKK..",
    "..KSSKSSSSSSSSSSSSKSSK..",
    "..KSSKSSKKKKKKKKSSKSSK..",
    "..KMMKMKPPPPPPPPKMKMMK..",
    "..KMMKMKPGGGGGGPKMKMMK..",
    "..KMMKMKPGLLLLGPKMKMMK..",
    "..KMMKMKPGLKKLGPKMKMMK..",
    "..KMMKMKPGLKKLGPKMKMMK..",
    "..KMMKMKPGGGGGGPKMKMMK..",
    "..KMMKMKPPPPPPPPKMKMMK..",
    "..KMMKMKPPPPPPPPKMKMMK..",
    "..KDDKDKPPPPPPPPKDKDDK..",
    "..KDDKDKPPPPPPPPKDKDDK..",
    "..KDDKDKPPPPPPPPKDKDDK..",
    "..KDDKDKPPPPPPPPKDKDDK..",
    ".KKKKKKKKKKKKKKKKKKKKKK.",
    "KLLLLLLLLLLLLLLLLLLLLLLK",
    "KSSSSSSSSSSSSSSSSSSSSSSK",
    "KKKKKKKKKKKKKKKKKKKKKKKK",
  ];

  const GOAL_PAL = {
    ...TILE_PAL,
    P: "#24112b", // mystical portal void
    G: "#ffd700",
    L: "#fff5b8",
  };

  // ---------- PIXEL-ART BACKGROUND: GREAT SPHINX (52x30) ----------
  const SPHINX_PAL = {
    K: "#3b2312", // dark stone outline
    L: "#ebc483", // sun-lit sandstone
    S: "#cf9e59", // mid sandstone
    D: "#9c6c34", // shaded sandstone
    B: "#6e471e", // deep shadow
    N: "#265482", // pharaoh headdress blue
    G: "#e3b342", // pharaoh headdress gold
    E: "#29160a", // carved eye/mouth
  };

  const SPHINX_ROWS = [
    "....................................KKKKKKKK........",
    "...................................KGGGGGGGGK.......",
    "..................................KGNNNNNNNNGK......",
    ".................................KGNSSSSSSSSNGK.....",
    "................................KGNSSLLSSLLSSNGK....",
    "...............................KGNSSSLESSELSNSGK....",
    "...............................KGNSSSSSSLLSSNSGK....",
    "...............................KGNSSSSSEESSSNSGK....",
    "..............................KGNSSSSSSDDSSSSNGK....",
    "..............................KGGNNNKKKKKKKKNNGK....",
    "...............................KKKKKDDDDDDDDKKKK....",
    ".....................KKKKKKKKKK....KDDDDDDDDK.......",
    "..................KKKLLLLLLLLLLKKKKKDDDDDDDDK.......",
    "................KKLLLLLLLLLLLLLLLLSSDDDDDDDDK.......",
    "..............KKLLLLLLLLSSSSSSSSSSSSDDDDDDDDK.......",
    ".............KLLLLLLLSSSSSSSSSSSSSSSSDDDDDDDK.......",
    "............KLLLLLLSSSSSSSSSSSSSSSSSSSDDDDDDK.......",
    "...........KLLLLLLSSSSSSSSSSSDDDDDDDDDDDDDDDK.......",
    "..........KLLLLLLSSSSSSSSSSDDDDDDDDDDDDDDDDDK.......",
    "..........KLLLLLSSSSSSSSSSSDDDDDDDDDDDDDDDDDK.......",
    ".........KLLLLLLSSSSSSSSSSDDDDDDDDDDDDDDDDDDK.......",
    "..KKKKKKKKLLLLLSSSSSSSSSSSDDDDDDDDDDDDDDDDDDK.......",
    ".KLLLLLLLLLLLLLSSSSSSSSSSDDDDDDDDDDDDDDDDDDDK.......",
    "KLLLLLLLLLLLLLLSSSSSSSSSSDDDDDDDDDDDDDDDDDDDK.......",
    "KSSSSSSSSSSSSSSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.......",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.......",
    "KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK.......",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
  ];

  // ---------- PROCEDURAL PIXEL-ART PYRAMIDS ----------
  function buildPyramidCanvas(widthPx, heightPx, pixelBlock, withGoldCap) {
    const cols = Math.floor(widthPx / pixelBlock);
    const rows = Math.floor(heightPx / pixelBlock);
    const canvas = makeCanvas(cols * pixelBlock, rows * pixelBlock);
    const ctx = canvas.getContext("2d");
    const center = cols / 2;

    for (let y = 0; y < rows; y++) {
      const t = y / rows;
      const halfSpan = Math.max(1, Math.floor((cols / 2) * t));
      const leftX = Math.floor(center - halfSpan);
      const rightX = Math.ceil(center + halfSpan);
      const ridgeX = Math.floor(leftX + (rightX - leftX) * 0.58);
      const isCourseLine = y % 4 === 0;
      const isCap = withGoldCap && t < 0.16;

      for (let x = leftX; x <= rightX; x++) {
        let color;
        if (isCap) {
          color = x <= ridgeX ? "#ffd966" : "#c78e20";
          if (y === 0) color = "#fff4ad";
        } else if (x <= ridgeX) {
          color = isCourseLine ? "#c99550" : (x + y) % 7 === 0 ? "#f2cb88" : "#dfaf68";
        } else {
          color = isCourseLine ? "#754b20" : (x + y) % 6 === 0 ? "#8a5a28" : "#9c6a33";
        }
        if (x === leftX || x === rightX) {
          color = "#4a2c12";
        }
        ctx.fillStyle = color;
        ctx.fillRect(x * pixelBlock, y * pixelBlock, pixelBlock, pixelBlock);
      }
    }
    return canvas;
  }

  function buildSprites() {
    const sprites = {
      scale: PIXEL_SCALE,
      tileSize: 16 * PIXEL_SCALE, // 48px
      player: {
        idle: makePair(PLAYER_IDLE, PLAYER_PAL),
        run: [
          makePair(PLAYER_RUN_0, PLAYER_PAL),
          makePair(PLAYER_RUN_1, PLAYER_PAL),
          makePair(PLAYER_RUN_2, PLAYER_PAL),
          makePair(PLAYER_RUN_1, PLAYER_PAL),
        ],
        jump: makePair(PLAYER_JUMP, PLAYER_PAL),
        hurt: makePair(PLAYER_HURT, PLAYER_PAL),
      },
      cobra: {
        slither: [
          makePair(COBRA_0, COBRA_PAL),
          makePair(COBRA_1, COBRA_PAL),
          makePair(COBRA_2, COBRA_PAL),
          makePair(COBRA_1, COBRA_PAL),
        ],
        squash: makePair(COBRA_SQUASH, COBRA_PAL),
      },
      flyingCobra: {
        flap: [
          makePair(FLY_COBRA_UP, WING_PAL),
          makePair(FLY_COBRA_MID, WING_PAL),
          makePair(FLY_COBRA_DOWN, WING_PAL),
          makePair(FLY_COBRA_MID, WING_PAL),
        ],
      },
      coin: [
        renderGrid(COIN_0, COIN_PAL),
        renderGrid(COIN_1, COIN_PAL),
        renderGrid(COIN_2, COIN_PAL),
        renderGrid(COIN_3, COIN_PAL),
      ],
      heart: {
        full: renderGrid(HEART_FULL, HEART_PAL, 2),
        empty: renderGrid(HEART_EMPTY, HEART_PAL, 2),
      },
      tiles: {
        groundTop: renderGrid(TILE_GROUND_TOP, TILE_PAL),
        groundDeep: renderGrid(TILE_GROUND_DEEP, TILE_PAL),
        platform: renderGrid(TILE_PLATFORM, TILE_PAL),
        pitSpikes: renderGrid(TILE_PIT_SPIKES, TILE_PAL),
      },
      templeGoal: renderGrid(TEMPLE_GOAL, GOAL_PAL),
      bg: {
        sphinxLarge: makePair(SPHINX_ROWS, SPHINX_PAL, 3),
        sphinxSmall: makePair(SPHINX_ROWS, SPHINX_PAL, 2),
        pyramidLarge: buildPyramidCanvas(320, 212, 4, true),
        pyramidMedium: buildPyramidCanvas(224, 152, 4, true),
        pyramidSmall: buildPyramidCanvas(148, 100, 4, false),
      },
    };
    return sprites;
  }

  global.RedCobraSprites = {
    buildSprites,
    PIXEL_SCALE,
  };
})(window);

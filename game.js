(function (global) {
  "use strict";

  const WIDTH = 960;
  const HEIGHT = 540;
  const TILE = 48; // 16 * 3
  const GROUND_Y = HEIGHT - TILE * 2; // 444

  const MOVE_SPEED = 310;
  const GRAVITY = 1580;
  const JUMP_VEL = -630;
  const MAX_FALL = 820;

  const STORAGE_KEY = "red_cobra_quest_highscore_v1";

  class Particle {
    constructor(x, y, vx, vy, color, size, life) {
      this.x = x;
      this.y = y;
      this.vx = vx;
      this.vy = vy;
      this.color = color;
      this.size = size;
      this.life = life;
      this.maxLife = life;
    }

    update(dt) {
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.vy += 420 * dt;
      this.life -= dt;
    }

    draw(ctx, camX) {
      const alpha = Math.max(0, this.life / this.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = this.color;
      ctx.fillRect(Math.round(this.x - camX), Math.round(this.y), this.size, this.size);
      ctx.globalAlpha = 1;
    }
  }

  class FloatingText {
    constructor(x, y, text, color) {
      this.x = x;
      this.y = y;
      this.text = text;
      this.color = color;
      this.life = 0.85;
      this.maxLife = 0.85;
    }

    update(dt) {
      this.y -= 42 * dt;
      this.life -= dt;
    }

    draw(ctx, camX) {
      const alpha = Math.max(0, this.life / this.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = "bold 16px 'Trebuchet MS', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#1a0c06";
      ctx.fillText(this.text, Math.round(this.x - camX) + 1, Math.round(this.y) + 1);
      ctx.fillStyle = this.color;
      ctx.fillText(this.text, Math.round(this.x - camX), Math.round(this.y));
      ctx.restore();
    }
  }

  function rectsOverlap(a, b) {
    return (
      a.x < b.x + b.w &&
      a.x + a.w > b.x &&
      a.y < b.y + b.h &&
      a.y + a.h > b.y
    );
  }

  // ---------- LEVEL BUILDER HELPERS ----------
  function createWorldBuilder() {
    return {
      groundSegments: [], // { x, w } in pixels
      pits: [],           // { x, w } in pixels
      platforms: [],      // { x, y, w, h }
      coins: [],          // { x, y, collected, phase }
      cobras: [],         // ground & flying cobras
      goalX: 0,
      worldWidth: 0,
      cursorTile: 0,

      addFlat(tiles) {
        const startX = this.cursorTile * TILE;
        const w = tiles * TILE;
        const last = this.groundSegments[this.groundSegments.length - 1];
        if (last && last.x + last.w === startX) {
          last.w += w;
        } else {
          this.groundSegments.push({ x: startX, w });
        }
        this.cursorTile += tiles;
        return startX;
      },

      addPit(tiles) {
        const startX = this.cursorTile * TILE;
        const w = tiles * TILE;
        this.pits.push({ x: startX, w });
        this.cursorTile += tiles;
        return startX;
      },

      addPlatform(tileX, y, tileW) {
        this.platforms.push({
          x: tileX * TILE,
          y,
          w: tileW * TILE,
          h: 24,
        });
      },

      addCoinRow(startX, y, count, spacing = 42) {
        for (let i = 0; i < count; i++) {
          this.coins.push({
            x: startX + i * spacing,
            y,
            w: 36,
            h: 36,
            collected: false,
            phase: i * 0.45,
          });
        }
      },

      addCoinArc(centerX, baseY, count, spanX, heightY) {
        for (let i = 0; i < count; i++) {
          const t = count === 1 ? 0.5 : i / (count - 1);
          const x = centerX - spanX / 2 + t * spanX - 18;
          const arc = Math.sin(t * Math.PI) * heightY;
          this.coins.push({
            x,
            y: baseY - arc,
            w: 36,
            h: 36,
            collected: false,
            phase: i * 0.4,
          });
        }
      },

      addGroundCobra(x, y, minX, maxX, speed = 88) {
        this.cobras.push({
          type: "ground",
          x,
          y: y - 48,
          w: 54,
          h: 48,
          vx: -speed,
          speed,
          minX,
          maxX: maxX - 54,
          dir: "left",
          alive: true,
          squashTimer: 0,
          animTimer: Math.random() * 2,
        });
      },

      addFlyingCobra(x, baseY, minX, maxX, speed = 105, ampY = 28, freq = 2.4) {
        this.cobras.push({
          type: "flying",
          x,
          y: baseY,
          baseY,
          w: 66,
          h: 54,
          vx: -speed,
          speed,
          minX,
          maxX: maxX - 66,
          ampY,
          freq,
          phase: Math.random() * Math.PI * 2,
          dir: "left",
          alive: true,
          squashTimer: 0,
          animTimer: Math.random() * 2,
        });
      },
    };
  }

  function buildStage(stageIndex) {
    const b = createWorldBuilder();

    if (stageIndex === 0) {
      // STAGE 1: SUNLIT DUNES
      b.addFlat(8);
      b.addCoinRow(4.5 * TILE, GROUND_Y - 56, 3);

      // First small pit with guiding coin arc
      const pit1 = b.addPit(2);
      b.addCoinArc(pit1 + TILE, GROUND_Y - 54, 3, 96, 68);

      const seg2 = b.addFlat(8);
      b.addGroundCobra(seg2 + 4 * TILE, GROUND_Y, seg2 + 12, seg2 + 7.5 * TILE, 82);
      b.addPlatform(12, GROUND_Y - 125, 3);
      b.addCoinRow(12.25 * TILE, GROUND_Y - 175, 3);

      const pit2 = b.addPit(2);
      b.addCoinArc(pit2 + TILE, GROUND_Y - 54, 3, 96, 72);

      const seg3 = b.addFlat(9);
      b.addFlyingCobra(seg3 + 3 * TILE, GROUND_Y - 135, seg3 + 20, seg3 + 8 * TILE, 95, 24, 2.2);
      b.addGroundCobra(seg3 + 6 * TILE, GROUND_Y, seg3 + 12, seg3 + 8.5 * TILE, 88);

      // Bridged pit
      const pit3 = b.addPit(4);
      b.addPlatform(28, GROUND_Y - 78, 2);
      b.addCoinRow(28.25 * TILE, GROUND_Y - 130, 2);
      b.addFlyingCobra(pit3 + 1.5 * TILE, GROUND_Y - 185, pit3 - 40, pit3 + 4.5 * TILE, 92, 20, 2.5);

      const seg4 = b.addFlat(9);
      b.addPlatform(33, GROUND_Y - 120, 3);
      b.addCoinRow(33.25 * TILE, GROUND_Y - 170, 3);
      b.addGroundCobra(seg4 + 3 * TILE, GROUND_Y, seg4 + 12, seg4 + 7.5 * TILE, 96);

      const pit4 = b.addPit(3);
      b.addCoinArc(pit4 + 1.5 * TILE, GROUND_Y - 60, 4, 130, 82);

      const seg5 = b.addFlat(10);
      b.addGroundCobra(seg5 + 2.5 * TILE, GROUND_Y, seg5 + 12, seg5 + 6 * TILE, 96);
      b.addFlyingCobra(seg5 + 4.5 * TILE, GROUND_Y - 145, seg5 + 1 * TILE, seg5 + 7 * TILE, 108, 28, 2.5);
      b.addCoinRow(seg5 + 2 * TILE, GROUND_Y - 56, 4);

      b.goalX = (b.cursorTile - 2.6) * TILE;
      b.worldWidth = b.cursorTile * TILE;
    } else if (stageIndex === 1) {
      // STAGE 2: VALLEY OF THE SPHINX
      b.addFlat(7);
      b.addCoinRow(3.5 * TILE, GROUND_Y - 56, 3);

      const pit1 = b.addPit(3);
      b.addCoinArc(pit1 + 1.5 * TILE, GROUND_Y - 60, 3, 120, 80);

      const seg2 = b.addFlat(8);
      b.addGroundCobra(seg2 + 3 * TILE, GROUND_Y, seg2 + 12, seg2 + 7.5 * TILE, 102);
      b.addFlyingCobra(seg2 + 4 * TILE, GROUND_Y - 150, seg2, seg2 + 7.5 * TILE, 112, 30, 2.8);
      b.addPlatform(11, GROUND_Y - 130, 3);
      b.addCoinRow(11.3 * TILE, GROUND_Y - 180, 3);

      // Double pit with stepping ledges
      const pit2 = b.addPit(5);
      b.addPlatform(16.5, GROUND_Y - 72, 2);
      b.addCoinRow(16.7 * TILE, GROUND_Y - 124, 2);
      b.addFlyingCobra(pit2 + 2.5 * TILE, GROUND_Y - 175, pit2 - 20, pit2 + 5 * TILE, 105, 24, 2.4);

      const seg3 = b.addFlat(7);
      b.addGroundCobra(seg3 + 3.5 * TILE, GROUND_Y, seg3 + 12, seg3 + 6.5 * TILE, 110);
      b.addCoinRow(seg3 + 1.5 * TILE, GROUND_Y - 56, 4);

      const pit3 = b.addPit(3);
      b.addCoinArc(pit3 + 1.5 * TILE, GROUND_Y - 62, 4, 130, 84);

      const seg4 = b.addFlat(9);
      b.addPlatform(32, GROUND_Y - 118, 4);
      b.addGroundCobra(32.5 * TILE, GROUND_Y - 118, 32 * TILE + 8, 36 * TILE - 8, 74);
      b.addCoinRow(32.4 * TILE, GROUND_Y - 172, 4);
      b.addGroundCobra(seg4 + 5 * TILE, GROUND_Y, seg4 + 12, seg4 + 8.5 * TILE, 108);

      const pit4 = b.addPit(4);
      b.addPlatform(41, GROUND_Y - 82, 2);
      b.addFlyingCobra(pit4 + 1.5 * TILE, GROUND_Y - 190, pit4, pit4 + 4.5 * TILE, 118, 28, 3.0);

      const seg5 = b.addFlat(10);
      b.addFlyingCobra(seg5 + 3 * TILE, GROUND_Y - 138, seg5 + 24, seg5 + 7 * TILE, 120, 32, 2.7);
      b.addGroundCobra(seg5 + 4 * TILE, GROUND_Y, seg5 + 12, seg5 + 7 * TILE, 112);
      b.addCoinRow(seg5 + 1.5 * TILE, GROUND_Y - 56, 4);

      b.goalX = (b.cursorTile - 2.6) * TILE;
      b.worldWidth = b.cursorTile * TILE;
    } else {
      // STAGE 3: PYRAMID SANCTUM
      b.addFlat(6);
      b.addCoinRow(2.5 * TILE, GROUND_Y - 56, 3);

      const pit1 = b.addPit(3);
      b.addFlyingCobra(pit1 + TILE, GROUND_Y - 140, pit1 - 24, pit1 + 3.5 * TILE, 110, 26, 2.6);
      b.addCoinArc(pit1 + 1.5 * TILE, GROUND_Y - 60, 3, 120, 84);

      const seg2 = b.addFlat(7);
      b.addGroundCobra(seg2 + 2.5 * TILE, GROUND_Y, seg2 + 10, seg2 + 6.5 * TILE, 116);
      b.addGroundCobra(seg2 + 5 * TILE, GROUND_Y, seg2 + 10, seg2 + 6.5 * TILE, 124);
      b.addPlatform(10.5, GROUND_Y - 132, 3);
      b.addCoinRow(10.8 * TILE, GROUND_Y - 182, 3);

      const pit2 = b.addPit(6);
      b.addPlatform(17, GROUND_Y - 76, 2);
      b.addPlatform(20, GROUND_Y - 138, 2);
      b.addCoinRow(17.2 * TILE, GROUND_Y - 126, 2);
      b.addCoinRow(20.2 * TILE, GROUND_Y - 188, 2);
      b.addFlyingCobra(pit2 + 3 * TILE, GROUND_Y - 195, pit2, pit2 + 6 * TILE, 125, 28, 3.0);

      const seg3 = b.addFlat(8);
      b.addGroundCobra(seg3 + 3 * TILE, GROUND_Y, seg3 + 10, seg3 + 7.5 * TILE, 126);
      b.addFlyingCobra(seg3 + 4 * TILE, GROUND_Y - 130, seg3 + 12, seg3 + 7.5 * TILE, 132, 34, 3.1);

      const pit3 = b.addPit(3);
      b.addCoinArc(pit3 + 1.5 * TILE, GROUND_Y - 64, 4, 130, 88);

      const seg4 = b.addFlat(8);
      b.addPlatform(34, GROUND_Y - 120, 4);
      b.addGroundCobra(35 * TILE, GROUND_Y - 120, 34 * TILE + 8, 38 * TILE - 8, 86);
      b.addCoinRow(34.3 * TILE, GROUND_Y - 174, 4);
      b.addGroundCobra(seg4 + 4.5 * TILE, GROUND_Y, seg4 + 10, seg4 + 7.5 * TILE, 128);

      const pit4 = b.addPit(4);
      b.addPlatform(42, GROUND_Y - 82, 2);
      b.addFlyingCobra(pit4 + 1.8 * TILE, GROUND_Y - 170, pit4 - 16, pit4 + 4.2 * TILE, 126, 30, 2.8);

      const seg5 = b.addFlat(10);
      b.addGroundCobra(seg5 + 2.5 * TILE, GROUND_Y, seg5 + 12, seg5 + 6.8 * TILE, 132);
      b.addFlyingCobra(seg5 + 4 * TILE, GROUND_Y - 140, seg5 + 20, seg5 + 6.8 * TILE, 136, 30, 3.0);
      b.addCoinRow(seg5 + 1.5 * TILE, GROUND_Y - 56, 5);

      b.goalX = (b.cursorTile - 2.6) * TILE;
      b.worldWidth = b.cursorTile * TILE;
    }

    return b;
  }

  class EndlessGenerator {
    constructor(world) {
      this.world = world;
      this.chunkCount = 0;
      this.world.addFlat(10);
      this.world.addCoinRow(4 * TILE, GROUND_Y - 56, 4);
      this.world.goalX = Infinity;
    }

    ensureAhead(playerX) {
      while (this.world.cursorTile * TILE < playerX + WIDTH * 2.2) {
        this.appendChunk();
      }
      this.world.worldWidth = this.world.cursorTile * TILE;
    }

    appendChunk() {
      const b = this.world;
      this.chunkCount++;
      const difficulty = Math.min(1, this.chunkCount / 18);
      const speedScale = 1 + difficulty * 0.45;
      const roll = Math.random();

      if (roll < 0.28) {
        // Pit + coin arc + flat with ground cobra
        const pitTiles = Math.random() < 0.5 ? 2 : 3;
        const pitX = b.addPit(pitTiles);
        b.addCoinArc(pitX + (pitTiles * TILE) / 2, GROUND_Y - 58, 3, pitTiles * TILE * 0.9, 78);

        const flatTiles = 6 + Math.floor(Math.random() * 4);
        const segX = b.addFlat(flatTiles);
        b.addGroundCobra(
          segX + (flatTiles * 0.5) * TILE,
          GROUND_Y,
          segX + 10,
          segX + (flatTiles - 0.3) * TILE,
          92 * speedScale
        );
        if (Math.random() < 0.6) {
          b.addFlyingCobra(
            segX + 2 * TILE,
            GROUND_Y - 145,
            segX,
            segX + flatTiles * TILE,
            106 * speedScale,
            26,
            2.6
          );
        }
      } else if (roll < 0.58) {
        // Wide pit with stepping platform + flying cobra
        const pitStartTile = b.cursorTile;
        const pitX = b.addPit(5);
        b.addPlatform(pitStartTile + 1.5, GROUND_Y - 78, 2);
        b.addCoinRow((pitStartTile + 1.7) * TILE, GROUND_Y - 128, 2);
        b.addFlyingCobra(
          pitX + 2 * TILE,
          GROUND_Y - 178,
          pitX - 24,
          pitX + 5.2 * TILE,
          104 * speedScale,
          28,
          2.8
        );

        const flatTiles = 6 + Math.floor(Math.random() * 3);
        const segX = b.addFlat(flatTiles);
        b.addCoinRow(segX + 1.5 * TILE, GROUND_Y - 56, 3);
        if (Math.random() < 0.7) {
          b.addGroundCobra(segX + 3 * TILE, GROUND_Y, segX + 12, segX + (flatTiles - 0.3) * TILE, 98 * speedScale);
        }
      } else if (roll < 0.84) {
        // High platform + double cobra challenge
        const platStart = b.cursorTile + 1.5;
        const flatTiles = 8;
        const segX = b.addFlat(flatTiles);
        b.addPlatform(platStart, GROUND_Y - 126, 4);
        b.addCoinRow((platStart + 0.4) * TILE, GROUND_Y - 178, 4);
        b.addGroundCobra(segX + 2.5 * TILE, GROUND_Y, segX + 12, segX + 7.5 * TILE, 95 * speedScale);
        if (difficulty > 0.25) {
          b.addGroundCobra(platStart * TILE + TILE, GROUND_Y - 126, platStart * TILE + 8, (platStart + 4) * TILE - 8, 76 * speedScale);
        }
        b.addFlyingCobra(segX + 4 * TILE, GROUND_Y - 210, segX, segX + 8 * TILE, 114 * speedScale, 24, 2.5);
      } else {
        // Rapid twin pits
        const p1 = b.addPit(2);
        b.addCoinArc(p1 + TILE, GROUND_Y - 56, 3, 92, 68);
        const mid = b.addFlat(4);
        b.addGroundCobra(mid + 1.5 * TILE, GROUND_Y, mid + 10, mid + 3.7 * TILE, 88 * speedScale);
        const p2 = b.addPit(3);
        b.addCoinArc(p2 + 1.5 * TILE, GROUND_Y - 60, 3, 116, 76);
        b.addFlat(5);
      }
    }
  }

  class Game {
    constructor(canvas, sprites, audio) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.ctx.imageSmoothingEnabled = false;
      this.sprites = sprites;
      this.audio = audio;

      this.mode = "adventure"; // 'adventure' | 'endless'
      this.stageIndex = 0;
      this.stageNames = ["Sunlit Dunes", "Valley of the Sphinx", "Pyramid Sanctum"];

      this.state = "title"; // 'title' | 'playing' | 'paused' | 'stageClear' | 'victory' | 'gameOver'
      this.score = 0;
      this.coinsCollected = 0;
      this.highScore = this.loadHighScore();
      this.distanceMeters = 0;

      this.keys = {};
      this.touch = { left: false, right: false, jump: false };
      this.jumpPressedBuffer = 0;
      this.jumpHeld = false;

      this.clouds = this.createClouds();
      this.particles = [];
      this.popups = [];
      this.shakeTimer = 0;
      this.camX = 0;
      this.elapsed = 0;

      this.loadStage(0, true);
    }

    loadHighScore() {
      try {
        return Number(localStorage.getItem(STORAGE_KEY)) || 0;
      } catch {
        return 0;
      }
    }

    saveHighScore() {
      if (this.score > this.highScore) {
        this.highScore = this.score;
        try {
          localStorage.setItem(STORAGE_KEY, String(this.highScore));
        } catch {
          // ignore storage errors
        }
      }
    }

    createClouds() {
      const clouds = [];
      for (let i = 0; i < 8; i++) {
        clouds.push({
          x: i * 190 + Math.random() * 80,
          y: 42 + Math.random() * 90,
          w: 64 + Math.random() * 54,
          speed: 10 + Math.random() * 14,
        });
      }
      return clouds;
    }

    loadStage(index, resetAll) {
      this.stageIndex = index;
      if (resetAll) {
        this.score = 0;
        this.coinsCollected = 0;
        this.distanceMeters = 0;
      }

      if (this.mode === "endless") {
        this.world = createWorldBuilder();
        this.endlessGen = new EndlessGenerator(this.world);
        this.endlessGen.ensureAhead(0);
      } else {
        this.world = buildStage(index);
        this.endlessGen = null;
      }

      const prevLives = !resetAll && this.player ? this.player.lives : 3;
      this.player = {
        x: 96,
        y: GROUND_Y - 54,
        w: 36,   // slightly tighter hitbox than 48px sprite
        h: 52,
        spriteW: 48,
        spriteH: 54,
        vx: 0,
        vy: 0,
        dir: "right",
        onGround: true,
        coyoteTimer: 0,
        lives: prevLives,
        maxLives: 3,
        invulnTimer: 0,
        animTimer: 0,
        safeX: 96,
        safeY: GROUND_Y - 54,
      };

      this.camX = 0;
      this.particles = [];
      this.popups = [];
      this.shakeTimer = 0;
    }

    startNewGame() {
      this.loadStage(0, true);
      this.state = "playing";
    }

    toggleMode() {
      this.mode = this.mode === "adventure" ? "endless" : "adventure";
      this.loadStage(0, true);
      this.state = "playing";
      return this.mode;
    }

    togglePause() {
      if (this.state === "playing") {
        this.state = "paused";
      } else if (this.state === "paused") {
        this.state = "playing";
      }
    }

    onKeyDown(code) {
      this.keys[code] = true;
      if (code === "Space" || code === "ArrowUp" || code === "KeyW") {
        this.jumpPressedBuffer = 0.12;
        this.jumpHeld = true;
        if (this.state === "title" || this.state === "gameOver" || this.state === "victory") {
          this.startNewGame();
          return;
        }
        if (this.state === "stageClear") {
          this.advanceStage();
          return;
        }
      }
      if (code === "Enter") {
        if (this.state === "title" || this.state === "gameOver" || this.state === "victory") {
          this.startNewGame();
        } else if (this.state === "stageClear") {
          this.advanceStage();
        }
      }
    }

    onKeyUp(code) {
      this.keys[code] = false;
      if (code === "Space" || code === "ArrowUp" || code === "KeyW") {
        this.jumpHeld = false;
      }
    }

    advanceStage() {
      if (this.stageIndex + 1 < this.stageNames.length) {
        this.loadStage(this.stageIndex + 1, false);
        this.state = "playing";
      } else {
        this.state = "victory";
      }
    }

    spawnBurst(x, y, colors, count = 10) {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const speed = 70 + Math.random() * 170;
        const color = colors[i % colors.length];
        this.particles.push(
          new Particle(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed - 60, color, 4 + Math.floor(Math.random() * 3), 0.35 + Math.random() * 0.3)
        );
      }
    }

    damagePlayer(fromPit = false) {
      const p = this.player;
      if (!fromPit && p.invulnTimer > 0) return;

      p.lives -= 1;
      this.shakeTimer = 0.25;

      if (fromPit) {
        this.audio.pitFall();
      } else {
        this.audio.hurt();
      }

      this.spawnBurst(p.x + p.w / 2, p.y + p.h / 2, ["#ff4d4d", "#ffd166", "#ffffff"], 14);

      if (p.lives <= 0) {
        this.saveHighScore();
        this.state = "gameOver";
        this.audio.gameOver();
        return;
      }

      p.invulnTimer = 1.6;
      if (fromPit) {
        p.x = p.safeX;
        p.y = p.safeY - 12;
        p.vx = 0;
        p.vy = -120;
      } else {
        p.vy = -340;
        p.vx = p.dir === "right" ? -190 : 190;
      }
    }

    update(dt) {
      const clampedDt = Math.max(0, Math.min(dt, 0.04));
      this.elapsed += clampedDt;

      // Drift clouds even on title/menus
      for (const c of this.clouds) {
        c.x -= c.speed * clampedDt;
        if (c.x + c.w < -40) {
          c.x = WIDTH + 60 + Math.random() * 120;
        }
      }

      if (this.state !== "playing") {
        // Keep cobras & coins subtly animated on title screen
        if (this.state === "title") {
          for (const cobra of this.world.cobras) {
            cobra.animTimer += clampedDt;
          }
        }
        return;
      }

      if (this.endlessGen) {
        this.endlessGen.ensureAhead(this.player.x);
      }

      if (this.shakeTimer > 0) {
        this.shakeTimer = Math.max(0, this.shakeTimer - clampedDt);
      }

      this.updatePlayer(clampedDt);
      this.updateCobras(clampedDt);
      this.updateCoins(clampedDt);
      this.updateEffects(clampedDt);

      // Update camera with slight look-ahead
      const targetCam = this.player.x - WIDTH * 0.34 + (this.player.dir === "right" ? 50 : -20);
      const maxCam = Math.max(0, this.world.worldWidth - WIDTH);
      this.camX += (Math.max(0, Math.min(maxCam, targetCam)) - this.camX) * Math.min(1, clampedDt * 8.5);

      if (this.mode === "endless") {
        const m = Math.floor(Math.max(0, (this.player.x - 96) / 24));
        if (m > this.distanceMeters) {
          this.score += (m - this.distanceMeters) * 2;
          this.distanceMeters = m;
          this.saveHighScore();
        }
      } else if (this.player.x + this.player.w >= this.world.goalX + 22) {
        this.score += 500 + this.player.lives * 150;
        this.saveHighScore();
        this.audio.win();
        this.spawnBurst(this.world.goalX + 36, GROUND_Y - 40, ["#ffd700", "#fff5b8", "#ff6b6b"], 24);
        if (this.stageIndex + 1 < this.stageNames.length) {
          this.state = "stageClear";
        } else {
          this.state = "victory";
        }
      }
    }

    updatePlayer(dt) {
      const p = this.player;
      if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
      if (this.jumpPressedBuffer > 0) this.jumpPressedBuffer = Math.max(0, this.jumpPressedBuffer - dt);

      const moveLeft = this.keys["ArrowLeft"] || this.keys["KeyA"] || this.touch.left;
      const moveRight = this.keys["ArrowRight"] || this.keys["KeyD"] || this.touch.right;
      const jumpInputHeld = this.keys["Space"] || this.keys["ArrowUp"] || this.keys["KeyW"] || this.touch.jump;

      let targetVx = 0;
      if (moveLeft && !moveRight) {
        targetVx = -MOVE_SPEED;
        p.dir = "left";
      } else if (moveRight && !moveLeft) {
        targetVx = MOVE_SPEED;
        p.dir = "right";
      }

      // Responsive acceleration
      const accel = p.onGround ? 18 : 11;
      p.vx += (targetVx - p.vx) * Math.min(1, dt * accel);
      if (Math.abs(targetVx) < 1 && Math.abs(p.vx) < 8) p.vx = 0;

      if (p.onGround) {
        p.coyoteTimer = 0.1;
      } else {
        p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
      }

      if (this.jumpPressedBuffer > 0 && p.coyoteTimer > 0) {
        p.vy = JUMP_VEL;
        p.onGround = false;
        p.coyoteTimer = 0;
        this.jumpPressedBuffer = 0;
        this.audio.jump();
        this.spawnBurst(p.x + p.w / 2, p.y + p.h, ["#e8c07d", "#c7944d"], 5);
      }

      // Variable jump height when button released early
      if (!jumpInputHeld && p.vy < -220) {
        p.vy += GRAVITY * 1.45 * dt;
      }

      p.vy = Math.min(MAX_FALL, p.vy + GRAVITY * dt);

      // Horizontal step
      p.x += p.vx * dt;
      if (p.x < 0) {
        p.x = 0;
        p.vx = 0;
      }
      if (p.x + p.w > this.world.worldWidth) {
        p.x = this.world.worldWidth - p.w;
        p.vx = 0;
      }

      // Vertical step + ground/platform landing
      const prevBottom = p.y + p.h;
      p.y += p.vy * dt;
      let landed = false;

      if (p.vy >= 0) {
        // Check solid ground segments
        for (const seg of this.world.groundSegments) {
          if (p.x + p.w > seg.x + 2 && p.x < seg.x + seg.w - 2) {
            if (prevBottom <= GROUND_Y + 8 && p.y + p.h >= GROUND_Y) {
              p.y = GROUND_Y - p.h;
              p.vy = 0;
              landed = true;
              // Save safe respawn spot away from pit edges
              const margin = 28;
              if (seg.w > margin * 2 + p.w) {
                p.safeX = Math.max(seg.x + margin, Math.min(seg.x + seg.w - p.w - margin, p.x));
                p.safeY = GROUND_Y - p.h;
              }
              break;
            }
          }
        }

        // Check elevated sandstone platforms (one-way from above)
        if (!landed) {
          for (const plat of this.world.platforms) {
            if (p.x + p.w > plat.x + 2 && p.x < plat.x + plat.w - 2) {
              if (prevBottom <= plat.y + 10 && p.y + p.h >= plat.y) {
                p.y = plat.y - p.h;
                p.vy = 0;
                landed = true;
                break;
              }
            }
          }
        }
      }

      if (landed && !p.onGround) {
        this.spawnBurst(p.x + p.w / 2, p.y + p.h, ["#e8c07d", "#b87e3c"], 4);
      }
      p.onGround = landed;

      // Pit fall check
      if (p.y > HEIGHT + 24) {
        this.damagePlayer(true);
      }

      if (p.onGround && Math.abs(p.vx) > 25) {
        p.animTimer += dt * 10;
      } else {
        p.animTimer = 0;
      }
    }

    updateCobras(dt) {
      const p = this.player;
      const pBox = { x: p.x + 4, y: p.y + 4, w: p.w - 8, h: p.h - 4 };

      for (const c of this.world.cobras) {
        c.animTimer += dt;

        if (!c.alive) {
          if (c.squashTimer > 0) {
            c.squashTimer -= dt;
          }
          continue;
        }

        // Patrol movement
        c.x += c.vx * dt;
        if (c.x <= c.minX) {
          c.x = c.minX;
          c.vx = Math.abs(c.speed);
        } else if (c.x >= c.maxX) {
          c.x = c.maxX;
          c.vx = -Math.abs(c.speed);
        }
        c.dir = c.vx < 0 ? "left" : "right";

        if (c.type === "flying") {
          c.y = c.baseY + Math.sin(this.elapsed * c.freq + c.phase) * c.ampY;
        }

        // Collision check with player
        const cBox =
          c.type === "flying"
            ? { x: c.x + 12, y: c.y + 8, w: c.w - 24, h: c.h - 14 }
            : { x: c.x + 8, y: c.y + 6, w: c.w - 16, h: c.h - 8 };

        if (rectsOverlap(pBox, cBox)) {
          const playerBottom = p.y + p.h;
          const stompThreshold = c.y + c.h * 0.56;
          const isStomp = p.vy > 0 && playerBottom <= stompThreshold + 14;

          if (isStomp) {
            c.alive = false;
            c.squashTimer = c.type === "ground" ? 0.35 : 0;
            const bonus = c.type === "flying" ? 150 : 100;
            this.score += bonus;
            this.saveHighScore();

            const jumpHeld = this.keys["Space"] || this.keys["ArrowUp"] || this.keys["KeyW"] || this.touch.jump;
            p.vy = jumpHeld ? -520 : -380;
            p.onGround = false;

            this.audio.stomp();
            this.shakeTimer = 0.1;
            this.spawnBurst(c.x + c.w / 2, c.y + c.h / 2, ["#ff3b30", "#ffd166", "#ff8552"], 12);
            this.popups.push(new FloatingText(c.x + c.w / 2, c.y, `+${bonus}`, "#ffdf6b"));
          } else {
            this.damagePlayer(false);
          }
        }
      }
    }

    updateCoins(dt) {
      const p = this.player;
      const pBox = { x: p.x, y: p.y, w: p.w, h: p.h };

      for (const coin of this.world.coins) {
        if (coin.collected) continue;
        const bobY = coin.y + Math.sin(this.elapsed * 4 + coin.phase) * 4;
        const cBox = { x: coin.x + 4, y: bobY + 4, w: coin.w - 8, h: coin.h - 8 };
        if (rectsOverlap(pBox, cBox)) {
          coin.collected = true;
          this.coinsCollected += 1;
          this.score += 50;
          this.saveHighScore();
          this.audio.coin();
          this.spawnBurst(coin.x + 18, bobY + 18, ["#ffd700", "#fff5a8", "#f4a261"], 8);
          this.popups.push(new FloatingText(coin.x + 18, bobY - 4, "+50", "#ffe869"));
        }
      }
    }

    updateEffects(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        this.particles[i].update(dt);
        if (this.particles[i].life <= 0) this.particles.splice(i, 1);
      }
      for (let i = this.popups.length - 1; i >= 0; i--) {
        this.popups[i].update(dt);
        if (this.popups[i].life <= 0) this.popups.splice(i, 1);
      }
    }

    // ---------- RENDERING ----------
    draw() {
      const ctx = this.ctx;
      ctx.save();

      if (this.shakeTimer > 0) {
        const mag = 5 * (this.shakeTimer / 0.25);
        ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
      }

      this.drawSkyAndBackground(ctx);
      this.drawWorldTiles(ctx);
      this.drawTempleGoal(ctx);
      this.drawCoins(ctx);
      this.drawCobras(ctx);
      this.drawPlayer(ctx);

      for (const pt of this.particles) pt.draw(ctx, this.camX);
      for (const pop of this.popups) pop.draw(ctx, this.camX);

      ctx.restore();

      this.drawHUD(ctx);
      this.drawOverlay(ctx);
    }

    drawSkyAndBackground(ctx) {
      // Warm Egyptian sunset sky
      const skyGrad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
      skyGrad.addColorStop(0, "#5c2529");
      skyGrad.addColorStop(0.38, "#b84e2e");
      skyGrad.addColorStop(0.75, "#e6943c");
      skyGrad.addColorStop(1, "#f6cc78");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      // Glowing desert sun
      const sunX = 720 - (this.camX * 0.02) % 140;
      const sunY = 122;
      ctx.fillStyle = "rgba(255, 224, 130, 0.22)";
      ctx.beginPath();
      ctx.arc(sunX, sunY, 68, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffe58a";
      ctx.beginPath();
      ctx.arc(sunX, sunY, 42, 0, Math.PI * 2);
      ctx.fill();

      // Pixel clouds
      for (const c of this.clouds) {
        const x = Math.round(c.x);
        const y = Math.round(c.y);
        ctx.fillStyle = "rgba(255, 226, 179, 0.42)";
        ctx.fillRect(x, y, c.w, 12);
        ctx.fillRect(x + 12, y - 8, c.w * 0.55, 8);
      }

      // Far Horizon Dunes
      this.drawDuneLayer(ctx, 0.08, GROUND_Y - 120, "#c87b42", 22, 0.008);

      // Parallax Great Pyramids (0.14x)
      const bg = this.sprites.bg;
      const pyrSpan = 620;
      const pyrScroll = this.camX * 0.14;
      const firstIdx = Math.floor(pyrScroll / pyrSpan) - 1;
      for (let i = firstIdx; i <= firstIdx + 3; i++) {
        const baseX = Math.round(i * pyrSpan - pyrScroll);
        ctx.drawImage(bg.pyramidLarge, baseX + 20, GROUND_Y - 216);
        ctx.drawImage(bg.pyramidMedium, baseX + 248, GROUND_Y - 160);
        ctx.drawImage(bg.pyramidSmall, baseX + 430, GROUND_Y - 114);
      }

      // Midground Dunes behind Sphinxes
      this.drawDuneLayer(ctx, 0.22, GROUND_Y - 68, "#d48d46", 16, 0.012);

      // Parallax Great Sphinxes & Obelisks (0.30x)
      const sphinxSpan = 560;
      const sphinxScroll = this.camX * 0.3;
      const sFirst = Math.floor(sphinxScroll / sphinxSpan) - 1;
      for (let i = sFirst; i <= sFirst + 3; i++) {
        const sx = Math.round(i * sphinxSpan - sphinxScroll);
        const isEven = Math.abs(i) % 2 === 0;
        const sphinxSprite = isEven ? bg.sphinxLarge.left : bg.sphinxSmall.right;
        const sy = GROUND_Y - sphinxSprite.height - 6;
        ctx.drawImage(sphinxSprite, sx + 120, sy);

        // Sandstone Obelisk silhouette beside the Sphinx
        const obX = sx + 430;
        ctx.fillStyle = "#9c6831";
        ctx.fillRect(obX, GROUND_Y - 108, 18, 108);
        ctx.fillStyle = "#cf954c";
        ctx.fillRect(obX, GROUND_Y - 108, 9, 108);
        ctx.fillStyle = "#f2c14e";
        ctx.beginPath();
        ctx.moveTo(obX, GROUND_Y - 108);
        ctx.lineTo(obX + 9, GROUND_Y - 126);
        ctx.lineTo(obX + 18, GROUND_Y - 108);
        ctx.closePath();
        ctx.fill();
      }

      // Foreground warm desert haze strip
      this.drawDuneLayer(ctx, 0.42, GROUND_Y - 28, "#df9c4f", 10, 0.02);
    }

    drawDuneLayer(ctx, parallax, baseY, color, amp, freq) {
      const offset = this.camX * parallax;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, GROUND_Y + 10);
      for (let x = 0; x <= WIDTH; x += 16) {
        const y = baseY + Math.sin((x + offset) * freq) * amp + Math.cos((x + offset) * freq * 0.45) * (amp * 0.6);
        ctx.lineTo(x, Math.round(y));
      }
      ctx.lineTo(WIDTH, GROUND_Y + 10);
      ctx.closePath();
      ctx.fill();
    }

    drawWorldTiles(ctx) {
      const tiles = this.sprites.tiles;

      // Dark chasm backdrop & spikes for pits
      for (const pit of this.world.pits) {
        if (pit.x + pit.w < this.camX - 48 || pit.x > this.camX + WIDTH + 48) continue;
        const px = Math.round(pit.x - this.camX);
        const pitGrad = ctx.createLinearGradient(0, GROUND_Y, 0, HEIGHT);
        pitGrad.addColorStop(0, "#241108");
        pitGrad.addColorStop(1, "#090302");
        ctx.fillStyle = pitGrad;
        ctx.fillRect(px, GROUND_Y, pit.w, HEIGHT - GROUND_Y);

        for (let tx = pit.x; tx < pit.x + pit.w; tx += TILE) {
          ctx.drawImage(tiles.pitSpikes, Math.round(tx - this.camX), HEIGHT - TILE);
        }
      }

      // Ground segments
      for (const seg of this.world.groundSegments) {
        if (seg.x + seg.w < this.camX - 48 || seg.x > this.camX + WIDTH + 48) continue;
        for (let tx = seg.x; tx < seg.x + seg.w; tx += TILE) {
          const drawX = Math.round(tx - this.camX);
          ctx.drawImage(tiles.groundTop, drawX, GROUND_Y);
          ctx.drawImage(tiles.groundDeep, drawX, GROUND_Y + TILE);
        }
      }

      // Floating sandstone ledges
      for (const plat of this.world.platforms) {
        if (plat.x + plat.w < this.camX - 48 || plat.x > this.camX + WIDTH + 48) continue;
        for (let tx = plat.x; tx < plat.x + plat.w; tx += TILE) {
          ctx.drawImage(tiles.platform, Math.round(tx - this.camX), Math.round(plat.y));
        }
      }
    }

    drawTempleGoal(ctx) {
      if (!Number.isFinite(this.world.goalX)) return;
      const gx = Math.round(this.world.goalX - this.camX);
      if (gx < -120 || gx > WIDTH + 120) return;

      const goalImg = this.sprites.templeGoal;
      ctx.drawImage(goalImg, gx, GROUND_Y - goalImg.height);

      // Pulsing golden aura inside doorway
      const pulse = 0.25 + 0.15 * Math.sin(this.elapsed * 5);
      ctx.fillStyle = `rgba(255, 224, 102, ${pulse.toFixed(2)})`;
      ctx.fillRect(gx + 24, GROUND_Y - 46, 24, 34);
    }

    drawCoins(ctx) {
      const frames = this.sprites.coin;
      for (const coin of this.world.coins) {
        if (coin.collected) continue;
        const drawX = Math.round(coin.x - this.camX);
        if (drawX < -48 || drawX > WIDTH + 48) continue;
        const rawIdx = Math.floor(this.elapsed * 8 + coin.phase);
        const frameIdx = ((rawIdx % frames.length) + frames.length) % frames.length;
        const bobY = Math.round(coin.y + Math.sin(this.elapsed * 4 + coin.phase) * 4);
        ctx.drawImage(frames[frameIdx], drawX, bobY);
      }
    }

    drawCobras(ctx) {
      for (const c of this.world.cobras) {
        const drawX = Math.round(c.x - this.camX);
        if (drawX < -90 || drawX > WIDTH + 90) continue;

        if (!c.alive) {
          if (c.squashTimer > 0 && c.type === "ground") {
            const img = this.sprites.cobra.squash[c.dir];
            ctx.drawImage(img, drawX, Math.round(c.y));
          }
          continue;
        }

        if (c.type === "ground") {
          const frames = this.sprites.cobra.slither;
          const idx = ((Math.floor(c.animTimer * 7) % frames.length) + frames.length) % frames.length;
          ctx.drawImage(frames[idx][c.dir], drawX, Math.round(c.y));
        } else {
          const frames = this.sprites.flyingCobra.flap;
          const idx = ((Math.floor(c.animTimer * 10) % frames.length) + frames.length) % frames.length;
          ctx.drawImage(frames[idx][c.dir], drawX, Math.round(c.y));
        }
      }
    }

    drawPlayer(ctx) {
      const p = this.player;
      if (p.invulnTimer > 0 && Math.floor(p.invulnTimer * 16) % 2 === 0) {
        return; // blink during invincibility
      }

      const ps = this.sprites.player;
      let sprite;
      if (p.invulnTimer > 1.25) {
        sprite = ps.hurt[p.dir];
      } else if (!p.onGround) {
        sprite = ps.jump[p.dir];
      } else if (Math.abs(p.vx) > 25) {
        const idx = Math.floor(p.animTimer) % ps.run.length;
        sprite = ps.run[idx][p.dir];
      } else {
        sprite = ps.idle[p.dir];
      }

      const drawX = Math.round(p.x - this.camX - (p.spriteW - p.w) / 2);
      const drawY = Math.round(p.y - (p.spriteH - p.h));
      ctx.drawImage(sprite, drawX, drawY);
    }

    drawHUD(ctx) {
      // Top translucent HUD bar
      ctx.fillStyle = "rgba(24, 12, 6, 0.74)";
      ctx.fillRect(0, 0, WIDTH, 44);
      ctx.fillStyle = "#b88232";
      ctx.fillRect(0, 43, WIDTH, 2);

      // Hearts
      const heart = this.sprites.heart;
      for (let i = 0; i < this.player.maxLives; i++) {
        const img = i < this.player.lives ? heart.full : heart.empty;
        ctx.drawImage(img, 16 + i * 28, 12);
      }

      ctx.font = "bold 16px 'Trebuchet MS', sans-serif";
      ctx.textBaseline = "middle";

      // Coin icon + count
      ctx.drawImage(this.sprites.coin[0], 122, 10, 24, 24);
      ctx.fillStyle = "#ffe37b";
      ctx.textAlign = "left";
      ctx.fillText(`x ${this.coinsCollected}`, 152, 23);

      // Stage / Distance
      ctx.textAlign = "center";
      ctx.fillStyle = "#f9dfb2";
      const centerText =
        this.mode === "adventure"
          ? `Stage ${this.stageIndex + 1}/3: ${this.stageNames[this.stageIndex]}`
          : `Endless Desert — ${this.distanceMeters}m`;
      ctx.fillText(centerText, WIDTH / 2, 23);

      // Score & Best
      ctx.textAlign = "right";
      ctx.fillStyle = "#ffd56b";
      ctx.fillText(`SCORE ${this.score}   BEST ${this.highScore}`, WIDTH - 18, 23);
    }

    drawOverlay(ctx) {
      if (this.state === "playing") return;

      ctx.fillStyle = "rgba(18, 8, 4, 0.66)";
      ctx.fillRect(0, 45, WIDTH, HEIGHT - 45);

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      if (this.state === "title") {
        this.drawCard(ctx, 560, 270);
        ctx.fillStyle = "#ffd66b";
        ctx.font = "bold 36px 'Trebuchet MS', sans-serif";
        ctx.fillText("RED COBRA QUEST", WIDTH / 2, HEIGHT / 2 - 74);

        ctx.fillStyle = "#f5dcaf";
        ctx.font = "17px 'Trebuchet MS', sans-serif";
        ctx.fillText("Leap over deep desert pits & stomp Red Cobras from above!", WIDTH / 2, HEIGHT / 2 - 28);
        ctx.fillText("Watch out for Winged Flying Cobras guarding the gold coins.", WIDTH / 2, HEIGHT / 2 + 2);

        // Preview sprites on title card
        ctx.drawImage(this.sprites.cobra.slither[0].right, WIDTH / 2 - 140, HEIGHT / 2 + 24);
        ctx.drawImage(this.sprites.coin[0], WIDTH / 2 - 18, HEIGHT / 2 + 30);
        ctx.drawImage(this.sprites.flyingCobra.flap[0].left, WIDTH / 2 + 76, HEIGHT / 2 + 20);

        ctx.fillStyle = "#ffe58f";
        ctx.font = "bold 20px 'Trebuchet MS', sans-serif";
        ctx.fillText("Press SPACE or ENTER to Start", WIDTH / 2, HEIGHT / 2 + 104);
      } else if (this.state === "paused") {
        this.drawCard(ctx, 360, 150);
        ctx.fillStyle = "#ffd66b";
        ctx.font = "bold 32px 'Trebuchet MS', sans-serif";
        ctx.fillText("PAUSED", WIDTH / 2, HEIGHT / 2 - 18);
        ctx.fillStyle = "#f5dcaf";
        ctx.font = "17px 'Trebuchet MS', sans-serif";
        ctx.fillText("Press P to Resume", WIDTH / 2, HEIGHT / 2 + 26);
      } else if (this.state === "stageClear") {
        this.drawCard(ctx, 470, 210);
        ctx.fillStyle = "#ffd66b";
        ctx.font = "bold 32px 'Trebuchet MS', sans-serif";
        ctx.fillText(`STAGE ${this.stageIndex + 1} CLEAR!`, WIDTH / 2, HEIGHT / 2 - 46);
        ctx.fillStyle = "#f5dcaf";
        ctx.font = "18px 'Trebuchet MS', sans-serif";
        ctx.fillText(`Score: ${this.score}   |   Coins: ${this.coinsCollected}`, WIDTH / 2, HEIGHT / 2);
        ctx.fillStyle = "#ffe58f";
        ctx.font = "bold 20px 'Trebuchet MS', sans-serif";
        ctx.fillText("Press SPACE or ENTER for Next Stage", WIDTH / 2, HEIGHT / 2 + 52);
      } else if (this.state === "victory") {
        this.drawCard(ctx, 500, 230);
        ctx.fillStyle = "#ffd66b";
        ctx.font = "bold 34px 'Trebuchet MS', sans-serif";
        ctx.fillText("PYRAMID TREASURE CLAIMED!", WIDTH / 2, HEIGHT / 2 - 58);
        ctx.fillStyle = "#f5dcaf";
        ctx.font = "18px 'Trebuchet MS', sans-serif";
        ctx.fillText(`Final Score: ${this.score}   |   Coins: ${this.coinsCollected}`, WIDTH / 2, HEIGHT / 2 - 10);
        ctx.fillText(`High Score: ${this.highScore}`, WIDTH / 2, HEIGHT / 2 + 22);
        ctx.fillStyle = "#ffe58f";
        ctx.font = "bold 20px 'Trebuchet MS', sans-serif";
        ctx.fillText("Press SPACE or R to Play Again", WIDTH / 2, HEIGHT / 2 + 68);
      } else if (this.state === "gameOver") {
        this.drawCard(ctx, 460, 220);
        ctx.fillStyle = "#ff5c4d";
        ctx.font = "bold 34px 'Trebuchet MS', sans-serif";
        ctx.fillText("GAME OVER", WIDTH / 2, HEIGHT / 2 - 54);
        ctx.fillStyle = "#f5dcaf";
        ctx.font = "18px 'Trebuchet MS', sans-serif";
        ctx.fillText(`Score: ${this.score}   |   Best: ${this.highScore}`, WIDTH / 2, HEIGHT / 2 - 8);
        ctx.fillText(`Gold Coins Collected: ${this.coinsCollected}`, WIDTH / 2, HEIGHT / 2 + 24);
        ctx.fillStyle = "#ffe58f";
        ctx.font = "bold 20px 'Trebuchet MS', sans-serif";
        ctx.fillText("Press SPACE or R to Try Again", WIDTH / 2, HEIGHT / 2 + 68);
      }
    }

    drawCard(ctx, w, h) {
      const x = (WIDTH - w) / 2;
      const y = (HEIGHT - h) / 2;
      ctx.fillStyle = "rgba(42, 22, 13, 0.94)";
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = "#d99f3c";
      ctx.lineWidth = 4;
      ctx.strokeRect(x, y, w, h);
      ctx.strokeStyle = "rgba(255, 222, 138, 0.25)";
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 6, y + 6, w - 12, h - 12);
    }
  }

  // ---------- BOOTSTRAP ----------
  window.addEventListener("DOMContentLoaded", () => {
    const canvas = document.getElementById("game-canvas");
    const btnMode = document.getElementById("btn-mode");
    const btnMute = document.getElementById("btn-mute");
    const btnRestart = document.getElementById("btn-restart");

    const touchLeft = document.getElementById("touch-left");
    const touchRight = document.getElementById("touch-right");
    const touchJump = document.getElementById("touch-jump");

    const sprites = global.RedCobraSprites.buildSprites();
    const audio = new global.RetroAudio();
    const game = new Game(canvas, sprites, audio);

    function toggleMute() {
      audio.setMuted(!audio.muted);
      btnMute.textContent = audio.muted ? "Sound: OFF" : "Sound: ON";
    }

    btnMute.addEventListener("click", () => {
      toggleMute();
      canvas.focus();
    });

    btnMode.addEventListener("click", () => {
      const mode = game.toggleMode();
      btnMode.textContent = mode === "adventure" ? "Mode: Adventure" : "Mode: Endless";
      canvas.focus();
    });

    btnRestart.addEventListener("click", () => {
      game.startNewGame();
      canvas.focus();
    });

    canvas.addEventListener("click", () => {
      audio.unlock();
      if (game.state === "title") game.startNewGame();
      else if (game.state === "stageClear") game.advanceStage();
    });

    window.addEventListener("keydown", (e) => {
      if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
        e.preventDefault();
      }
      audio.unlock();
      if (e.code === "KeyM") {
        toggleMute();
        return;
      }
      if (e.code === "KeyP") {
        game.togglePause();
        return;
      }
      if (e.code === "KeyR") {
        game.startNewGame();
        return;
      }
      game.onKeyDown(e.code);
    });

    window.addEventListener("keyup", (e) => {
      game.onKeyUp(e.code);
    });

    function bindTouch(el, prop) {
      if (!el) return;
      const set = (val) => (ev) => {
        ev.preventDefault();
        audio.unlock();
        if (val && prop === "jump") {
          game.jumpPressedBuffer = 0.12;
          if (game.state === "title" || game.state === "gameOver" || game.state === "victory") {
            game.startNewGame();
          } else if (game.state === "stageClear") {
            game.advanceStage();
          }
        }
        game.touch[prop] = val;
      };
      el.addEventListener("touchstart", set(true), { passive: false });
      el.addEventListener("touchend", set(false), { passive: false });
      el.addEventListener("touchcancel", set(false), { passive: false });
      el.addEventListener("mousedown", set(true));
      el.addEventListener("mouseup", set(false));
      el.addEventListener("mouseleave", set(false));
    }

    bindTouch(touchLeft, "left");
    bindTouch(touchRight, "right");
    bindTouch(touchJump, "jump");

    let lastTime = performance.now();
    function frame(now) {
      const dt = Math.max(0, (now - lastTime) / 1000);
      lastTime = now;
      game.update(dt);
      game.draw();
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  });
})(window);

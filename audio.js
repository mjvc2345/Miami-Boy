(function (global) {
  "use strict";

  class RetroAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    unlock() {
      if (!this.ctx && (global.AudioContext || global.webkitAudioContext)) {
        const Ctx = global.AudioContext || global.webkitAudioContext;
        this.ctx = new Ctx();
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    }

    setMuted(muted) {
      this.muted = Boolean(muted);
    }

    tone(freqStart, freqEnd, duration, type = "square", volume = 0.12, delay = 0) {
      if (this.muted) return;
      this.unlock();
      if (!this.ctx) return;

      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + duration);
      }
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.01);
    }

    jump() {
      this.tone(240, 560, 0.14, "square", 0.09);
    }

    coin() {
      this.tone(987, 987, 0.06, "square", 0.09, 0);
      this.tone(1318, 1318, 0.14, "square", 0.09, 0.055);
    }

    stomp() {
      this.tone(360, 120, 0.11, "sawtooth", 0.11, 0);
      this.tone(520, 740, 0.09, "triangle", 0.09, 0.05);
    }

    hurt() {
      this.tone(260, 90, 0.22, "sawtooth", 0.14, 0);
      this.tone(160, 70, 0.18, "square", 0.1, 0.07);
    }

    pitFall() {
      this.tone(420, 95, 0.34, "triangle", 0.14, 0);
    }

    win() {
      const notes = [523, 659, 784, 1046];
      notes.forEach((n, i) => {
        this.tone(n, n, 0.13, "square", 0.1, i * 0.09);
      });
    }

    gameOver() {
      const notes = [392, 349, 311, 261];
      notes.forEach((n, i) => {
        this.tone(n, n * 0.96, 0.18, "sawtooth", 0.1, i * 0.14);
      });
    }
  }

  global.RetroAudio = RetroAudio;
})(window);

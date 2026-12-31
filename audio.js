const AudioFX = {
  ctx: null,
  muted: false,

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) this.ctx = new AudioContext();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  },

  playTone(freq, duration = 0.15, type = "sine", volume = 0.2) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  },

  playWin() {
    this.playTone(523.25, 0.12, "triangle", 0.25);
    setTimeout(() => this.playTone(659.25, 0.12, "triangle", 0.25), 100);
    setTimeout(() => this.playTone(783.99, 0.22, "triangle", 0.25), 200);
  },

  playOops() {
    this.playTone(220, 0.18, "sine", 0.18);
  },

  speak(text) {
    if (this.muted || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.92;
    utter.pitch = 1.15;
    window.speechSynthesis.speak(utter);
  }
};
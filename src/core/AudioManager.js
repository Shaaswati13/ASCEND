export default class AudioManager {
  enabled = localStorage.ascendSound !== "off";
  start() {
    this.ctx ??= new AudioContext();
    this.ctx.resume();
  }
  // Sustain the engine with one oscillator so throttle changes never retrigger a pulse.
  engine(hz) {
    if (!this.enabled || !this.ctx) return;
    const c = this.ctx;
    if (!this.motor) {
      this.motor = c.createOscillator();
      this.motor.type = "triangle";
      this.motor.frequency.value = hz;
      this.gain = c.createGain();
      this.gain.gain.value = 0.035;
      this.motor.connect(this.gain).connect(c.destination);
      this.motor.start();
    }
    this.motor.frequency.setTargetAtTime(hz, c.currentTime, 0.09);
  }
  stopEngine() {
    if (!this.motor) return;
    const t = this.ctx.currentTime;
    this.gain.gain.setTargetAtTime(0, t, 0.012);
    this.motor.stop(t + 0.075);
    this.motor = null;
  }
  answer(correct, guess = false) {
    if (correct) {
      const notes = guess ? [523, 659, 784, 1047] : [659, 988];
      notes.forEach((hz, i) => this.tone(hz, 0.55, hz, "sine", 0.1, i * 0.095));
    } else {
      this.tone(196, 0.42, 147, "triangle", 0.13);
      if (guess) this.tone(147, 0.7, 98, "triangle", 0.16, 0.16);
    }
  }
  finish(success) {
    if (success)
      [392, 494, 587, 784, 988, 1175].forEach((hz, i) =>
        this.tone(hz, 1.1, hz, "sine", 0.105, i * 0.115),
      );
    else
      [196, 233, 294, 98].forEach((hz, i) =>
        this.tone(hz, 1.65, hz * 0.5, "triangle", 0.13, i * 0.085),
      );
  }
  tone(
    hz = 600,
    d = 0.11,
    end = hz * 0.65,
    type = "sine",
    volume = 0.066,
    delay = 0,
  ) {
    if (!this.enabled || !this.ctx) return;
    const c = this.ctx,
      t = c.currentTime + delay,
      o = c.createOscillator(),
      g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(hz, t);
    o.frequency.exponentialRampToValueAtTime(end, t + d);
    g.gain.setValueAtTime(volume, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + d);
  }
}

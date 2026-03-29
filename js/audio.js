/* ============================================
   SKYRIDER - Audio Engine
   Web Audio API synth for kid-friendly sounds
   ============================================ */

class AudioEngine {
    constructor() {
        this.ctx = null;
        this.enabled = true;
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            this.initialized = true;
        } catch (e) {
            this.enabled = false;
        }
    }

    play(type) {
        if (!this.enabled || !this.ctx) return;
        if (this.ctx.state === 'suspended') this.ctx.resume();

        switch (type) {
            case 'click': this._beep(800, 0.08, 'sine'); break;
            case 'select': this._beep(600, 0.1, 'sine'); this._beep(900, 0.1, 'sine', 0.08); break;
            case 'engine': this._engineHum(); break;
            case 'boost': this._sweep(300, 1200, 0.3); break;
            case 'coin': this._beep(1200, 0.08, 'sine'); this._beep(1600, 0.08, 'sine', 0.08); break;
            case 'ring': this._beep(800, 0.15, 'sine'); this._beep(1000, 0.15, 'sine', 0.1); this._beep(1200, 0.15, 'sine', 0.2); break;
            case 'achievement': this._fanfare(); break;
            case 'trick': this._sweep(500, 1500, 0.2); this._sweep(1500, 500, 0.2, 0.2); break;
            case 'chat': this._beep(600, 0.05, 'sine'); this._beep(800, 0.05, 'sine', 0.05); break;
            case 'mission': this._fanfare(); break;
            case 'whoosh': this._noise(0.15); break;
            case 'levelup': this._fanfare(); break;
        }
    }

    _beep(freq, dur, type = 'sine', delay = 0) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.15, this.ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + delay + dur);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(this.ctx.currentTime + delay);
        osc.stop(this.ctx.currentTime + delay + dur + 0.01);
    }

    _sweep(startFreq, endFreq, dur, delay = 0) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(startFreq, this.ctx.currentTime + delay);
        osc.frequency.exponentialRampToValueAtTime(endFreq, this.ctx.currentTime + delay + dur);
        gain.gain.setValueAtTime(0.12, this.ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + delay + dur);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(this.ctx.currentTime + delay);
        osc.stop(this.ctx.currentTime + delay + dur + 0.01);
    }

    _fanfare() {
        const notes = [523, 659, 784, 1047];
        notes.forEach((f, i) => this._beep(f, 0.2, 'sine', i * 0.12));
    }

    _engineHum() {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.value = 80;
        gain.gain.setValueAtTime(0.03, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.5);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.5);
    }

    _noise(dur) {
        const bufferSize = this.ctx.sampleRate * dur;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * 0.1;
        }
        const source = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        source.buffer = buffer;
        gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
        source.connect(gain);
        gain.connect(this.ctx.destination);
        source.start();
    }
}

window.audioEngine = new AudioEngine();

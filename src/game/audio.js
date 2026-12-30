/**
 * Hybrid Audio Engine (F), haptics/vibration (I), and toast banner (R).
 * Uses bundled real CC0 / Public Domain / CC-BY-SA recordings for ambience
 * (nature_breeze.ogg, wind.ogg, rain.mp3) with automatic filtered-noise fallback
 * if a platform cannot decode a format, plus layered Web Audio SFX & propulsion.
 */
import { d, g } from "./utils.js";
import { A } from "./data/settings.js";

var F = {
	ctx: null,
	out: null,
	ambOut: null,
	noise: null,
	pink: null,
	motor: null,
	rainGain: null,
	rainSrc: null,
	windGain: null,
	windSrc: null,
	windFilter: null,
	natureGain: null,
	natureSrc: null,
	buffers: {},
	loading: {},
	lastBoomT: 0,
	init() {
		if (this.ctx) {
			this.ctx.state === `suspended` && this.ctx.resume().catch(() => {});
			this.preloadAmbience();
			return;
		}
		let e = window.AudioContext || window.webkitAudioContext;
		if (e) try {
			this.ctx = new e();
			this.out = this.ctx.createGain();
			this.ambOut = this.ctx.createGain();
			this.ambOut.connect(this.out);
			this.out.connect(this.ctx.destination);
			let sr = this.ctx.sampleRate, len = sr * 2;
			let wn = this.ctx.createBuffer(1, len, sr), wd = wn.getChannelData(0);
			let pn = this.ctx.createBuffer(1, len, sr), pd = pn.getChannelData(0);
			let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
			for (let i = 0; i < len; i++) {
				let w = Math.random() * 2 - 1;
				wd[i] = w;
				// Paul Kellet pink-noise approximation for warmer wind/rain/whoosh fallback
				b0 = .99886 * b0 + w * .0555179;
				b1 = .99332 * b1 + w * .0750759;
				b2 = .96900 * b2 + w * .1538520;
				b3 = .86650 * b3 + w * .3104856;
				b4 = .55000 * b4 + w * .5329522;
				b5 = -.7616 * b5 - w * .0168980;
				pd[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * .5362) * .055;
				b6 = w * .115926;
			}
			this.noise = wn;
			this.pink = pn;
			this.vol();
			this.preloadAmbience();
		} catch {
			this.ctx = null;
		}
	},
	preloadAmbience() {
		if (!this.ctx) return;
		this._loadBuf(`wind`, `/audio/wind.ogg`);
		this._loadBuf(`rain`, `/audio/rain.mp3`);
		this._loadBuf(`nature`, `/audio/nature_breeze.ogg`);
	},
	_loadBuf(key, url) {
		if (!this.ctx || this.buffers[key] || this.loading[key]) return;
		this.loading[key] = !0;
		fetch(url)
			.then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(Error(`HTTP ` + r.status))))
			.then((ab) => this.ctx.decodeAudioData(ab))
			.then((buf) => {
				this.buffers[key] = buf;
				// Upgrade live procedural fallback loop seamlessly if currently playing
				if (key === `wind` && this.windSrc && !this.windSrc._isReal) {
					let g = this.windGain?.gain.value || .02;
					this._stopWind();
					this.setWind(d((g - .01) / .14, .05, 1));
				} else if (key === `rain` && this.rainSrc && !this.rainSrc._isReal) {
					this._stopRain();
					this.setRain(!0);
				} else if (key === `nature` && this.natureSrc && !this.natureSrc._isReal) {
					let g = this.natureGain?.gain.value || .04;
					this._stopNature();
					this.setNature(d(g / .22, .1, 1));
				}
			})
			.catch(() => {
				// Leave fallback procedural ambience active without spamming console
				this.loading[key] = !1;
			});
	},
	vol() {
		let m = A.sound ? d((A.volume ?? 70) / 100, 0, 1) : 0;
		let am = A.sound ? d((A.ambientVolume ?? 65) / 100, 0, 1) : 0;
		if (this.out && this.ctx) this.out.gain.setTargetAtTime(m, this.ctx.currentTime, .04);
		if (this.ambOut && this.ctx) this.ambOut.gain.setTargetAtTime(am, this.ctx.currentTime, .06);
		if (!A.sound) {
			this.setRain(!1);
			this.setWind(0);
			this.setNature(0);
			this.motorOff();
		}
	},
	tone(e, t, n, r, i, a = 0) {
		let o = this.ctx;
		if (o && this.out && A.sound) try {
			let s = o.createOscillator(), c = o.createGain(), l = o.currentTime + a;
			s.type = r, s.frequency.setValueAtTime(e, l), s.frequency.linearRampToValueAtTime(t, l + n);
			c.gain.setValueAtTime(0, l), c.gain.linearRampToValueAtTime(i, l + Math.min(.04, n * .3)), c.gain.linearRampToValueAtTime(0, l + n);
			s.connect(c), c.connect(this.out), s.start(l), s.stop(l + n + .05);
		} catch {}
	},
	click() {
		this.tone(560, 700, .048, `triangle`, .042);
	},
	chime() {
		this.tone(523, 784, .16, `sine`, .055);
		this.tone(784, 1046, .2, `sine`, .048, .1);
	},
	flyby() {
		let t = this.ctx;
		if (!t || !this.pink || !this.out || !A.sound) return;
		try {
			let a = t.currentTime, n = t.createBufferSource(), f = t.createBiquadFilter(), g = t.createGain();
			n.buffer = this.pink, f.type = `bandpass`, f.Q.value = 1.4;
			f.frequency.setValueAtTime(920, a), f.frequency.exponentialRampToValueAtTime(180, a + .65);
			g.gain.setValueAtTime(.001, a), g.gain.linearRampToValueAtTime(.18, a + .18), g.gain.exponentialRampToValueAtTime(.001, a + .7);
			n.connect(f), f.connect(g), g.connect(this.out), n.start(a), n.stop(a + .75);
		} catch {}
	},
	targetSound(e) {
		A.sound && (e === `drone` ? (this.tone(185, 225, .28, `triangle`, .048), this.tone(225, 160, .32, `sine`, .04, .22)) : e === `fast` ? (this.flyby(), this.tone(760, 260, .34, `sine`, .032, .02)) : (this.tone(310, 460, .35, `sine`, .05), this.tone(460, 290, .4, `triangle`, .04, .28)));
	},
	siren() {
		if (A.sound) for (let e = 0; e < 2; e++) this.tone(380, 720, .85, `sawtooth`, .032, e * 1.7), this.tone(720, 380, .85, `sawtooth`, .032, e * 1.7 + .85);
	},
	boom(e = 1) {
		let t = this.ctx;
		if (t && this.noise && this.out && A.sound) try {
			let a = t.currentTime, p = Math.min(.88, e);
			// Crisp low-mid blast crack
			let n = t.createBufferSource(), r = t.createBiquadFilter(), i = t.createGain();
			n.buffer = this.pink || this.noise, r.type = `lowpass`;
			r.frequency.setValueAtTime(2200, a), r.frequency.exponentialRampToValueAtTime(68, a + 1.45);
			i.gain.setValueAtTime(p, a), i.gain.exponentialRampToValueAtTime(.001, a + 1.7);
			n.connect(r), r.connect(i), i.connect(this.out), n.start(a), n.stop(a + 1.75);
			// Sub-bass body thump
			this.tone(108, 28, .75, `sine`, Math.min(.68, p * .78));
			// Brief high debris crackle
			let c = t.createBufferSource(), cf = t.createBiquadFilter(), cg = t.createGain();
			c.buffer = this.noise, cf.type = `bandpass`, cf.frequency.setValueAtTime(2600, a), cf.Q.value = .8;
			cg.gain.setValueAtTime(p * .26, a), cg.gain.exponentialRampToValueAtTime(.001, a + .32);
			c.connect(cf), cf.connect(cg), cg.connect(this.out), c.start(a), c.stop(a + .36);
		} catch {}
	},
	thunder() {
		let e = this.ctx;
		if (e && this.noise && this.out && A.sound) try {
			let i = e.currentTime, t = e.createBufferSource(), n = e.createBiquadFilter(), r = e.createGain();
			t.buffer = this.pink || this.noise, n.type = `lowpass`;
			n.frequency.setValueAtTime(520, i), n.frequency.exponentialRampToValueAtTime(52, i + 2.8);
			r.gain.setValueAtTime(.01, i), r.gain.linearRampToValueAtTime(.62, i + .09), r.gain.exponentialRampToValueAtTime(.22, i + .95), r.gain.exponentialRampToValueAtTime(.001, i + 3.1);
			t.connect(n), n.connect(r), r.connect(this.ambOut || this.out), t.start(i), t.stop(i + 3.2);
			this.tone(68, 32, 1.4, `sine`, .18, .04);
		} catch {}
	},
	boomAt(dx, dz, yaw = 0, power = 1) {
		let t = this.ctx;
		if (!t || !this.noise || !this.out || !A.sound) return;
		let now = performance.now();
		if (now - this.lastBoomT < 55) return;
		this.lastBoomT = now;
		try {
			let rx = Math.cos(yaw), rz = -Math.sin(yaw), dist = Math.hypot(dx, dz) || 1;
			let pan = d((dx * rx + dz * rz) / Math.max(40, dist), -.95, .95);
			let att = d(power * (1 - Math.min(dist, 720) / 860), .12, .9);
			let n = t.createBufferSource(), r = t.createBiquadFilter(), i = t.createGain(), a = t.currentTime;
			n.buffer = this.pink || this.noise, r.type = `lowpass`;
			r.frequency.setValueAtTime(1900 - Math.min(1100, dist * 1.4), a);
			r.frequency.exponentialRampToValueAtTime(64, a + 1.4);
			i.gain.setValueAtTime(att, a), i.gain.exponentialRampToValueAtTime(.001, a + 1.6);
			n.connect(r), r.connect(i);
			if (t.createStereoPanner) {
				let sp = t.createStereoPanner();
				sp.pan.value = pan, i.connect(sp), sp.connect(this.out);
			} else i.connect(this.out);
			n.start(a), n.stop(a + 1.65);
			this.tone(94, 28, .68, `sine`, Math.min(.58, att * .68));
		} catch {}
	},
	_stopWind() {
		if (this.windSrc) {
			try { this.windSrc.stop(); } catch {}
			try { this.windSrc.disconnect(); } catch {}
			this.windSrc = null, this.windGain = null, this.windFilter = null;
		}
	},
	_stopRain() {
		if (this.rainSrc) {
			try { this.rainSrc.stop(); } catch {}
			try { this.rainSrc.disconnect(); } catch {}
			this.rainSrc = null, this.rainGain = null;
		}
	},
	_stopNature() {
		if (this.natureSrc) {
			try { this.natureSrc.stop(); } catch {}
			try { this.natureSrc.disconnect(); } catch {}
			this.natureSrc = null, this.natureGain = null;
		}
	},
	setWind(lvl = 0) {
		let t = this.ctx, bus = this.ambOut || this.out;
		if (!t || !bus) return;
		let on = A.sound && lvl > .01;
		if (on && !this.windSrc) try {
			let real = this.buffers.wind;
			let src = t.createBufferSource(), f = t.createBiquadFilter(), gn = t.createGain();
			src.buffer = real || this.pink || this.noise;
			if (!src.buffer) return;
			src.loop = !0;
			src._isReal = !!real;
			f.type = `lowpass`;
			f.frequency.value = real ? 1600 : 380;
			gn.gain.value = .001;
			src.connect(f), f.connect(gn), gn.connect(bus), src.start();
			this.windSrc = src, this.windFilter = f, this.windGain = gn;
		} catch {}
		else if (!on && this.windSrc) this._stopWind();
		if (this.windGain && this.windFilter && on) try {
			let k = d(lvl, 0, 1), isReal = this.windSrc?._isReal;
			let targetG = isReal ? (.03 + k * .22) : (.018 + k * .085);
			let targetF = isReal ? (650 + k * 2400) : (260 + k * 680);
			this.windGain.gain.setTargetAtTime(targetG, t.currentTime, .22);
			this.windFilter.frequency.setTargetAtTime(targetF, t.currentTime, .22);
		} catch {}
	},
	setRain(on) {
		let t = this.ctx, bus = this.ambOut || this.out;
		if (!t || !bus) return;
		let want = !!on && A.sound;
		if (want && !this.rainSrc) try {
			let real = this.buffers.rain;
			let src = t.createBufferSource(), f = t.createBiquadFilter(), gn = t.createGain();
			src.buffer = real || this.pink || this.noise;
			if (!src.buffer) return;
			src.loop = !0;
			src._isReal = !!real;
			if (real) { f.type = `lowpass`, f.frequency.value = 6500; }
			else { f.type = `bandpass`, f.frequency.value = 1650, f.Q.value = .55; }
			gn.gain.value = .001;
			src.connect(f), f.connect(gn), gn.connect(bus), src.start();
			this.rainSrc = src, this.rainGain = gn;
			gn.gain.setTargetAtTime(real ? .28 : .08, t.currentTime, .3);
		} catch {}
		else if (!want && this.rainSrc) this._stopRain();
	},
	setNature(lvl = 0) {
		let t = this.ctx, bus = this.ambOut || this.out;
		if (!t || !bus) return;
		let want = A.sound && lvl > .01;
		if (want && !this.natureSrc) try {
			let real = this.buffers.nature;
			if (!real) return; // Only play real nature birds/breeze recording; wind layer already handles fallback
			let src = t.createBufferSource(), gn = t.createGain();
			src.buffer = real;
			src.loop = !0;
			src._isReal = !0;
			gn.gain.value = .001;
			src.connect(gn), gn.connect(bus), src.start();
			this.natureSrc = src, this.natureGain = gn;
		} catch {}
		else if (!want && this.natureSrc) this._stopNature();
		if (this.natureGain && want) try {
			this.natureGain.gain.setTargetAtTime(d(lvl, 0, 1) * .22, t.currentTime, .35);
		} catch {}
	},
	motorOn() {
		let e = this.ctx;
		if (e && this.out && !this.motor) try {
			let o1 = e.createOscillator(), o2 = e.createOscillator(), sub = e.createOscillator();
			let lp = e.createBiquadFilter(), mg = e.createGain();
			let ns = e.createBufferSource(), nf = e.createBiquadFilter(), ng = e.createGain();
			o1.type = `sawtooth`, o2.type = `triangle`, sub.type = `sine`;
			o1.frequency.value = 62, o2.frequency.value = 124, sub.frequency.value = 31;
			lp.type = `lowpass`, lp.frequency.value = 420, lp.Q.value = 1.1;
			mg.gain.value = .001;
			o1.connect(lp), o2.connect(lp), sub.connect(lp), lp.connect(mg), mg.connect(this.out);
			if (this.pink || this.noise) {
				ns.buffer = this.pink || this.noise, ns.loop = !0;
				nf.type = `bandpass`, nf.frequency.value = 320, nf.Q.value = .9;
				ng.gain.value = .001;
				ns.connect(nf), nf.connect(ng), ng.connect(this.out);
				ns.start();
			}
			o1.start(), o2.start(), sub.start();
			this.motor = { o: o1, o2, sub, lp, a: mg, ns: this.pink || this.noise ? ns : null, nf, ng };
		} catch {}
	},
	motorSet(e) {
		if (!this.motor || !this.ctx) return;
		let now = this.ctx.currentTime, spd = Math.max(0, e || 0), k = d(spd / 220, 0, 1);
		let base = 54 + spd * .36;
		this.motor.o.frequency.setTargetAtTime(base, now, .08);
		this.motor.o2.frequency.setTargetAtTime(base * 2.01, now, .08);
		this.motor.sub.frequency.setTargetAtTime(base * .5, now, .08);
		this.motor.lp.frequency.setTargetAtTime(220 + k * 680, now, .1);
		this.motor.a.gain.setTargetAtTime(.014 + k * .042, now, .1);
		if (this.motor.nf && this.motor.ng) {
			this.motor.nf.frequency.setTargetAtTime(240 + k * 920, now, .12);
			this.motor.ng.gain.setTargetAtTime(.008 + k * .065, now, .12);
		}
	},
	motorOff() {
		if (this.motor) {
			try { this.motor.o.stop(), this.motor.o2.stop(), this.motor.sub.stop(); } catch {}
			try { this.motor.ns?.stop(); } catch {}
			try { this.motor.a.disconnect(), this.motor.ng?.disconnect(); } catch {}
			this.motor = null;
		}
	}
};
function I(e) {
	if (A.vibro) {
		try {
			if (window.AndroidBridge?.vibrate) {
				window.AndroidBridge.vibrate(Array.isArray(e) ? e[0] : e || 35);
				return;
			}
		} catch {}
		try {
			navigator.vibrate?.(e);
		} catch {}
	}
}
var L;
function R(e) {
	if (g(`#game`)?.classList.contains(`photo`)) return;
	let t = g(`#toast`);
	t && (t.textContent = e, t.style.opacity = `1`, L && clearTimeout(L), L = setTimeout(() => {
		t.style.opacity = `0`;
	}, 2400));
}

export { F, I, R };

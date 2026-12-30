/**
 * Time-of-day lighting presets (z), lighting resolver (ee),
 * environment/sun state (te), and weather/lightning system (ne).
 */
import { d, f, p } from "./utils.js";
import { A, P } from "./data/settings.js";
import { F, I } from "./audio.js";

var z = {
	dawn: {
		label: `Світанок`,
		h: 5.5,
		top: [.14, .18, .38],
		fog: [.62, .48, .58],
		cloud: [.82, .64, .66],
		sun: [.88, .18, -.35],
		sunC: [.68, .44, .38],
		amb: [.38, .34, .46],
		night: .42
	},
	sunrise: {
		label: `Схід сонця`,
		h: 6.5,
		top: [
			.28,
			.38,
			.72
		],
		fog: [
			.96,
			.74,
			.56
		],
		cloud: [
			1,
			.82,
			.72
		],
		sun: [
			.78,
			.28,
			-.48
		],
		sunC: [
			.82,
			.52,
			.34
		],
		amb: [
			.5,
			.44,
			.5
		],
		night: .18
	},
	day: {
		label: `День`,
		h: 13,
		top: [
			.18,
			.46,
			.88
		],
		fog: [
			.66,
			.80,
			.95
		],
		cloud: [
			1,
			.99,
			.97
		],
		sun: [
			-.34,
			.84,
			-.42
		],
		sunC: [
			.92,
			.84,
			.72
		],
		amb: [
			.48,
			.54,
			.66
		],
		night: 0
	},
	sunset: {
		label: `Захід сонця`,
		h: 19.2,
		top: [
			.20,
			.25,
			.56
		],
		fog: [
			.96,
			.58,
			.40
		],
		cloud: [
			1,
			.70,
			.52
		],
		sun: [
			-.82,
			.28,
			-.38
		],
		sunC: [
			.96,
			.52,
			.26
		],
		amb: [
			.42,
			.36,
			.48
		],
		night: .22
	},
	night: {
		label: `Ніч`,
		h: 23,
		top: [
			.018,
			.032,
			.095
		],
		fog: [
			.055,
			.085,
			.16
		],
		cloud: [
			.11,
			.15,
			.24
		],
		sun: [
			.4,
			.78,
			.44
		],
		sunC: [
			.22,
			.28,
			.46
		],
		amb: [
			.20,
			.26,
			.38
		],
		night: 1
	}
}, ee = {
	label: `День`,
	top: [
		0,
		0,
		0
	],
	fog: [
		0,
		0,
		0
	],
	cloud: [
		0,
		0,
		0
	],
	sun: [
		0,
		1,
		0
	],
	sunC: [
		0,
		0,
		0
	],
	amb: [
		0,
		0,
		0
	],
	night: 0,
	cloudAmt: .35,
	lightning: 0,
	near: 200,
	far: 900
}, te = {
	min: 630,
	period() {
		let e = this.min / 60 % 24;
		return e < 5 || e >= 21 ? `night` : e < 8 ? `sunrise` : e < 17 ? `day` : `sunset`;
	},
	hour() {
		return A.tod === `custom` ? A.customHour : A.tod !== `auto` && z[A.tod] ? z[A.tod].h : this.min / 60 % 24;
	},
	env() {
		let e = (this.hour() % 24 + 24) % 24, t, n, r;
		e < 4.5 ? (t = z.night, n = z.night, r = 0) : e < 5.5 ? (t = z.night, n = z.dawn, r = e - 4.5) : e < 6.8 ? (t = z.dawn, n = z.sunrise, r = (e - 5.5) / 1.3) : e < 10 ? (t = z.sunrise, n = z.day, r = (e - 6.8) / 3.2) : e < 17 ? (t = z.day, n = z.day, r = 0) : e < 19.5 ? (t = z.day, n = z.sunset, r = (e - 17) / 2.5) : e < 21.5 ? (t = z.sunset, n = z.night, r = (e - 19.5) / 2) : (t = z.night, n = z.night, r = 0);
		let i = d(Math.max(A.clouds / 100, A.weather === `cloudy` ? .82 : 0), 0, 1), a = A.weather === `rain` ? .55 : A.weather === `snow` ? .35 : A.weather === `cloudy` ? .32 : 0, o = 1 - Math.max(i * .25, a * .42), s = (1 - i * .55) * (1 - a * .6), c = f(1, .85, a), l = 1 - a * .38, u = ee;
		u.label = e < 4.5 || e >= 21 ? `Ніч` : e < 6 ? `Світанок` : e < 8.5 ? `Схід` : e < 17 ? `День` : `Захід`;
		let p = A.weather === `snow` ? .78 : A.weather === `rain` ? .42 : A.weather === `cloudy` ? .66 : A.winter ? .72 : -1, m = A.weather === `snow` ? .84 : A.weather === `rain` ? .48 : A.weather === `cloudy` ? .71 : A.winter ? .8 : -1, h = A.weather === `snow` ? .92 : A.weather === `rain` ? .56 : A.weather === `cloudy` ? .77 : A.winter ? .9 : -1;
		let _wa = A.weather === `clear` && A.winter ? .18 : a * .65;
		for (let e = 0; e < 3; e++) {
			u.top[e] = f(t.top[e], n.top[e], r) * o;
			let i = f(t.fog[e], n.fog[e], r), d = p < 0 ? i : e === 0 ? p : e === 1 ? m : h;
			u.fog[e] = f(i, d, _wa), u.cloud[e] = f(t.cloud[e], n.cloud[e], r) * l, u.sun[e] = f(t.sun[e], n.sun[e], r), u.sunC[e] = f(t.sunC[e], n.sunC[e], r) * s, u.amb[e] = f(t.amb[e], n.amb[e], r) * c;
		}
		let g = Math.hypot(u.sun[0], u.sun[1], u.sun[2]) || 1;
		return u.sun[0] /= g, u.sun[1] /= g, u.sun[2] /= g, u.night = f(t.night, n.night, r), u.cloudAmt = d(Math.max(i, A.weather === `rain` ? .88 : A.weather === `cloudy` ? .82 : A.weather === `snow` ? .72 : 0), 0, 1), u.lightning = ne.flash, u;
	},
	text() {
		let e = Math.floor(this.hour() * 60) % 1440;
		return String(e / 60 | 0).padStart(2, `0`) + `:` + String(e % 60).padStart(2, `0`);
	},
	set(e) {
		A.tod = e, e !== `auto` && e !== `custom` && z[e] && (this.min = z[e].h * 60), P();
	}
}, ne = {
	drops: [],
	_segs: [],
	_flakes: [],
	flash: 0,
	bolt: [],
	boltT: 0,
	nextStorm: 6,
	ensureDrops() {
		let _fxM = A.fxQual === 0 ? .55 : A.fxQual === 2 ? 1.35 : 1;
		let e = A.weather === `clear` || A.weather === `cloudy` ? 0 : Math.round((A.maxFps ? 80 : A.quality === 0 ? 110 : A.quality === 1 ? 200 : 300) * _fxM);
		for (; this.drops.length < e;) this.drops.push({
			ox: p(-85, 85),
			oy: p(0, 72),
			oz: p(-85, 85),
			sp: p(.85, 1.25),
			ph: p(0, 6.28)
		});
		this.drops.length > e && (this.drops.length = e);
	},
	triggerLightning(e = [
		0,
		20,
		0
	]) {
		this.flash = 1, this.boltT = .28;
		let t = e[0] + p(-260, 260), n = e[2] + p(-260, 260);
		this.bolt.length = 0;
		let r = t, i = n;
		for (let e = 0; e < 9; e++) {
			let t = 340 - e * 38, n = 340 - (e + 1) * 38, a = r + p(-22, 22), o = i + p(-22, 22);
			this.bolt.push({
				x0: r,
				y0: t,
				z0: i,
				x1: a,
				y1: n,
				z1: o,
				r: .92,
				g: .95,
				b: 1,
				a: 1
			}), e > 1 && e < 6 && Math.random() < .5 && this.bolt.push({
				x0: a,
				y0: n,
				z0: o,
				x1: a + p(-45, 45),
				y1: n - p(22, 48),
				z1: o + p(-45, 45),
				r: .78,
				g: .88,
				b: 1,
				a: .85
			}), r = a, i = o;
		}
		F.thunder(), I(45);
	},
	update(e, t, n) {
		let _alt = ((t && t[1]) || 0);
		let _wLvl = !n || !A.sound ? 0 : d((A.storm ? .62 : A.weather === `rain` ? .36 : A.weather === `cloudy` ? .24 : A.weather === `snow` ? .26 : .10) + _alt / 340 * .42, 0, 1);
		let _hr = (te.hour() % 24 + 24) % 24, _isDay = _hr >= 6 && _hr <= 20;
		let _nLvl = !n || !A.sound || A.weather === `rain` || A.weather === `snow` || A.storm ? 0 : d((_isDay ? .72 : .18) * (A.winter ? .28 : 1) * (1 - d(_alt / 180, 0, .82)), 0, 1);
		if (F.setWind(_wLvl), F.setRain(n && A.sound && A.weather === `rain`), F.setNature(_nLvl), this.flash = Math.max(0, this.flash - e * 2.8), this.boltT = Math.max(0, this.boltT - e), A.storm && n && (this.nextStorm -= e, this.nextStorm <= 0 && (this.nextStorm = p(4.5, 11), this.triggerLightning(t))), !n || (this.ensureDrops(), !this.drops.length)) return;
		let r = A.weather === `rain`, i = performance.now() * .001;
		for (let t = 0; t < this.drops.length; t++) {
			let n = this.drops[t];
			r ? (n.oy -= e * 78 * n.sp, n.ox -= e * 8) : (n.oy -= e * 9.5 * n.sp, n.ox += Math.sin(i * 1.5 + n.ph) * e * 4.5, n.oz += Math.cos(i * 1.2 + n.ph) * e * 2.8), n.oy < -10 && (n.oy += 82), n.ox < -85 && (n.ox += 170), n.ox > 85 && (n.ox -= 170), n.oz < -85 && (n.oz += 170), n.oz > 85 && (n.oz -= 170);
		}
	},
	render(e, t) {
		let n = 0;
		if (this.boltT > 0 && this.bolt.length) {
			let e = d(this.boltT / .28, 0, 1);
			for (let t = 0; t < this.bolt.length; t++) {
				let r = this.bolt[t], i = this._segs[n];
				i || (i = {
					x0: 0,
					y0: 0,
					z0: 0,
					x1: 0,
					y1: 0,
					z1: 0,
					r: 0,
					g: 0,
					b: 0,
					a: 1
				}, this._segs[n] = i), i.x0 = r.x0, i.y0 = r.y0, i.z0 = r.z0, i.x1 = r.x1, i.y1 = r.y1, i.z1 = r.z1, i.r = r.r, i.g = r.g, i.b = r.b, i.a = e, n++;
			}
		}
		if (A.weather === `rain`) {
			let e = t[0], r = t[1] - 28, i = t[2];
			for (let t = 0; t < this.drops.length; t++) {
				let a = this.drops[t], o = e + a.ox, s = r + a.oy, c = i + a.oz, l = this._segs[n];
				l || (l = {
					x0: 0,
					y0: 0,
					z0: 0,
					x1: 0,
					y1: 0,
					z1: 0,
					r: .72,
					g: .84,
					b: 1,
					a: .48
				}, this._segs[n] = l), l.x0 = o, l.y0 = s, l.z0 = c, l.x1 = o - .55, l.y1 = s - 4.4, l.z1 = c, l.r = .72, l.g = .84, l.b = 1, l.a = .48, n++;
			}
		} else if (A.weather === `snow`) {
			let n = t[0], r = t[1] - 24, i = t[2], a = this.drops.length;
			for (let e = 0; e < a; e++) {
				let t = this.drops[e], a = this._flakes[e];
				a || (a = {
					x: 0,
					y: 0,
					z: 0,
					s: .45,
					r: .96,
					g: .98,
					b: 1,
					a: .88
				}, this._flakes[e] = a), a.x = n + t.ox, a.y = r + t.oy, a.z = i + t.oz, a.s = .45 * t.sp;
			}
			a && e.particles(this._flakes, a);
		}
		n && e.lines(this._segs, n);
	},
	label() {
		let e = A.weather === `rain` ? `Дощ` : A.weather === `snow` ? `Сніг` : A.weather === `cloudy` ? `Хмарно` : `Ясно`;
		return A.storm ? e + ` · Гроза` : e;
	}
};

export { z, ee, te, ne };

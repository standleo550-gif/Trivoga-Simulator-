/**
 * Threat & wave manager: spawning, random/custom waves, route simulation, and sector alerts.
 */
import { d, f, p, m, hasPusher, segPtDistSq, h, g, _ } from "../utils.js";
import { v, y, b, x, S, D, O } from "../data/catalog.js";
import { k, A, j, M, N, P } from "../data/settings.js";
import { F, I, R } from "../audio.js";
import { z, ee, te, ne } from "../environment.js";
import { V, H } from "../data/mapData.js";

export function createThreatsSystem(e) {
		return {
			list: [],
			log: [],
			id: 1,
			waveT: 14,
			waveN: 1,
			MAX_TARGETS: 45,
			add(e, t, n, r, i) {
				let a = y[e] || y.komar, [o, ...s] = t;
				if (!s.length) {
					let e = this.city();
					s.push([e.x, e.y]);
				}
				if (this.list.length >= this.MAX_TARGETS) return R(`Досягнуто ліміт активних об’єктів у повітрі`), null;
				let c = {
					id: this.id++,
					type: e,
					x: o[0],
					y: o[1],
					route: s,
					speed: n || a.speed,
					ang: 0,
					left: a.range,
					engaged: !1,
					wave: i || 0,
					status: `В польоті`
				};
				return c.ang = Math.atan2(s[0][0] - c.x, -(s[0][1] - c.y)), this.list.push(c), j.launched++, P(), i || (this.note(`${a.name}: з’явився ${this.where(c)}`), r || (F.flyby(), I(60))), c;
			},
			city() {
				let t = e.cities.filter((t) => t.size > 1 && !(e.regionAt(t.x, t.y) || {}).enemy);
				return t[Math.random() * t.length | 0] || e.cities[0];
			},
			wave(e) {
				return this.customWave(A.droneWaveN, A.abstractWaveN, e);
			},
			customWave(e = 10, t = 4, n = !1) {
				let r = d(Math.round(e), 8, 15), i = d(Math.round(t), 0, 15);
				if (this.MAX_TARGETS - this.list.length < 4) return R(`Забагато активних цілей. Очистіть частину перед новою хвилею.`), 0;
				let a = re.spawn[Math.random() * re.spawn.length | 0], o = this.city(), s = [a[0] + (o.x - a[0]) * .16, a[1] + (o.y - a[1]) * .16], c = this.waveN++, l = (e, t) => [e[0] + p(-t, t), e[1] + p(-t, t)], u = [
					`komar`,
					`komar`,
					`komar`,
					`jet`,
					`heavy`,
					`bug`
				], f = [
					`arrow`,
					`sprint`,
					`parcel`,
					`acorn`,
					`cargo`,
					`orb`,
					`glider`,
					`unknown`,
					`comet`
				], m = 0;
				for (let e = 0; e < r && this.list.length < this.MAX_TARGETS; e++) {
					let t = u[e % u.length];
					this.add(t, [l(s, 52), l([o.x, o.y], 18)], null, !0, c) && m++;
				}
				for (let e = 0; e < i && this.list.length < this.MAX_TARGETS; e++) {
					let t = f[e % f.length];
					this.add(t, [l(s, 36), l([o.x, o.y], 14)], null, !0, c) && m++;
				}
				return this.note(`Хвиля #${c}: ${r} дронів + ${i} повітряних цілей${o.name ? ` (` + o.name + `)` : ``}`), n || (R(`Ігрова хвиля: ${r} дронів і ${i} цілей`), F.siren(), I([
					180,
					90,
					180
				])), m;
			},
			random(e) {
				let t = Object.keys(y), n = t[Math.random() * t.length | 0], r = this.city(), i = y[n].range < 120 ? [r.x + p(-45, 45), r.y + p(-45, 45)] : [...re.spawn[Math.random() * re.spawn.length | 0]];
				return this.add(n, [i, [r.x + p(-12, 12), r.y + p(-12, 12)]], null, e);
			},
			where(t) {
				let n = e.regionAt(t.x, t.y);
				return n ? `(` + n.title + `)` : `(повітряний простір)`;
			},
			note(e) {
				this.log.unshift(te.text() + ` · ` + e), this.log.length = Math.min(this.log.length, 35);
			},
			remove(e) {
				let t = this.list.indexOf(e);
				t >= 0 && (this.list.splice(t, 1), this.note(`${y[e.type].name}: нейтралізовано ${this.where(e)}`));
			},
			escaped(e, t) {
				e.x = t[0], e.y = t[1], e.engaged = !1;
			},
			update(t, n, r, i) {
				let a = t * A.mapSpeed / 3600;
				for (let e of [...this.list]) {
					if (e.engaged) continue;
					let t = e.speed * a;
					for (e.left -= t; t > 0 && e.route.length;) {
						let [n, r] = e.route[0], i = n - e.x, a = r - e.y, o = Math.hypot(i, a);
						o > .01 && (e.ang = Math.atan2(i, -a)), o <= t ? (e.x = n, e.y = r, t -= o, e.route.shift()) : (e.x += i / o * t, e.y += a / o * t, t = 0);
					}
					if (!e.route.length || e.left <= 0) {
						let t = this.list.indexOf(e);
						t >= 0 && this.list.splice(t, 1), this.note(`${y[e.type].name}: завершив маршрут ${this.where(e)}`), r(e.x, e.y), i() || (j.missed++, P(), R(`${y[e.type].name} завершив демонстраційний маршрут`));
					}
				}
				A.waves && !i() && !this.list.length && (this.waveT -= t, this.waveT <= 0 && (this.waveT = 14, this.customWave(A.droneWaveN, Math.min(4, A.abstractWaveN), !1)));
				for (let t of e.regions) if (!t.enemy) {
					let n = t.alert;
					t.alert = this.list.some((n) => e.regionAt(n.x, n.y) === t), t.alert && !n && this.note(`Сектор активний: ${t.title}`);
				}
			}
		};
}

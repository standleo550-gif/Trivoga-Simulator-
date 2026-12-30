/**
 * Core game controller: modes (intercept, character, turret, drone, free, observer, interior),
 * driving/hijacking, weapons & SAM quest, evasion/flares, photo mode, benchmark,
 * Auto-LOD, minimap, labels, and multiplayer bridge hooks.
 */
import { d, f, p, m, hasPusher, segPtDistSq, h, g, _ } from "../utils.js";
import { v, y, b, x, S, D, O } from "../data/catalog.js";
import { k, A, j, M, N, P } from "../data/settings.js";
import { F, I, R } from "../audio.js";
import { z, ee, te, ne } from "../environment.js";
import { V, H } from "../data/mapData.js";

export function createGameController(e, t, n, r, i, a, o, s) {
		let c = [], l = [], u = [], h = [], _ = [], v = [], b = [], S = [
			{
				x: 135,
				z: -185,
				yaw: Math.PI,
				aimYaw: Math.PI,
				aimPitch: .32,
				cd: .6,
				hp: 10,
				maxHp: 10,
				deadT: 0,
				hitFlash: 0,
				smokeT: 0,
				name: `МВГ-1 (Місто)`
			},
			{
				x: -345,
				z: 430,
				yaw: -Math.PI / 2,
				aimYaw: -Math.PI / 2,
				aimPitch: .34,
				cd: 1.2,
				hp: 10,
				maxHp: 10,
				deadT: 0,
				hitFlash: 0,
				smokeT: 0,
				name: `МВГ-2 (Арена)`
			},
			{
				x: -18,
				z: 165,
				yaw: .4,
				aimYaw: .4,
				aimPitch: .3,
				cd: .9,
				hp: 10,
				maxHp: 10,
				deadT: 0,
				hitFlash: 0,
				smokeT: 0,
				name: `МВГ-3 (Квартал)`
			}
		], C = 0, w = {
			x: S[0].x,
			z: S[0].z,
			yaw: S[0].yaw
		}, T = !1, E = 0, D = 0, O = !1, k = 0, pv = 0, pDead = 0, searchOn = !0, thermalOn = !1, _inVehBoom = !1, charCamMode = 1, windowHits = [], charAutoOn = !1, charScanOn = !1, charScanT = 0, charLockName = ``, charLockDist = 0, charRole = `civilian`, pistolOut = !1, pistolCd = 0, charFireHeld = !1, charWeapon = `rifle`, bazookaLockId = null, bazookaLockT = 0, bazookaLockName = ``, samCd = 10, _lastDownCnt = j.down || 0, _carPedals = { g: 0, b: 0, l: 0, r: 0 }, charHp = 100, spawnedCars = [], npcs = [], activeCar = null, nearCar = null, _nearTalk = null, _tccHonkCd = 0, _photoPreset = 0, _photoOrbitAng = 0, _photoFree = !1, _prevModeBeforePhoto = null, evRespawnT = 0, evOn = !1, evHp = 100, evTime = 0, evFlCd = 0, evFlT = 0, evDmg = 0, evFalling = !1, evFallVy = 0, evFallSpin = 0, evOver = !1, evHunters = [], evFlares = [], _craftTint = () => thermalOn && (Y.mode === `turret` || Y.mode === `character`) ? [.04, .06, .04, 1] : A.craftColor === `black` ? [.18, .20, .25, .64] : A.craftColor === `white` ? [.88, .90, .94, .60] : null, _carModels = {
			bmw: {
				name: `BMW M5 F90`,
				maxSpd: 46,
				hp: 8
			},
			mercedes: {
				name: `Mercedes-AMG E63`,
				maxSpd: 44,
				hp: 9
			},
			sedan: {
				name: `Toyota Camry (Sedan)`,
				maxSpd: 34,
				hp: 6
			},
			suv: {
				name: `SUV Позашляховик`,
				maxSpd: 32,
				hp: 11
			},
			sport: {
				name: `Спорткар GT`,
				maxSpd: 56,
				hp: 7
			},
			tcc: {
				name: `Бус ТЦК (жартівливий)`,
				maxSpd: 29,
				hp: 999,
				isTcc: !0
			},
			sam: { name: `Авто-ЗРК (ППО)`, maxSpd: 36, hp: 16, isSam: !0 } }, _spawnCityLife = () => {
			if (!spawnedCars.some((c) => c.model === `tcc`)) {
				spawnedCars.push({
					id: `tcc_bus`,
					model: `tcc`,
					name: _carModels.tcc.name,
					x: 42,
					z: 68,
					yaw: Math.PI / 2,
					speed: 8,
					maxSpd: _carModels.tcc.maxSpd,
					hp: 999,
					maxHp: 999,
					dead: !1,
					hitFlash: 0,
					smokeT: 0,
					isTcc: !0,
					tccAi: !0,
					patrolA: 0
				});
			}
			if (!npcs.some((np) => np.friendly)) {
				let presets = [
					{ x: 14, z: 32, outfit: `civilian`, name: `Олег (перехожий)`, route: [[14, 32], [14, 78], [-18, 78], [-18, 32]] },
					{ x: -24, z: 46, outfit: `winter`, name: `Оксана (мешканка)`, route: [[-24, 46], [28, 46], [28, 86], [-24, 86]] },
					{ x: 46, z: 62, outfit: `pilot`, name: `Дядько Ігор (Бус ТЦК)`, isTccNpc: !0, route: [[46, 62], [38, 62]] },
					{ x: -12, z: -26, outfit: `operator`, name: `Максим (волонтер)`, route: [[-12, -26], [32, -26], [32, 10], [-12, 10]] }
				];
				for (let pr of presets) npcs.push({
					x: pr.x,
					z: pr.z,
					yaw: 0,
					hp: 999,
					cd: 999,
					dead: !1,
					deadT: 0,
					friendly: !0,
					isTccNpc: !!pr.isTccNpc,
					outfit: pr.outfit,
					name: pr.name,
					route: pr.route,
					wpIdx: 0,
					walkT: Math.random() * 6,
					moving: !0,
					waitT: 0
				});
			}
		}, _blastPower = (t) => {
			if (!t) return 1.1;
			let ty = t.type || ``, sz = t.T?.size || 1, sp = t.speed || t.T?.speed || 160;
			if (ty === `jet` || ty === `rocket` || ty === `sprint` || ty === `cruise` || ty === `arrow` || ty === `comet` || ty === `ballistic` || sp > 320) return 2.5;
			if (ty === `shahed_heavy` || ty === `heavy` || ty === `cargo` || ty === `shahed_fast` || sz >= 1.35) return 1.75;
			if (ty === `bug` || ty === `shahed_mini` || ty === `glider` || sp < 135) return .72;
			return 1.2;
		}, _spawnEvHunters = () => {
			let dr = Y?.drone || {
				x: 0,
				y: 90,
				z: 0,
				yaw: 0
			};
			evHunters = [];
			for (let i = 0; i < 2; i++) {
				let a = dr.yaw + Math.PI + (i === 0 ? -.7 : .7), dist = 235 + i * 55;
				evHunters.push({
					x: dr.x + Math.sin(a) * dist,
					y: Math.max(58, dr.y + 28 + i * 14),
					z: dr.z + Math.cos(a) * dist,
					yaw: a + Math.PI,
					pitch: 0,
					roll: 0,
					cd: 1.4 + i * .9,
					spd: 74 + i * 6
				});
			}
		}, M = [], N = [], L = [], z = [], ee = 0, re = 1, ie = null, B = !1, ae = ``, oe = !1, V = !1, U = 0, W = !1, se = !1, ce = null, G = {
			x: 0,
			y: 90,
			z: 0,
			yaw: 0,
			pitch: 0,
			roll: 0,
			speed: 180,
			want: 180,
			batt: 1e3,
			dead: !1
		}, K = x.p1, le = `p1`, ue = {
			mx: 628.5,
			my: 228
		}, de = !1, fe = 0, q = 0, pe = 0, me = 0, he = 0, ge = !1, _e = null, ve = 0, ye = null, be = null, xe = null, Se = 0, Ce = 1, we = 0, Te = ``, Ee = 0, et = 0, tt, nt = 0, it = ``, at = 0, ot = null, st = null, ct = !1, lt = null, ut = [], dt = [], ft = [], pt = [], J = /* @__PURE__ */ new Float32Array(16), mt = /* @__PURE__ */ new Float32Array(16), ht = /* @__PURE__ */ new Float32Array(16), gt = [], _t = [], vt = [], yt = {}, bt = /* @__PURE__ */ new Float32Array(16), xt = (e) => {
			let t = p(0, 6.283), n = Math.asin(p(-1, 1));
			return [
				Math.cos(t) * Math.cos(n) * e,
				Math.sin(n) * e,
				Math.sin(t) * Math.cos(n) * e
			];
		}, St = (e) => e === `drone` ? `Дрон` : e === `fast` ? `Швидкий` : `Апарат`;
		function Ct(e, t) {
			let n = y[t] || y.komar, r = 0, i = d(n.max, 120, 950), a = d(n.speed, r, i);
			return e.type = y[t] ? t : `komar`, e.T = n, e.cat = n.cat, e.name = `${n.name} #${e.id}`, e.short = ((e, t) => `${{
				komar: `Д`,
				jet: `Р`,
				bug: `К`,
				heavy: `В`,
				arrow: `І`,
				comet: `М`,
				sprint: `С`,
				parcel: `П`,
				acorn: `Пл`,
				cargo: `А`,
				orb: `О`,
				glider: `Л`,
				unknown: `Н`
			}[e] || `А`}${t}`)(e.type, e.id), e.color = n.color, e.minSpd = r, e.maxSpd = i, e.speed = 0, e.want = 0, e.camDist = Math.round(d(30 + (n.size - 1) * 18, 26, 62)), e;
		}
		function wt(e, t, n, r, i = Math.PI, a = 0, o = 260, s = 180, c = `komar`) {
			return Ct({
				id: e,
				x: t,
				y: n,
				z: r,
				yaw: i,
				pitch: 0,
				roll: 0,
				stallVy: 0,
				crashed: !1,
				crashT: 0,
				warnT: 0,
				bounceT: 0,
				status: `manual`,
				autoFly: !1,
				wp: null,
				orbitCx: a,
				orbitCz: o,
				orbitRad: s,
				orbitAng: p(0, 6.28),
				orbitDir: e % 2 ? 1 : -1,
				camYaw: 0,
				camPitch: .14,
				camDist: 32,
				camMode: 0,
				lastTrail: 0,
				type: `komar`,
				T: y.komar,
				cat: `drone`,
				name: ``,
				short: ``,
				color: `#f5c542`,
				minSpd: 0, maxSpd: 260,
				speed: 0,
				want: 0
			}, c);
		}
		function Tt() {
			re = 1, z = [
				[
					20,
					82,
					420,
					Math.PI,
					20,
					290,
					175,
					`komar`
				],
				[
					-120,
					108,
					360,
					Math.PI + .35,
					-130,
					250,
					155,
					`jet`
				],
				[
					145,
					66,
					340,
					Math.PI - .35,
					115,
					295,
					130,
					`bug`
				],
				[
					-45,
					126,
					500,
					Math.PI,
					-10,
					380,
					200,
					`heavy`
				],
				[
					255,
					134,
					170,
					-Math.PI * .65,
					210,
					140,
					215,
					`arrow`
				],
				[
					-230,
					118,
					195,
					Math.PI * .55,
					-200,
					170,
					195,
					`sprint`
				],
				[
					95,
					142,
					520,
					-Math.PI * .85,
					60,
					420,
					225,
					`orb`
				],
				[
					-160,
					92,
					480,
					Math.PI * .82,
					-135,
					390,
					185,
					`glider`
				]
			].map((e) => wt(re++, ...e)), ee = 0, Y.drones = z, Y.activeDroneIdx = 0;
		}
		function Et(e) {
			return e.crashed ? `Перезапуск` : e === Y.drone ? e.wp && e.autoFly ? `До точки` : e.autoFly ? `Автопілот` : `Керування` : e.wp ? `Маршрут` : `Патруль`;
		}
		let _lastSpdPct = -1, _lastSpdKmh = -1, _camEyeSmooth = null, _camLookSmooth = null, _camBlendT = 0, _camCenterAnim = null, _lastCamKey = ``;
		function _syncSpdGauge(pct, kmh) {
			let pRound = d(Math.round(pct / 5) * 5, 0, 100), kRound = Math.max(0, Math.round(kmh));
			if (pRound === _lastSpdPct && kRound === _lastSpdKmh) return;
			_lastSpdPct = pRound, _lastSpdKmh = kRound;
			let elSpd = g(`#spd`), elPct = g(`#spdPct`), elT = g(`#spdT`), elFill = g(`#spdFill`), elThumb = g(`#spdThumb`);
			elPct && (elPct.textContent = `${pRound}%`), elT && (elT.textContent = `${kRound} км/г`);
			elSpd && elSpd.setAttribute(`aria-valuenow`, String(pRound));
			elFill && (elFill.style.height = `${pRound}%`);
			elThumb && (elThumb.style.bottom = `${pRound}%`);
		}
		function _triggerCamBlend(dur = .34) {
			_camBlendT = dur;
		}
		function _resetCamSmooth() {
			_camEyeSmooth = null, _camLookSmooth = null, _camBlendT = 0, _camCenterAnim = null, _lastCamKey = ``;
		}
		function en(e, t, n) {
			let r = g(`#spdR`);
			r && (r.min = String(e), r.max = String(t), r.value = String(n));
			let maxS = Math.max(1, Number(t) || 1);
			_lastSpdPct = -1, _syncSpdGauge(n / maxS * 100, n);
		}
		let Y = {
			on: !1,
			mode: `intercept`,
			lastOutdoorMode: `character`,
			photoMode: !1,
			autoLodLevel: 0,
			camYaw: 0,
			camPitch: 0,
			camDist: 28,
			camMode: 0,
			stick: {
				x: 0,
				y: 0
			},
			freeUp: 0,
			freePos: {
				x: 0,
				y: 78,
				z: 165,
				yaw: 0,
				pitch: -.35
			},
			obsCenter: [
				0,
				12,
				0
			],
			obsRadius: 210,
			obsHeight: 92,
			obsAng: 0,
			drones: z,
			activeDroneIdx: 0,
			wpPickMode: !1,
			ambientSky: L,
			craters: M,
			benchActive: !1,
			get drone() {
				return z[ee] || z[0] || wt(1, 20, 82, 420);
			},
			banner(e, t = 2200) {
				if (this.photoMode) return;
				let n = g(`#banner`);
				n && (n.textContent = e), tt && clearTimeout(tt), e && (tt = setTimeout(() => {
					let e = g(`#banner`);
					e && (e.textContent = ``);
				}, t));
			},
			spdLabel() {
				let isD = this.mode === `drone` && this.drone, want = isD ? this.drone.want : G.want, maxS = Math.max(1, isD ? this.drone.maxSpd : K.max || 1);
				let r = g(`#spdR`);
				r && (r.value = String(Math.round(want)));
				_syncSpdGauge(want / maxS * 100, want);
			},
			setWantSpeed(e) {
				let isD = this.mode === `drone` && this.drone, maxS = isD ? this.drone.maxSpd : K.max;
				isD ? this.drone.want = d(e, 0, maxS) : G.want = d(e, 0, maxS), this.spdLabel();
			},
			setSpeedPct(pct) {
				let pVal = d(Math.round(pct / 5) * 5, 0, 100), isD = this.mode === `drone` && this.drone, maxS = isD ? this.drone.maxSpd : K.max;
				this.setWantSpeed(maxS * pVal / 100);
			},
			cancelCamCenter() {
				_camCenterAnim = null;
			},
			centerCamera() {
				if (!this.on) return;
				let ty = this.mode === `character` ? r.yaw : this.mode === `interior` ? Math.PI : 0;
				let tp = this.mode === `drone` || this.mode === `intercept` ? (this.camMode === 1 ? 0 : .14) : this.mode === `character` ? (charCamMode === 1 ? .06 : charCamMode === 2 ? .42 : .25) : this.mode === `turret` ? .25 : this.mode === `interior` ? .08 : this.mode === `observer` ? -.18 : this.freePos.pitch;
				if (this.mode === `free`) {
					_camCenterAnim = { mode: `free`, ty: 0, tp: -.25 };
				} else {
					_camCenterAnim = { mode: this.mode, ty, tp };
				}
				F.click(), R(`Камеру відцентровано`);
			},
			setAuto(e) {
				W = !!e, W || (se = !1);
				let t = g(`#auto`);
				t && (t.classList.toggle(`on`, W), t.textContent = W ? `Авто ✓` : `Авто ⌖`);
			},
			start(e, t) {
				for (let _t of N) _t.alive && _t.t && (_t.t.engaged = !1);
				le = t, K = x[t] || x.p1;
				let r = y[e.type] || y.komar;
				this.on = !0, this.mode = `intercept`, this.photoMode = !1, this.wpPickMode = !1, _resetCamSmooth(), T = !1, D = 0, O = !1, b = [], Te = ``, Ee = 0, c = [], l = [], u = [], h = [], _ = [], v = [], M = [], L = [], this.craters = M, this.ambientSky = L, et = 0, _e = null, ve = 0, this.camMode = 0, this.camYaw = 0, this.camPitch = 0, this.camDist = 30, W = !1, se = !1, this.stick = {
					x: 0,
					y: 0
				}, this.freeUp = 0, pe = 1, q = 0, me = 0, ge = !1, he = 0, V = !1, be = null, ye = null;
				let i = -e.ang, s = [e, ...a.list.filter((t) => t !== e && !t.engaged && (e.wave && t.wave === e.wave || Math.hypot(t.x - e.x, t.y - e.y) < 70))].slice(0, 16);
				de = s.length >= 4, oe = de || e.speed > K.max * .95, G = {
					x: 0,
					y: Math.max(85, r.alt - 20),
					z: 0,
					yaw: oe ? i + Math.PI : i,
					pitch: 0,
					roll: 0,
					stallVy: 0,
					speed: 0,
					want: 0,
					batt: K.battery * 60,
					dead: !1
				}, ue = {
					mx: e.x,
					my: e.y
				};
				let d = Math.sin(G.yaw), f = Math.cos(G.yaw), m = (e, t) => ({
					x: d * e - f * t,
					z: f * e + d * t
				});
				n.setOrigin(-e.x * 1e3, -e.y * 1e3, [
					{
						id: `park`,
						name: `Центральний парк`,
						type: `park`,
						icon: `🌳`,
						...m(300, -180)
					},
					{
						id: `city`,
						name: `Міський квартал`,
						type: `city`,
						icon: `🏙`,
						...m(850, -140)
					},
					{
						id: `power`,
						name: `Електростанція`,
						type: `power`,
						icon: `⚡`,
						...m(700, 480)
					},
					{
						id: `factory`,
						name: `Промзона`,
						type: `factory`,
						icon: `🏭`,
						...m(520, -520)
					},
					{
						id: `lake`,
						name: `Озеро`,
						type: `lake`,
						icon: `🌊`,
						...m(480, 260)
					},
					{
						id: `stadium`,
						name: `Стадіон`,
						type: `stadium`,
						icon: `🏟`,
						...m(980, 240)
					},
					{
						id: `mall`,
						name: `Торговий центр`,
						type: `mall`,
						icon: `🏬`,
						...m(640, -320)
					},
					{
						id: `school`,
						name: `Школа`,
						type: `school`,
						icon: `🏫`,
						...m(220, 220)
					},
					{
						id: `hospital`,
						name: `Лікарня`,
						type: `hospital`,
						icon: `🏥`,
						...m(280, -360)
					},
					{
						id: `rail`,
						name: `Вокзал`,
						type: `rail`,
						icon: `🚆`,
						...m(120, -60)
					},
					{
						id: `village`,
						name: `Село`,
						type: `village`,
						icon: `🏡`,
						...m(360, -480)
					}
				]);
				let _bi = 0, S = 0;
				N = s.map((e) => {
					let t = e.speed > K.max * .95, n, r;
					if (!de) n = oe ? Math.min(1800, e.speed / 3.6 * 5) : 200, r = _bi++ * 130;
					else if (t) n = 1500 + S * 280, r = (S % 3 - 1) * 110, S++;
					else {
						let e = _bi / 4 | 0, t = _bi % 4;
						n = 480 + e * 130 + t % 2 * 40, r = (t - 1.5) * 75 + e % 2 * 30, _bi++;
					}
					let i = y[e.type] || y.komar, a = Math.max(48, i.alt + (de ? p(-25, 35) : 0)), o = m(n, r);
					return {
						t: e,
						T: i,
						type: e.type,
						x: o.x,
						y: a,
						z: o.z,
						yaw: oe ? G.yaw + Math.PI : G.yaw,
						pitch: 0,
						roll: 0,
						baseAlt: a,
						v: e.speed / 3.6,
						wob: p(0, 9),
						age: 0,
						alive: !0,
						fast: t,
						label: null
					};
				}), ce = N[0] || null, fe = N.length;
				for (let e of s) e.engaged = !0;
				this.syncControls(), en(0, K.max, 0), this.spdLabel();
				let C = g(`#result`);
				C && (C.style.display = `none`);
				let w = g(`#labels`);
				w && (w.textContent = ``), this.setAuto(!1);
				let _city = o.nearestCity(e.x, e.y);
				this.banner(`Сектор: ${_city.name}${de ? ` · цілей: ` + fe : ``}`, 3200), F.init(), F.motorOn();
			},
			enterWorld(e = `character`, t = null) {
				if (!this.on || this.mode === `intercept`) {
					for (let t of N) t.alive && t.t && (t.t.engaged = !1);
					n.setupExploreWorld(), r.reset(), c = [], l = [], u = [], h = [], _ = [], v = [], windowHits = [], M = [], b = [], L = [], Te = ``, T = !1, D = 0, O = !1, evOn = !1, evHp = 100, evTime = 0, evFlCd = 0, evFlT = 0, evDmg = 0, evFalling = !1, evOver = !1, evHunters.length = 0, evFlares.length = 0, this.craters = M, N = [], ce = null, _e = null, et = 0, Ee = 0, ue = {
						mx: 628.5,
						my: 228
					}, this.wpPickMode = !1, mn(!0);
				}
				e !== `drone` && (evOn = !1, evFalling = !1, evOver = !1, evRespawnT = 0, evHunters.length = 0, evFlares.length = 0);
				e !== `character` && (charAutoOn = !1, charScanOn = !1, charLockName = ``, pistolOut = !1, activeCar = null, nearCar = null);
				s.onPauseLod?.(2e3), _resetCamSmooth();
				this.on = !0, this.mode = e, this.photoMode = !1, this.wpPickMode = !1, this.stick = {
					x: 0,
					y: 0
				}, this.freeUp = 0;
				if (e === `drone`) {
					z.length || Tt();
					let e = this.drone;
					this.camYaw = e.camYaw, this.camPitch = e.camPitch, this.camDist = e.camDist, this.camMode = e.camMode, en(e.minSpd, e.maxSpd, e.want), this.spdLabel(), _n(), F.init(), F.motorOn();
				} else if (e === `turret`) {
					let e = S[C];
					w.x = e.x, w.z = e.z, w.yaw = e.yaw;
					let t = e.yaw, n = .3, r = 1e9;
					for (let e = 0; e < L.length; e++) {
						let i = L[e], a = Math.cos(i.ang) * i.rad, o = Math.sin(i.ang) * i.rad, s = i.alt + Math.sin(i.wob) * 6, c = a - w.x, l = s - 4.4, u = o - w.z, f = Math.hypot(c, l, u);
						f < r && (r = f, t = Math.atan2(c, u), n = d(Math.atan2(l, Math.hypot(c, u)), .05, 1.15));
					}
					this.camYaw = t, this.camPitch = n, this.camDist = 14, T = !1, D = 0, O = !1, b.length = 0, F.motorOff();
				} else e === `character` && (charCamMode = 1, _spawnCityLife()), this.camYaw = e === `character` ? r.yaw : 0, this.camPitch = e === `character` ? 0 : -.28, this.camDist = e === `character` ? 18 : 190, F.motorOff();
				let i = g(`#result`);
				i && (i.style.display = `none`);
				let a = g(`#labels`);
				a && (a.textContent = ``), g(`#menu`)?.classList.remove(`on`), g(`#game`)?.classList.add(`on`), t && this.teleport(t), this.syncControls();
				let o = {
					character: `1-е лице · Підійдіть до будинку або Буса ТЦК`,
					turret: `МВГ · Пікап із туреллю`,
					drone: `Флот апаратів (${z.length}) · ${this.drone.name}`,
					free: `Вільна камера · Огляд 3D-світу`,
					observer: `Загальна камера · Кінематографічний огляд 3D-світу`
				};
				this.banner(o[e] || ``, 3e3), s.onPush();
			},
			enterInterior(e) {
				if (!i.has(e)) {
					R(`Інтер’єр для цієї споруди недоступний`);
					return;
				}
				if (!this.on || this.mode === `intercept`) {
					for (let t of N) t.alive && t.t && (t.t.engaged = !1);
					n.setupExploreWorld(), r.reset(), c = [], l = [], u = [], h = [], _ = [], v = [], windowHits = [], M = [], b = [], L = [], Te = ``, T = !1, D = 0, O = !1, this.craters = M, N = [], ce = null, _e = null, et = 0, Ee = 0, ue = {
						mx: 628.5,
						my: 228
					}, this.wpPickMode = !1, mn(!0);
				}
				s.onPauseLod?.(2e3), _resetCamSmooth(), this.lastOutdoorMode = this.mode === `interior` ? this.lastOutdoorMode || `character` : this.mode, this.on = !0, this.mode = `interior`, this.photoMode = !1, this.stick = {
					x: 0,
					y: 0
				}, this.camYaw = Math.PI, this.camPitch = .08, this.camDist = 6.2, F.motorOff(), i.enter(e);
				let t = i.currentDef(), a = g(`#result`);
				a && (a.style.display = `none`);
				let o = g(`#labels`);
				o && (o.textContent = ``), g(`#menu`)?.classList.remove(`on`), g(`#game`)?.classList.add(`on`), it = ``, vn(), this.syncControls(), t && this.banner(`${t.icon} ${t.name} · F або кнопка біля дверей — відкрити/закрити`, 3e3), F.click(), s.onPush();
			},
			exitInterior() {
				let e = i.id, t = e ? n.landmarks.find((t) => t.type === e) : null;
				t && r.teleport(t.doorX, t.doorZ), _resetCamSmooth(), this.mode = `character`, this.camYaw = r.yaw, this.camPitch = .25, this.camDist = 18, B = !1, ae = ``, this.syncControls(), this.banner(`Зовнішній вигляд 3D-світу`, 1800), F.click();
			},
			toggleInteriorCam() {
				let e = i.toggleCam();
				it = ``, vn(), R(e ? `Камера: від 1-ї особи` : `Камера: від 3-ї особи (інтер’єр)`), F.click();
			},
			toggleDoor() {
				if (this.mode !== `interior`) return !1;
				let e = i.toggleNearbyDoor();
				return e ? (ae = `${e.open ? `Закрити` : `Відкрити`}: ${e.label}`, R(e.open ? `Двері відчинено: ${e.label}` : `Двері зачинено: ${e.label}`), it = ``, vn(), !0) : !1;
			},
			selectDrone(e, t = !1, n = !0) {
				z.length || Tt();
				let r = t ? z.findIndex((t) => t.id === e) : d(e, 0, z.length - 1);
				if (r < 0) return;
				this.mode === `drone` && tn(), ee = r, this.activeDroneIdx = r;
				let i = this.drone;
				this.camYaw = i.camYaw, this.camPitch = i.camPitch, this.camDist = i.camDist, this.camMode = i.camMode, _triggerCamBlend(.32), ye = null, this.mode === `drone` ? (en(i.minSpd, i.maxSpd, i.want), this.spdLabel(), this.syncControls(), _n()) : this.enterWorld(`drone`), n && this.banner(`✈ ${i.name} · ${St(i.cat)} · ${Et(i)}`, 1900), F.click();
			},
			cycleDrone(e = 1) {
				z.length && this.selectDrone((ee + e + z.length) % z.length, !1, !0);
			},
			addCraft(e = `komar`, t = !1) {
				if (y[e] || (e = `komar`), z.length >= 16) {
					if (t) {
						let t = this.drone;
						return Ct(t, e), t.crashed = !1, t.crashT = 0, this.selectDrone(ee, !1, !0), t;
					}
					return R(`Максимум у флоті — 16 апаратів`), null;
				}
				let n = re++, r = y[e], i = p(0, 6.28), a = p(140, 290), o = d(r.alt * .72, 62, 185), s = wt(n, Math.cos(i) * a, o, 320 + Math.sin(i) * 140, Math.PI, Math.cos(i) * 120, 310, p(135, 225), e);
				return z.push(s), Y.drones = z, t ? this.selectDrone(z.length - 1, !1, !0) : (this.mode === `drone` && _n(), R(`Додано ${s.name} (${z.length}/16)`)), s;
			},
			addDrone() {
				return this.addCraft(`komar`, !1);
			},
			takeOverAmbient(e) {
				this.on && this.mode !== `intercept` || this.enterWorld(`drone`);
				let t = L.find((t) => t.id === e), n = t ? t.type : `komar`, r = 0, i = 105, o = 300, s = Math.PI;
				if (t) r = Math.cos(t.ang) * t.rad, o = Math.sin(t.ang) * t.rad, i = Math.max(48, t.alt), s = Math.atan2(-Math.sin(t.ang) * (t.speed >= 0 ? 1 : -1), Math.cos(t.ang) * (t.speed >= 0 ? 1 : -1));
				else {
					let t = a.list.find((t) => t.id === e);
					if (!t) return;
					n = t.type, i = d((y[n] || y.komar).alt * .72, 62, 185), r = p(-140, 140), o = 260 + p(-80, 120), s = -t.ang;
				}
				let c = z.length < 16 ? this.addCraft(n, !1) : Ct(z[ee], n);
				c.x = r, c.y = i, c.z = o, c.yaw = s, c.crashed = !1, c.crashT = 0, c.wp = null, c.autoFly = !1, this.selectDrone(z.indexOf(c), !1, !0);
			},
			setDroneWaypoint(e, t, n = !0) {
				let r = this.drone;
				r && (r.wp = [e, t], n && (r.autoFly = !0, r.crashed = !1, r.crashT = 0), this.wpPickMode = !1, _n(), this.syncControls(), this.banner(`📍 ${r.name}: курс на X ${Math.round(e)}, Z ${Math.round(t)}${n ? ` (автопілот)` : ``}`, 2400), F.chime(), I(25));
			},
			toggleWpPick() {
				this.wpPickMode = !this.wpPickMode, _n(), this.wpPickMode && R(`Торкніться будь-якої точки на мінікарті (справа зверху)`);
			},
			toggleDroneAuto() {
				let e = this.drone;
				e && (e.autoFly = !e.autoFly, _n(), R(e.autoFly ? `${e.name}: автопілот увімк.` : `${e.name}: ручне керування`), F.click());
			},
			cycleDroneCam() {
				this.camMode = (this.camMode + 1) % 3, _camCenterAnim = null, _triggerCamBlend(.38);
				this.camPitch = this.camMode === 1 ? d(this.camPitch, -.85, 1.05) : d(this.camPitch, -.35, 1.05);
				tn(), this.syncControls(), R([
					`Камера: 3-тя особа`,
					`Камера: 1-ша особа (FPV)`,
					`Камера: вільний огляд`
				][this.camMode]), F.click();
			},
			cycleInterceptCam() {
				this.camMode = (this.camMode + 1) % 3, _camCenterAnim = null, _triggerCamBlend(.38);
				this.camPitch = this.camMode === 1 ? d(this.camPitch, -.85, 1.05) : d(this.camPitch, -.35, 1.05);
				this.syncControls(), R([
					`Камера: 3-тя особа`,
					`Камера: 1-ша особа (FPV)`,
					`Камера: за ціллю`
				][this.camMode]), F.click();
			},
			cycleCharCam() {
				charCamMode = (charCamMode + 1) % 3, _camCenterAnim = null, _triggerCamBlend(.35), charCamMode === 1 ? (this.camPitch = d(this.camPitch, -.65, 1.05)) : charCamMode === 2 ? (this.camPitch = .42, this.camDist = 34) : (this.camPitch = .25, this.camDist = 18), this.syncControls(), this.banner([
					`🎥 Камера: від 3-го лиця`,
					`👁 Камера: від 1-го лиця`,
					`🔄 Камера: далекий огляд`
				][charCamMode], 1700), F.click();
			},
			toggleCharAuto() {
				if (this.mode !== `character`) return;
				charAutoOn = !charAutoOn, charLockName = ``, this.syncControls(), this.banner(charAutoOn ? `⌖ Автонаводження увімкнено` : `Автонаводження вимкнено`, 1600), F.click();
			},
			toggleCharScan() {
				if (this.mode !== `character`) return;
				charScanOn = !charScanOn, charScanT = 0, charScanOn && (h.push({
					x: r.x,
					z: r.z,
					r: 4,
					maxR: 185,
					t: 0,
					life: 1.15,
					tint: [
						.22,
						.82,
						1,
						.88
					]
				}), F.chime(), I(25)), this.syncControls(), this.banner(charScanOn ? `📡 Підсвітку цілей увімкнено (${L.length + z.length})` : `Підсвітку цілей вимкнено`, 1800);
			},
			selectRole(role) {
				charRole = role, A.outfit = role === `operator` ? `night` : role === `soldier` ? `soldier` : `civilian`, A.charProp = role === `soldier`, pistolOut = role === `soldier`, activeCar = null, charHp = 100, P(), this.enterWorld(`character`), this.banner(role === `soldier` ? `🪖 Воєнний (МВГ / ППО) · Зброя напоготові!` : role === `operator` ? `🎮 Оператор дронів · Обирайте авто або переходьте до флоту` : `🚶 Просто людина · У кишені пістолет (кнопка «🔫 Пістолет»)`, 3200);
			},
			togglePistol() {
				if (this.mode !== `character` || activeCar) return;
				pistolOut = !pistolOut, pistolOut || (charFireHeld = !1), A.charProp = pistolOut, window.__charWeapon = charWeapon, this.syncControls(), F.click(), this.banner(pistolOut ? (charWeapon === `bazooka` ? `🚀 Базука готова! Ракета сама летить на ціль` : `🔫 Автомат готовий! Вогонь по цілях і авто`) : `Зброю сховано`, 2000);
			},
			switchCharWeapon() {
				charWeapon = charWeapon === `rifle` ? `bazooka` : `rifle`, window.__charWeapon = charWeapon, pistolOut || (pistolOut = !0, A.charProp = !0), this.syncControls(), F.click(), this.banner(charWeapon === `bazooka` ? `🚀 Обрано Базуку (автонаведення на шахед/дрон)` : `🔫 Обрано Автомат`, 2000);
			},
			setPedal(k, v) {
				_carPedals[k] = v ? 1 : 0;
			},
			setCharFire(v) {
				charFireHeld = !!v, v && this.mode === `character` && pistolOut && !activeCar && pistolCd <= 0 && this.fireCharPistol();
			},
			setCharWeapon(w) {
				charWeapon = w === `bazooka` ? `bazooka` : `rifle`, window.__charWeapon = charWeapon, charFireHeld = !1, pistolOut = !0, A.charProp = !0, this.syncControls(), F.click(), this.banner(charWeapon === `bazooka` ? `🚀 Обрано Базуку (автонаведення)` : `🔫 Обрано Автомат (затискай вогонь)`, 2000);
			},
			fireCharPistol() {
				if (this.mode !== `character` || activeCar || !pistolOut || pistolCd > 0) return;
				let cp = charCamMode === 1 ? d(this.camPitch, -.85, 1.25) : d(this.camPitch, -.35, .95), ex = Math.sin(this.camYaw) * Math.cos(cp), ey = Math.sin(cp), ez = Math.cos(this.camYaw) * Math.cos(cp);
				let sx = r.x + ex * 1.7, sy = charCamMode === 1 ? r.y + 4.1 : 3.85, sz = r.z + ez * 1.7;
				if (charWeapon === `bazooka`) {
					let lId = bazookaLockT >= .7 ? bazookaLockId : null;
					pistolCd = 1.05;
					b.length < 48 && b.push({ x: sx, y: sy, z: sz, vx: ex * 195, vy: ey * 195, vz: ez * 195, life: 5.5, byPlayer: !0, charShot: !0, homing: !!lId || !0, lockId: lId, spd: 235 });
					an({ x: sx, y: sy, z: sz, s: 2.3, grow: 3.4, life: .32, a0: .95, c0: [1, .75, .25], c1: [.55, .25, .15] });
					r.yaw = this.camYaw, et = Math.max(et, .18), F.tone(140, 48, .28, `sawtooth`, .11), I([30, 18, 45]);
					lId && this.banner(`🚀 Ракета захопила ціль: ${bazookaLockName}!`, 1400);
					return;
				}
				pistolCd = .12;
				b.length < 48 && b.push({ x: sx + ex * .5, y: sy + ey * .5, z: sz + ez * .5, vx: ex * 320, vy: ey * 320, vz: ez * 320, life: 1.5, byPlayer: !0, charShot: !0 }), an({ x: sx + ex * .8, y: sy + ey * .8, z: sz + ez * .8, s: .75, grow: 1.0, life: .09, a0: .95, c0: [1, .22, .14], c1: [.82, .08, .06] }), r.yaw = this.camYaw, et = Math.max(et, .05), F.tone(360, 110, .06, `square`, .06), I(12);
			},
			spawnCar(model) {
				if (this.mode !== `character`) return;
				if (model === `sam` && !(A.samUnlocked || (j.turretDown || 0) >= 50)) { this.banner(`🔒 Машина ПВО відкриється за 50 шахедів, збитих З ТУРЕЛІ (${j.turretDown || 0}/50)`, 2800), F.tone(180, 120, .14, `square`, .07); return; } let sp = _carModels[model] || _carModels.sedan, dist = 12, cx = r.x + Math.sin(r.yaw) * dist, cz = r.z + Math.cos(r.yaw) * dist;
				let car = {
					id: model === `tcc` ? `tcc_` + Date.now() : `c_` + Date.now() + `_` + (Math.random() * 999 | 0),
					model: model || `sedan`,
					name: sp.name,
					x: cx,
					z: cz,
					yaw: r.yaw + Math.PI / 2,
					speed: 0,
					maxSpd: sp.maxSpd,
					hp: sp.hp,
					maxHp: sp.hp,
					dead: !1,
					hitFlash: 0,
					smokeT: 0,
					isTcc: !!sp.isTcc,
					tccAi: !1
				};
				spawnedCars.length > 10 && spawnedCars.shift(), spawnedCars.push(car), nearCar = car, this.syncControls(), F.chime(), I(25), this.banner(`🚘 Заспавнено: ${sp.name}! Підійдіть і натисніть «🚗 Сісти»`, 2600);
			},
			toggleCarUse() {
				if (this.mode !== `character`) return;
				if (activeCar) r.x = activeCar.x + Math.cos(activeCar.yaw) * 3.6, r.z = activeCar.z - Math.sin(activeCar.yaw) * 3.6, r.yaw = activeCar.yaw, activeCar.speed *= .25, activeCar = null, this.camDist = 16, this.syncControls(), F.click(), this.banner(`Ви вийшли з авто`, 1400);
				else if (nearCar && !nearCar.dead) activeCar = nearCar, activeCar.tccAi = !1, pistolOut = !1, this.camYaw = activeCar.yaw, this.camPitch = .24, this.camDist = 23, this.syncControls(), F.tone(180, 260, .18, `sawtooth`, .06), I(30), this.banner(`🚗 Керуєте: ${activeCar.name}!`, 1900);
			},
			explodeActiveCar() {
				let cObj = activeCar || nearCar;
				if (!cObj || cObj.dead) return;
				if (cObj.isTcc || cObj.model === `tcc`) {
					F.tone(420, 620, .14, `sine`, .07), this.banner(`😄 Жартівливий Бус ТЦК неможливо підірвати!`, 2200);
					return;
				}
				cObj.hp = 0, cObj.dead = !0, cObj.speed = 0, cObj.smokeT = 0, _inVehBoom = !0, on(cObj.x, 3.2, cObj.z, 1.35, !0), _inVehBoom = !1, sn(cObj.x, cObj.z, 8), h.push({
					x: cObj.x,
					z: cObj.z,
					r: 2.5,
					maxR: 24,
					t: 0,
					life: .65,
					tint: [
						1,
						.62,
						.2,
						.85
					]
				}), _.push({
					x: cObj.x,
					z: cObj.z,
					t: 16
				}), activeCar === cObj && (r.x = cObj.x + 4.2, r.z = cObj.z, activeCar = null, this.camDist = 18), nearCar === cObj && (nearCar = null), this.syncControls(), this.banner(`💥 ${cObj.name} вибухнуло!`, 2400);
			},
			resetDrone(e = !0) {
				let t = this.drone, n = ee % 5 * 18 - 36, rs = g(`#result`);
				rs && (rs.style.display = `none`), evHp = 100, evTime = 0, evFlCd = 0, evFlT = 0, evDmg = 0, evFalling = !1, evFallVy = 0, evFallSpin = 0, evOver = !1, evFlares.length = 0;
				Object.assign(t, {
					x: 20 + n,
					y: Math.max(76, Math.min(165, t.T.alt * .72)) + ee % 3 * 8,
					z: 420,
					yaw: Math.PI,
					pitch: 0,
					roll: 0,
					stallVy: 0,
					speed: 0,
					want: 0,
					crashed: !1,
					crashT: 0,
					warnT: 0,
					bounceT: 0,
					wp: null,
					status: `manual`,
					autoFly: !1
				}), evOn ? _spawnEvHunters() : evHunters.length = 0, this.camYaw = 0, this.camPitch = .14, this.camDist = Math.round(d(30 + (t.T.size - 1) * 18, 26, 62)), tn(), ye = null, this.mode === `drone` && (F.motorOn(), en(0, t.maxSpd, 0), this.spdLabel(), this.syncControls(), _n()), e && R(`${t.name} перезапущено`);
			},
			toggleEvasion() {
				if (this.mode !== `drone`) return;
				evOn = !evOn, evHp = 100, evTime = 0, evFlCd = 0, evFlT = 0, evDmg = 0, evFalling = !1, evFallVy = 0, evFallSpin = 0, evOver = !1, evFlares.length = 0;
				let rs = g(`#result`);
				rs && (rs.style.display = `none`), this.drone.crashed && this.resetDrone(!1), evOn ? (_spawnEvHunters(), this.banner(`⚔ ППО Полювання! Ухиляйтесь, летіть нижче 42 м (стелс) або кидайте пастки`, 3200), F.tone(360, 520, .18, `triangle`, .07)) : (evHunters.length = 0, this.banner(`ППО Полювання вимкнено`, 1600), F.click()), this.syncControls();
			},
			dropFlares() {
				if (!evOn || this.mode !== `drone` || evFlCd > 0 || evFalling || evOver || this.drone.crashed) return;
				let t = this.drone;
				evFlCd = 6, evFlT = 4.5;
				for (let i = 0; i < 4; i++) {
					let side = (i % 2 ? 1 : -1) * (4 + i * 1.5), bx = t.x - Math.sin(t.yaw) * 4 + Math.cos(t.yaw) * side, bz = t.z - Math.cos(t.yaw) * 4 - Math.sin(t.yaw) * side;
					evFlares.push({
						x: bx,
						y: t.y - .5,
						z: bz,
						vx: Math.cos(t.yaw) * side * 3.2 + p(-4, 4),
						vy: p(-4, -1),
						vz: -Math.sin(t.yaw) * side * 3.2 + p(-4, 4),
						life: 4.6
					});
				}
				F.chime(), I(25), this.banner(`✦ Теплові пастки випущено! ППО відволіклося`, 1700), this.syncControls();
			},
			diveDrone() {
				if (this.mode !== `drone` || this.drone.crashed) return;
				let e = this.drone;
				e.autoFly = !1, e.pitch = -.82, e.want = e.maxSpd, en(e.minSpd, e.maxSpd, e.want), this.spdLabel(), _n(), this.banner(`⬇ Піке! Спрямуйте до землі або споруди на Арені`, 1800), F.tone(420, 160, .35, `sawtooth`, .05), I(30);
			},
			returnToOverview() {
				if (!this.on || this.mode === `intercept`) return;
				this.mode === `drone` && tn();
				let e = 0, t = 180;
				if (this.mode === `drone` && this.drone) e = this.drone.x, t = this.drone.z;
				else if (this.mode === `character`) e = r.x, t = r.z;
				else if (this.mode === `free`) e = this.freePos.x, t = this.freePos.z;
				else if (this.mode === `interior`) {
					let r = i.id ? n.landmarks.find((e) => e.type === i.id) : null;
					r && (e = r.x, t = r.z);
				}
				this.obsCenter = [
					e,
					18,
					t
				], this.obsRadius = 250, this.obsHeight = 130, this.mode = `observer`, this.camYaw = 0, this.camPitch = -.18, this.camDist = 215, this.wpPickMode = !1, F.motorOff(), this.syncControls(), this.banner(`🌐 Загальна камера · Огляд усього 3D-світу`, 2200), F.click();
			},
			teleport(e) {
				let t = n.landmarks.find((t) => t.id === e);
				if (t) {
					if (this.mode === `interior`) {
						if (i.has(t.type)) {
							this.enterInterior(t.type);
							return;
						}
						this.mode = `character`, r.teleport(t.doorX, t.doorZ), this.syncControls();
					} else this.mode === `character` ? r.teleport(t.doorX, t.doorZ) : this.mode === `free` ? (this.freePos.x = t.x, this.freePos.z = t.z + 175, this.freePos.y = t.type === `city` ? 110 : 75, this.freePos.yaw = Math.PI, this.freePos.pitch = -.32) : this.mode === `observer` ? (this.obsCenter = [
						t.x,
						t.type === `city` ? 28 : 10,
						t.z
					], this.obsRadius = t.type === `city` ? 250 : 185, this.obsHeight = t.type === `city` ? 125 : 85) : this.mode === `drone` ? (this.drone.x = t.x, this.drone.z = t.z + 185, this.drone.y = t.type === `city` ? 115 : 82, this.drone.yaw = Math.PI, this.drone.pitch = -.05, this.drone.crashed = !1, this.drone.crashT = 0, this.drone.wp = null, F.motorOn()) : this.mode === `turret` && (w.x = t.x + 12, w.z = t.z + 48, w.yaw = Math.PI, S[C].x = w.x, S[C].z = w.z, S[C].yaw = w.yaw, this.camYaw = Math.PI, this.camPitch = .25);
					this.banner(`${t.icon} ${t.name}`, 2e3), F.click();
				}
			},
			syncControls() {
				let e = this.mode === `intercept`, t = this.mode === `character`, n = this.mode === `drone`, r = this.mode === `interior`, i = this.mode === `free`, a = this.mode === `turret`, o = g(`#game`);
				o && (o.dataset.mode = this.mode, o.classList.toggle(`photo`, this.photoMode));
				let s = (e, t, n = ``) => {
					let r = g(e);
					r && (r.style.display = t ? n : `none`);
				};
				s(`#auto`, e), s(`#boom`, e), s(`#boost`, e), s(`#spd`, (e || n) && !this.photoMode, `flex`), s(`#camTouchZone`, (!this.photoMode || _photoFree) && (e || n || t || a || r || i || this.mode === `observer`), `flex`), s(`#nextT`, e), s(`#cam`, e || n || r), s(`#camCenterBtn`, (e || n || t || a || r || this.mode === `observer` || i) && !this.photoMode), s(`#camSensBtn`, (e || n || t || a || r || this.mode === `observer` || i) && !this.photoMode), s(`#charCamBtn`, t && !this.photoMode), s(`#charAutoBtn`, t && !this.photoMode), s(`#scanTargetsBtn`, t && !this.photoMode), s(`#pistolBtn`, t && !activeCar && !this.photoMode), s(`#weaponSwitchBtn`, t && !activeCar && !this.photoMode), s(`#quickIcptBtn`, (a || t) && !this.photoMode), s(`#charShootBtn`, t && pistolOut && !activeCar && !this.photoMode), s(`#charReticle`, t && (pistolOut || charCamMode === 1) && !activeCar && !this.photoMode, `block`), s(`#fpvReticle`, ((n && this.camMode === 1) || (e && this.camMode === 1)) && !this.photoMode, `flex`), s(`#aiTurretBtn`, (n || a || t) && !this.photoMode), s(`#carSpawnBtn`, t && !activeCar && !this.photoMode), s(`#carUseBtn`, t && (!!activeCar || !!nearCar) && !this.photoMode), s(`#carBoomBtn`, t && !!activeCar && !(activeCar.isTcc || activeCar.model === `tcc`) && !this.photoMode), s(`#npcTalkBtn`, t && !!_nearTalk && !this.photoMode), s(`#carSteer`, t && !!activeCar && !this.photoMode, `flex`), s(`#carPedals`, t && !!activeCar && !this.photoMode, `flex`), s(`#stick`, (e || (t && !activeCar) || n || i || r || a) && !this.photoMode), s(`#elevBox`, i && !this.photoMode, `flex`), s(`#fireBtn`, a && !this.photoMode, `flex`), s(`#turretReticle`, a && !this.photoMode, `flex`), s(`#nextTurret`, a && !this.photoMode), s(`#spawnThreatBtn`, (a || t) && !this.photoMode), s(`#searchlightBtn`, a && !this.photoMode), s(`#thermalBtn`, (a || t) && !this.photoMode), s(`#demoBlast`, !e && !n && !r && !a && !t && !this.photoMode), s(`#evasionBtn`, n && !this.photoMode), s(`#flareBtn`, n && evOn && !this.photoMode), s(`#droneDive`, n && !this.photoMode), s(`#droneReset`, n && !this.photoMode), s(`#restoreBtn`, !e && !r && !a && !this.photoMode), s(`#droneBar`, !1), s(`#intBar`, r && !this.photoMode, `flex`), s(`#overviewCam`, (n || t || i || r || a) && !this.photoMode), s(`#mini`, !r && !this.photoMode), s(`#enterDoor`, (t && !activeCar && !!ie || r && B) && !this.photoMode), s(`#doorBtn`, r && !!ae && !this.photoMode);
				this.photoMode && s(`#camSensPop`, !1);
				o?.classList.toggle(`thermal`, (a || t) && thermalOn);
				let _camBtn = g(`#cam`);
				_camBtn && (r ? (_camBtn.textContent = i.camMode ? `👁 1-е` : `🎥 3-тє`, _camBtn.classList.toggle(`fpv`, !!i.camMode)) : (e || n) ? (_camBtn.textContent = [
					`🎥 3-тє`,
					`👁 1-е`,
					n ? `🔄 Огляд` : `🎯 Ціль`
				][this.camMode] || `🎥 3-тє`, _camBtn.classList.toggle(`fpv`, this.camMode === 1)) : _camBtn.classList.remove(`fpv`));
				let _cc = g(`#charCamBtn`);
				_cc && (_cc.textContent = [
					`🎥 3-тє`,
					`👁 1-е`,
					`🔄 Орб`
				][charCamMode], _cc.classList.toggle(`fpv`, charCamMode === 1));
				let _cu = g(`#carUseBtn`);
				_cu && (_cu.textContent = activeCar ? `🚶 Вийти` : `🚗 Сісти`);
				g(`#pistolBtn`)?.classList.toggle(`on`, pistolOut); let _pb = g(`#pistolBtn`); _pb && (_pb.textContent = charWeapon === `bazooka` ? `🚀 Базука` : `🔫 Автомат`); let _wb = g(`#weaponSwitchBtn`); _wb && (_wb.textContent = charWeapon === `bazooka` ? `⇄ Автомат` : `⇄ Базука`); let _csb = g(`#charShootBtn`); _csb && (_csb.textContent = charWeapon === `bazooka` ? `🚀 Пуск` : `● Вогонь`);
				g(`#charAutoBtn`)?.classList.toggle(`on`, charAutoOn);
				g(`#scanTargetsBtn`)?.classList.toggle(`on`, charScanOn);
				g(`#evasionBtn`)?.classList.toggle(`on`, evOn);
				g(`#flareBtn`)?.classList.toggle(`cd`, evFlCd > 0);
				g(`#searchlightBtn`)?.classList.toggle(`on`, searchOn);
				g(`#thermalBtn`)?.classList.toggle(`on`, thermalOn);
				let _ait = g(`#aiTurretBtn`), _aitOn = A.aiTurrets !== !1;
				_ait && (_ait.classList.toggle(`on`, _aitOn), _ait.textContent = _aitOn ? `⚔ МВГ: ВКЛ` : `🛡 МВГ: ВИКЛ`);
				let c = g(`#modeSwitch`);
				c && (c.textContent = e ? `🎯` : a ? `🚙` : t ? `🚶` : n ? `✈` : r ? `🏢` : i ? `🦅` : `👁`), n && (_n(), this.spdLabel()), e && this.spdLabel(), r && vn();
			},
			cycleMode() {
				if (this.mode === `intercept`) return;
				if (this.mode === `interior`) {
					this.exitInterior();
					return;
				}
				let e = [
					`character`,
					`turret`,
					`drone`,
					`free`,
					`observer`
				];
				this.enterWorld(e[(e.indexOf(this.mode) + 1) % e.length]);
			},
			togglePhoto(e) {
				let on = e === void 0 ? !this.photoMode : e;
				this.photoMode = on;
				if (on) {
					_photoPreset = 0, _photoFree = !1, _prevModeBeforePhoto = this.mode;
					let bn = g(`#banner`);
					bn && (bn.textContent = ``);
					document.querySelectorAll(`[data-ppreset]`).forEach((b) => b.classList.toggle(`sel`, +b.dataset.ppreset === 0));
					g(`#photoFreeBtn`)?.classList.remove(`sel`);
				} else {
					_photoPreset = 0, _photoFree = !1;
					if (_prevModeBeforePhoto && this.mode === `free` && _prevModeBeforePhoto !== `free`) {
						this.mode = _prevModeBeforePhoto;
					}
					_prevModeBeforePhoto = null;
				}
				this.syncControls();
			},
			setPhotoPreset(idx) {
				_photoPreset = idx | 0, _photoFree = !1, _triggerCamBlend(.45);
				document.querySelectorAll(`[data-ppreset]`).forEach((b) => b.classList.toggle(`sel`, +b.dataset.ppreset === _photoPreset));
				g(`#photoFreeBtn`)?.classList.remove(`sel`);
				this.syncControls();
			},
			togglePhotoFree() {
				_photoFree = !_photoFree;
				if (_photoFree) {
					_photoPreset = 0;
					document.querySelectorAll(`[data-ppreset]`).forEach((b) => b.classList.remove(`sel`));
					if (this.mode !== `free`) {
						let base = this.mode === `drone` ? this.drone : this.mode === `character` ? (activeCar || r) : { x: 0, y: 38, z: 48, yaw: 0 };
						this.freePos.x = base.x - Math.sin(base.yaw || 0) * 18;
						this.freePos.y = Math.max(10, (base.y || 0) + 12);
						this.freePos.z = base.z - Math.cos(base.yaw || 0) * 18;
						this.freePos.yaw = base.yaw || 0;
						this.freePos.pitch = -.12;
						this.mode = `free`;
					}
				} else if (_prevModeBeforePhoto && _prevModeBeforePhoto !== `free`) {
					this.mode = _prevModeBeforePhoto;
				}
				g(`#photoFreeBtn`)?.classList.toggle(`sel`, _photoFree);
				this.syncControls();
			},
			isPhotoFree() {
				return this.photoMode && _photoFree;
			},
			getTalkTarget() {
				return _nearTalk;
			},
			capturePhoto() {
				if (e.cv) {
					this.render();
					try {
						let t = e.cv.toDataURL(`image/png`);
						j.photos++, P(), F.tone(920, 1280, .08, `sine`, .08), I(35);
						let n = g(`#flash`);
						if (n && (n.style.transition = `none`, n.style.background = `#ffffff`, n.style.opacity = `0.8`, requestAnimationFrame(() => {
							n.style.transition = `opacity .35s`, n.style.opacity = `0`, setTimeout(() => {
								n.style.background = `#ffe9a8`;
							}, 380);
						})), window.AndroidBridge?.saveScreenshot) window.AndroidBridge.saveScreenshot(t);
						else {
							let e = document.createElement(`a`);
							e.href = t, e.download = `simulator-tryvoh-${Date.now()}.png`, e.click(), R(`Знімок збережено!`);
						}
					} catch {
						R(`Не вдалося зберегти скріншот`);
					}
				}
			},
			damageProp(e, t = 0, r = !1, hx, hy, hz, hRad) {
				if (!e || e.damaged) return 0;
				if (n.isCutoutProp && n.isCutoutProp(e)) {
					let ph = n.propHeight(e.kind), ix = hx != null ? hx : e.x, iy = hy != null ? Math.max(.4, Math.min(ph - .2, hy)) : ph * .52, iz = hz != null ? hz : e.z;
					let rad = hRad != null ? hRad : (r ? 5.6 : e.kind === 'apartment' ? 3.5 : 2.9);
					let carved = n.carvePropAt(e, ix, iy, iz, rad);
					if (!carved) return 0;
					let dc = A.maxFps ? 9 : A.quality === 0 ? 14 : 22;
					for (let di = 0; di < dc; di++) {
						let sp = xt(p(3.5, 16 + carved * 1.6));
						an({ x: ix + sp[0] * .2, y: Math.max(.8, iy + p(-1.2, 1.8)), z: iz + sp[2] * .2, vx: sp[0], vy: Math.abs(sp[1]) * .55 + 2.4, vz: sp[2], s: p(1.8, 4.1), grow: 3.1, drag: 1.9, life: p(1.3, 2.7), a0: .82, c0: [.8, .76, .7], c1: [.44, .41, .39] });
					}
					for (let si = 0; si < (A.maxFps ? 3 : 6); si++) {
						let sp = xt(p(2, 8));
						an({ x: ix + sp[0] * .15, y: Math.max(.9, iy), z: iz + sp[2] * .15, vx: sp[0] * .5, vy: p(2, 5.5), vz: sp[2] * .5, s: p(1.4, 2.6), grow: 2.6, drag: 1.5, life: p(1.8, 3.2), a0: .68, c0: [.16, .14, .13], c1: [.38, .36, .35] });
					}
					rn(ix, Math.max(1.8, iy), iz, A.maxFps ? 5 : 10, p(10, 22), .85 + Math.min(.55, carved * .08));
					h.push({ x: ix, z: iz, r: 2, maxR: Math.max(12, rad * 4.2), t: 0, life: .52, tint: [.9, .82, .68, .66] });
					for (let fi = 0; fi < (r ? 5 : 3); fi++) {
						let sp = xt(p(8, 22));
						nn(ix, Math.max(2, iy), iz, sp[0], Math.abs(sp[1]) + 4, sp[2], 2.8, r && fi < 2);
					}
					et = Math.max(et, r ? .38 : .2);
					F.tone(142, 46, .26, 'sawtooth', .08); I(38);
					return carved;
				}
				if (e.kind === `apartment` && e.tiers) {
					let t = -1;
					for (let n = e.tiers.length - 1; n >= 0; n--) if (!e.tiers[n].collapsed) {
						t = n;
						break;
					}
					return t < 0 ? 0 : cn(e, t, r ? 2 : 1, hx, hy, hz, hRad);
				}
				let i = e.maxHp || 1, a = e.hp == null ? i : e.hp, o = r ? 0 : Math.max(0, a - 1);
				e.hp = o, e.dmgT = .05, e.hitFlash = 1;
				let s = e.kind === `barrel`, c = e.kind === `tower` || e.kind === `wall` || e.kind === `monolith` || e.kind === `silo` || e.kind === `arch`, l = n.propHeight(e.kind);
				if (o > 0) {
					e.hitCd = .72;
					let t = i - o, n = A.maxFps ? 8 : A.quality === 0 ? 12 : 20;
					for (let r = 0; r < n; r++) {
						let n = xt(p(5, 19 + t * 4));
						an({
							x: e.x + n[0] * .25,
							y: p(2.5, Math.max(5, l * .9)),
							z: e.z + n[2] * .25,
							vx: n[0],
							vy: Math.abs(n[1]) + 4,
							vz: n[2],
							s: p(1.8, 3.8),
							grow: 2.8,
							drag: 1.8,
							life: p(1.1, 2.3),
							a0: .82,
							c0: [
								.78,
								.74,
								.67
							],
							c1: [
								.42,
								.4,
								.38
							]
						});
					}
					rn(e.x, Math.max(3, l * .55), e.z, A.maxFps ? 4 : 7, p(8, 20), .75 + t * .15);
					for (let n = 0; n < 4; n++) {
						let r = xt(p(10, 26));
						nn(e.x, c ? 9 : 4, e.z, r[0], Math.abs(r[1]) + 5, r[2], 2.8, t >= 2 && n === 0);
					}
					return h.push({
						x: e.x,
						z: e.z,
						r: 2.5,
						maxR: 16 + t * 6,
						t: 0,
						life: .48,
						tint: [
							.92,
							.84,
							.7,
							.68
						]
					}), t >= 2 && an({
						x: e.x,
						y: l * .75,
						z: e.z,
						vx: 1,
						vy: 5,
						s: 2.8,
						grow: 3.5,
						life: 1.6,
						a0: .68,
						c0: [
							1,
							.62,
							.16
						],
						c1: [
							.22,
							.22,
							.24
						]
					}), et = Math.max(et, .26 + t * .14), F.tone(132 - t * 22, 48, .28, `sawtooth`, .08), I(35), 1;
				}
				e.damaged = !0, e.collapseT = .02, e.pushX = 0, e.pushZ = 0;
				let u = s ? p(10, 14) : c ? p(9.5, 13) : p(8, 11.5);
				sn(e.x, e.z, u), on(e.x, c ? 7 : 5, e.z, s ? 1.48 : 1.24, !0), _.push({
					x: e.x,
					z: e.z,
					t: s ? 18 : 14
				}), rn(e.x, Math.max(3, l * .5), e.z, A.maxFps ? 8 : 16, p(14, 30), 1.05), h.push({
					x: e.x,
					z: e.z,
					r: 3.5,
					maxR: s ? 38 : 28,
					t: 0,
					life: .72,
					tint: [
						.96,
						.72,
						.42,
						.82
					]
				});
				let d = A.maxFps ? 5 : 10;
				for (let t = 0; t < d; t++) {
					let n = xt(p(16, 46));
					nn(e.x, 3, e.z, n[0], Math.abs(n[1]) + 6, n[2], 4.2, t < 3);
				}
				let f = 1;
				if (s && t < 3) for (let r of n.props) !r.damaged && r !== e && (r.kind === `barrel` || r.kind === `crates`) && Math.hypot(r.x - e.x, r.z - e.z) < 16 && (f += this.damageProp(r, t + 1, r.kind === `barrel`));
				return f;
			},
			spawnDemoFall() {
				let e = this.mode === `turret` ? w.x : this.mode === `character` ? r.x : this.mode === `free` ? this.freePos.x : this.obsCenter[0], t = this.mode === `turret` ? w.z : this.mode === `character` ? r.z : this.mode === `free` ? this.freePos.z : this.obsCenter[2], i = n.props.filter((e) => e.kind === `apartment` && !e.damaged).sort((n, r) => Math.hypot(n.x - e, n.z - t) - Math.hypot(r.x - e, r.z - t))[0];
				if (!i) {
					this.demoBlast();
					return;
				}
				let a = i.x + p(-26, 26), o = i.z + p(36, 52);
				v.push({
					x: a,
					y: 56,
					z: o,
					vx: (i.x - a) / 1.65,
					vy: -11.816666666666668,
					vz: (i.z - o) / 1.65,
					pitch: -.35,
					roll: 0,
					yaw: Math.atan2(i.x - a, i.z - o),
					spinP: p(2.2, 4),
					spinR: p(4.5, 8),
					smokeT: 0,
					age: 0,
					type: `shahed`
				}), on(a, 56, o, .72), this.banner(`🔺 Шахед підбито — падає на будівлю!`, 2400);
			},
			launchWorldThreat(e, _remote) {
				let tp = y[e] ? e : `shahed`, t = y[tp] || y.shahed, a = _remote ? (+_remote.ang || 0) : p(0, Math.PI * 2), o = _remote ? (+_remote.rad || 150) : p(105, 195), alt = _remote ? Math.max(20, +_remote.alt || 60) : Math.min(115, Math.max(42, t.alt * .52));
				let tid = _remote && _remote.targetId ? String(_remote.targetId) : (`live_` + Date.now() + `_` + (Math.random() * 999 | 0));
				let spd = _remote && typeof _remote.speed === `number` ? (_remote.speed / 180 * .22) : (t.speed / 180 * .22 * (Math.random() < .5 ? 1 : -1));
				if (L.some((x) => String(x.id) === tid)) return;
				L.push({
					id: tid,
					type: tp,
					T: t,
					engaged: !1,
					isLive: !0,
					isManual: !0,
					rad: o,
					ang: a,
					speed: spd,
					alt,
					wob: p(0, 6.28),
					lastTrail: 0
				}), !_remote && window.__mp?.roomId && window.AndroidBridge?.mpSendGameEvent && window.AndroidBridge.mpSendGameEvent(`spawn`, tp, tid, a, o, alt, Math.abs(t.speed || 180)), this.mode === `turret` ? this.banner(`⚡ ${t.name} у небі!`, 1800) : this.banner(`🚀 У 3D-небі: ${t.name} (вис. ${Math.round(alt)} м · ${Math.round(o)} м)`, 2200);
			},
			mpHitRemote(ev) {
				if (!ev || !ev.targetId) return;
				let idx = L.findIndex((x) => String(x.id) === String(ev.targetId));
				if (idx >= 0) {
					let tg = L[idx], tx = Math.cos(tg.ang) * tg.rad, tz = Math.sin(tg.ang) * tg.rad, ty = tg.alt;
					on(tx, ty, tz, .95 * (tg.T?.size || 1)), v.push({ x: tx, y: ty, z: tz, vx: 6, vy: 2, vz: 6, pitch: -.2, roll: 0, yaw: tg.ang, spinP: 3, spinR: 5, smokeT: 0, age: 0, type: tg.type }), L.splice(idx, 1);
					this.banner(`🤝 Союзник збив: ${tg.T?.name || ev.targetType}!`, 1600);
				}
			},
			getLocalPose() {
				if (this.mode === `turret`) return { x: w.x, y: 0, z: w.z, yaw: this.camYaw, mode: `turret`, carModel: `pickup` };
				if (this.mode === `drone` && this.drone) return { x: this.drone.x, y: this.drone.y, z: this.drone.z, yaw: this.drone.yaw, mode: `drone`, carModel: `` };
				if (this.mode === `intercept` && G) return { x: G.x, y: G.y, z: G.z, yaw: G.yaw, mode: `intercept`, carModel: `` };
				return { x: activeCar ? activeCar.x : r.x, y: 0, z: activeCar ? activeCar.z : r.z, yaw: activeCar ? activeCar.yaw : r.yaw, mode: `character`, carModel: activeCar ? (activeCar.model || `sedan`) : `` };
			},
			launchControlled(e) {
				let t = y[e] ? e : `shahed`, r = y[t];
				!this.on || this.mode === `intercept` ? this.enterWorld(`drone`) : this.mode !== `drone` && (this.mode = `drone`, this.syncControls()), z.length || Tt();
				let i = n.props.find((e) => e.kind === `apartment` && !e.damaged) || n.props[0], a = i ? i.x : 115, o = i ? i.z : -245, s = o + 115, c = Math.atan2(a - a, o - s), l = wt(re++, a, 20, s, c, a, o, 120, t);
				l.speed = 0, l.want = 0, l.stallVy = 0, l.autoFly = !1, l.status = `manual`, l.pitch = 0, z.length < 16 ? (z.push(l), ee = z.length - 1) : z[ee] = l, this.camYaw = 0, this.camPitch = .08, this.camDist = 24, this.camMode = 0, en(0, l.maxSpd, 0), this.spdLabel(), _n(), F.init(), F.motorOn(), this.banner(`🎮 Керуєте: ${r.name} · Потужність справа (0–100%)`, 2800);
			},
			cycleTurretSlot() {
				C = (C + 1) % S.length;
				let e = S[C];
				w.x = e.x, w.z = e.z, w.yaw = e.yaw, pv = 0, pDead = e.deadT || 0, this.mode === `turret` ? (this.camYaw = e.aimYaw, this.camPitch = e.aimPitch, this.banner((e.deadT || 0) > 0 ? `💥 ${e.name} підбито (відновлення: ${Math.ceil(e.deadT)} с)` : `🚙 ${e.name}`, 1800), F.click()) : this.enterWorld(`turret`);
			},
			toggleSearchlight() {
				searchOn = !searchOn, this.syncControls(), F.click(), this.banner(searchOn ? `🔦 Прожектор: увімкнено` : `🔦 Прожектор: вимкнено`, 1400);
			},
			toggleThermal() {
				thermalOn = !thermalOn, this.syncControls(), F.click(), this.banner(thermalOn ? `👁 Тепловізор: увімкнено` : `👁 Тепловізор: вимкнено`, 1400);
			},
			toggleAiTurrets() {
				A.aiTurrets = A.aiTurrets === !1 ? !0 : !1, A.aiTurrets === !1 && (evHunters.length = 0), P(), this.syncControls(), F.click(), this.banner(A.aiTurrets === !1 ? `🛡 Авто-ППО (МВГ) вимкнено — по вас не стріляють` : `⚔ Авто-ППО (МВГ) увімкнено`, 2000);
			},
			clearThreats() {
				L.length = 0, z.length = 0, v.length = 0, b.length = 0, evHunters.length = 0, evFlares.length = 0, Te = ``, Y.ambientSky = L, Y.drones = z;
			},
			setTurretFire(e) {
				T = e;
			},
			demoBlast() {
				let e = this.mode === `turret` ? w.x : this.mode === `character` ? r.x : this.mode === `free` ? this.freePos.x : this.obsCenter[0], t = this.mode === `turret` ? w.z : this.mode === `character` ? r.z : this.mode === `free` ? this.freePos.z : this.obsCenter[2];
				let i = n.props.filter((e) => !e.damaged), a = i.length ? i : n.props;
				if (!a.length) {
					let e = this.mode === `character` ? r : this.freePos;
					on(e.x + Math.sin(this.camYaw) * 45, 6, e.z + Math.cos(this.camYaw) * 45, 1);
					return;
				}
				let o = a.slice().sort((n, r) => Math.hypot(n.x - e, n.z - t) - Math.hypot(r.x - e, r.z - t))[0];
				let _dH = n.propHeight(o.kind), _dR = n.propRadius(o.kind) * .65;
				let _ang = Math.atan2(e - o.x, t - o.z), _hx = o.x + Math.sin(_ang) * _dR * .75, _hz = o.z + Math.cos(_ang) * _dR * .75, _hy = Math.max(2.2, _dH * (.32 + Math.random() * .42));
				let s = o.damaged ? 0 : this.damageProp(o, 0, !1, _hx, _hy, _hz, o.kind === 'apartment' ? 3.9 : 3.1);
				if (!s) on(o.x, 5, o.z, 1.1), this.banner(`Споруда повністю розібрана на уламки. Натисніть «Відновити»!`, 2400);
				else if (o.damaged) this.banner(`🧱 Усі секції споруди зруйновано! Натисніть «Відновити».`, 2400);
				else if (o.dg && o.dg.grid) {
					this.banner(`🧱 Локальний виріз: залишилось ${o.dg.grid.alive}/${o.dg.grid.total} секцій!`, 2200);
				} else if (s > 1) this.banner(`💥 Ланцюгова реакція! Зачеплено споруд: ${s}.`, 2600);
				else this.banner(`🧱 Локальне пошкодження (${(o.maxHp || 1) - o.hp}/${o.maxHp})!`, 2200);
			},
			restoreDecorations() {
				let e = n.restoreProps(), t = M.length;
				for (let s of S) s.deadT = 0, s.hp = s.maxHp || 10, s.hitFlash = 0, s.smokeT = 0;
				for (let sc of spawnedCars) sc.dead = !1, sc.hp = sc.maxHp || 8, sc.hitFlash = 0, sc.smokeT = 0;
				for (pDead = 0, pv = 0, M.length = 0, _.length = 0, h.length = 0, v.length = 0, windowHits.length = 0, b.length = 0; l.length;) dt.push(l.pop());
				for (; u.length;) ft.push(u.pop());
				let r = A.maxFps ? 3 : 6;
				for (let e of n.props) {
					for (let t = 0; t < r; t++) {
						let t = xt(p(3, 14));
						an({
							x: e.x,
							y: 4,
							z: e.z,
							vx: t[0],
							vy: Math.abs(t[1]) + 4,
							vz: t[2],
							s: 1.8,
							grow: 1.8,
							life: .9,
							c0: [
								.22,
								.95,
								.72
							],
							c1: [
								.55,
								.98,
								1
							]
						});
					}
					h.push({
						x: e.x,
						z: e.z,
						r: 1.5,
						maxR: 12,
						t: 0,
						life: .55,
						tint: [
							.2,
							.92,
							.72,
							.55
						]
					});
				}
				e > 0 || t > 0 ? (j.restored += e + t, P(), R(`Відновлено споруд: ${e}${t ? ` · засипано ям: ${t}` : ``}`)) : R(`Усі споруди та ґрунт уже відновлено!`), F.chime(), I(30);
			},
			pickPropAt(t, r) {
				if (this.mode === `interior` || this.mode === `intercept` || !n.props.length) return !1;
				let i = e.cv.getBoundingClientRect(), _sx = t - i.left, _sy = r - i.top, _app = g(`#app`), a = _app?.classList.contains(`css-rot-left`) ? i.height - _sy : _app?.classList.contains(`css-rot-right`) ? _sy : _sx, o = _app?.classList.contains(`css-rot-left`) ? _sx : _app?.classList.contains(`css-rot-right`) ? i.width - _sx : _sy;
				let cw = e.cv.clientWidth || i.width || 1, ch = e.cv.clientHeight || i.height || 1;
				let ndcX = (a / cw) * 2 - 1, ndcY = 1 - (o / ch) * 2, cam = e.cam;
				let rx = cam.eye[0], ry = cam.eye[1], rz = cam.eye[2];
				let px = ndcX * cam.t * cam.asp, py = ndcY * cam.t;
				let rdx = cam.f[0] + cam.r[0] * px + cam.u[0] * py, rdy = cam.f[1] + cam.r[1] * px + cam.u[1] * py, rdz = cam.f[2] + cam.r[2] * px + cam.u[2] * py;
				let rl = Math.hypot(rdx, rdy, rdz) || 1; rdx /= rl; rdy /= rl; rdz /= rl;
				let bestProp = null, bestT = 1e9, hitX = 0, hitY = 0, hitZ = 0;
				const _rayAABB = (bx, bz, hw, hl, y0, y1) => {
					let tmin = -1e9, tmax = 1e9;
					let mn = [bx - hw, y0, bz - hl], mx = [bx + hw, y1, bz + hl], ro = [rx, ry, rz], rd = [rdx, rdy, rdz];
					for (let k = 0; k < 3; k++) {
						if (Math.abs(rd[k]) < 1e-6) { if (ro[k] < mn[k] || ro[k] > mx[k]) return -1; }
						else {
							let inv = 1 / rd[k], t1 = (mn[k] - ro[k]) * inv, t2 = (mx[k] - ro[k]) * inv;
							if (t1 > t2) { let tmp = t1; t1 = t2; t2 = tmp; }
							if (t1 > tmin) tmin = t1; if (t2 < tmax) tmax = t2;
							if (tmin > tmax) return -1;
						}
					}
					return tmin > 0 ? tmin : (tmax > 0 ? tmax : -1);
				};
				for (let pi = 0; pi < n.props.length; pi++) {
					let pr = n.props[pi];
					if (pr.damaged || pr.hitCd > 0) continue;
					n.propBoxes(pr, gt);
					for (let bi = 0; bi < gt.length; bi++) {
						let bx = gt[bi], tt = _rayAABB(bx.x, bx.z, bx.hw + .35, bx.hl + .35, bx.y0, bx.y1);
						if (tt > 0 && tt < bestT) { bestT = tt; bestProp = pr; hitX = rx + rdx * tt; hitY = ry + rdy * tt; hitZ = rz + rdz * tt; }
					}
				}
				if (!bestProp) return !1;
				let l = this.damageProp(bestProp, 0, !1, hitX, hitY, hitZ);
				if (!l) return !1;
				return bestProp.damaged ? this.banner(`🧱 Усі секції споруди зруйновано! (залишився фундамент)`, 2200) : bestProp.dg && bestProp.dg.grid ? this.banner(`🧱 Виріз у точці влучання · залишилось ${bestProp.dg.grid.alive}/${bestProp.dg.grid.total}`, 1800) : l > 1 ? this.banner(`💥 Ланцюгова реакція! Зруйновано ${l} споруд`, 2400) : this.banner(`🧱 Влучання по споруді (${bestProp.maxHp - bestProp.hp}/${bestProp.maxHp})`, 1600), !0;
			},
			tapTarget(t, n) {
				if (this.mode !== `intercept`) return !1;
				let r = e.cv.getBoundingClientRect(), _sx = t - r.left, _sy = n - r.top, _app = g(`#app`), i = _app?.classList.contains(`css-rot-left`) ? r.height - _sy : _app?.classList.contains(`css-rot-right`) ? _sy : _sx, a = _app?.classList.contains(`css-rot-left`) ? _sx : _app?.classList.contains(`css-rot-right`) ? r.width - _sx : _sy, o = null, s = 60;
				for (let e of N) if (e.alive && e.sx != null && e.sy != null) {
					let t = Math.hypot(e.sx - i, e.sy - a);
					t < s && (s = t, o = e);
				}
				return o ? (ce = o, F.tone(900, 900, .06, `square`, .06), !0) : !1;
			},
			next() {
				let e = N.filter((e) => e.alive);
				e.length && (ce = e[(e.indexOf(ce) + 1) % e.length], F.tone(880, 880, .08, `square`, .06));
			},
			detonate() {
				if (!this.on || this.mode !== `intercept` || G.dead || _e) return;
				let e = N.filter((e) => e.alive && Math.hypot(e.x - G.x, e.y - G.y, e.z - G.z) < K.fuse * 3 * e.T.size);
				if (e.length) {
					e.forEach((e) => ln(e));
					let _rem = N.filter((x) => x.alive);
					if (_rem.length) {
						ce = un(G) || _rem[0], G.batt = Math.max(G.batt, K.battery * 20), et = Math.max(et, .35), F.chime(), I([30, 15, 45]), Y.banner(`🎯 Збито! Летимо на: ${ce.T.name} (ще ${_rem.length})`, 2200);
						return;
					}
				}
				G.dead = !0, ye = [G.x, G.y, G.z], F.motorOff(), e.length || on(G.x, G.y, G.z, .8), dn(e.length ? `` : `Підрив повз ціль`);
			},
			setBoost(e) {
				e !== V && this.on && this.mode === `intercept` && (V = e, e ? (U = G.want, G.want = K.max) : G.want = U ?? 0, g(`#boost`)?.classList.toggle(`on`, e), en(0, K.max, G.want), this.spdLabel());
			},
			cycleMiniZoom() {
				Ce = (Ce + 1) % 3, R(`Мінікарта: ` + [
					`Дальній (×0.7)`,
					`Середній (×1)`,
					`Близький (×1.7)`
				][Ce]), F.click();
			},
			handleMiniTap(e, t) {
				if (this.mode === `intercept`) {
					s.onOpenSheet(`info`);
					return;
				}
				if (this.mode === `interior`) return;
				let n = g(`#mini`);
				if (!n) return;
				let _cw = n.clientWidth || n.width, _ch = n.clientHeight || n.height, i = n.width, a = n.height;
				e *= i / _cw, t *= a / _ch;
				let o = this.mode === `character` ? r.x : this.mode === `drone` ? this.drone.x : this.mode === `free` ? this.freePos.x : this.obsCenter[0], c = this.mode === `character` ? r.z : this.mode === `drone` ? this.drone.z : this.mode === `free` ? this.freePos.z : this.obsCenter[2], l = [
					.095,
					.145,
					.24
				][Ce], u = o - (e - i / 2) / l, d = c - (t - a / 2) / l;
				if (this.mode === `drone` && this.wpPickMode) this.setDroneWaypoint(u, d, !0);
				else {
					if (this.mode === `drone`) {
						let n = -1, r = 20;
						if (z.forEach((s, u) => {
							let d = Math.hypot(i / 2 - (s.x - o) * l - e, a / 2 - (s.z - c) * l - t);
							d < r && (r = d, n = u);
						}), n >= 0) {
							this.selectDrone(n, !1, !0);
							return;
						}
						for (let n of L) {
							let r = Math.cos(n.ang) * n.rad, s = Math.sin(n.ang) * n.rad;
							if (Math.hypot(i / 2 - (r - o) * l - e, a / 2 - (s - c) * l - t) < 18) {
								this.takeOverAmbient(n.id);
								return;
							}
						}
					}
					this.cycleMiniZoom();
				}
			},
			update(t) {
				Ee += t, A.tod === `auto` && (te.min += t / 60 * 6), ct && lt && function(t) {
					let n = lt;
					if (!n) return;
					n.t += t, n.dts.push(t), n.dcs.push(e.getDrawCalls());
					let r = d(n.t / n.dur * 100, 0, 100);
					if (n.t < 1.6) n.stageIdx !== 0 && (n.stageIdx = 0, Y.enterWorld(`character`, `city`), Y.stick = {
						x: 0,
						y: -.9
					}), n.onProgress(r, `1/4 Рух персонажа містом`);
					else if (n.t < 3.2) n.stageIdx !== 1 && (n.stageIdx = 1, Y.enterWorld(`drone`, `city`), Y.stick = {
						x: .4,
						y: 0
					}), n.onProgress(r, `2/4 Політ дрона над районом`);
					else if (n.t < 4.8) n.stageIdx !== 2 && (n.stageIdx = 2, Y.enterWorld(`observer`, `arena`), Y.stick = {
						x: 0,
						y: 0
					}, Y.demoBlast()), n.onProgress(r, `3/4 Арена: 3D-уламки та руйнування`);
					else if (n.t < n.dur) n.stageIdx !== 3 && (n.stageIdx = 3, Y.enterInterior(`hospital`), Y.stick = {
						x: 0,
						y: -.6
					}), Y.camYaw += t * .8, n.onProgress(r, `4/4 Інтер’єр: освітлення і двері`);
					else {
						let e = n.dts.slice().sort((e, t) => e - t), t = n.dts.reduce((e, t) => e + t, 0) / Math.max(1, n.dts.length), r = e[Math.min(e.length - 1, Math.floor(e.length * .95))] || t, i = e[e.length - 1] || t, a = Math.round(1 / Math.max(.001, t)), o = Math.round(1 / Math.max(.001, i)), s = Math.round(n.dcs.reduce((e, t) => e + t, 0) / Math.max(1, n.dcs.length)), c = a >= 55 ? `Відмінно (стабільні 60 FPS)` : a >= 42 ? `Добре (рекомендуємо Auto-LOD)` : a >= 28 ? `Середньо (увімкніть Макс. FPS)` : `Низько (зменште якість)`, l = n.onDone, u = n.prevMode;
						ct = !1, Y.benchActive = !1, lt = null, Y.stick = {
							x: 0,
							y: 0
						}, Y.restoreDecorations(), Y.enterWorld(u === `interior` ? `character` : u), l({
							avgFps: a,
							minFps: o,
							p95Ms: Math.round(r * 1e3 * 10) / 10,
							avgDrawCalls: s,
							frames: n.dts.length,
							lodLevel: Y.autoLodLevel,
							verdict: c
						});
					}
				}(t);
				let o = this.mode === `character` ? r.x : this.mode === `drone` ? this.drone.x : this.mode === `free` ? this.freePos.x : this.mode === `observer` ? this.obsCenter[0] : G.x;
				if (this.mode === `interior`) {
					let _inSt = i.update(t, this.stick, this.camYaw), n = !!(_inSt && _inSt.nearExit);
					if (n !== B) {
						B = n;
						let e = g(`#enterDoor`);
						e && (e.textContent = `🚪 Вийти назовні`, e.style.display = n && !this.photoMode ? `` : `none`);
					}
					let r = _inSt?.nearDoor || null, a = r ? `${r.open ? `Закрити` : `Відкрити`}: ${r.label}` : ``;
					if (a !== ae) {
						ae = a;
						let e = g(`#doorBtn`);
						e && (e.textContent = r ? `🚪 ${a}` : ``, e.style.display = r && !this.photoMode ? `` : `none`);
					}
					ne.update(t, e.cam.eye, !1), hn(t, -1);
					return;
				}
				if (n.updateVehicles(t, o, z), Se > 0 && (Se = Math.max(0, Se - t * 2.6)), this.mode === `character`) {
					pistolCd > 0 && (pistolCd = Math.max(0, pistolCd - t)), charFireHeld && pistolOut && !activeCar && pistolCd <= 0 && this.fireCharPistol();
					if (activeCar) { charFireHeld = !1;
						let car = activeCar, thr = (_carPedals.g - _carPedals.b) || (-this.stick.y), str = (_carPedals.l - _carPedals.r) || (-this.stick.x);
						if (_carPedals.b && car.speed > 1.2) car.speed = Math.max(0, car.speed - 56 * t);
						else if (Math.abs(thr) > .06) car.speed = d(car.speed + thr * 42 * t, -18, car.maxSpd);
						else car.speed *= Math.exp(-t * 3.1), Math.abs(car.speed) < .35 && (car.speed = 0);
						if (Math.abs(car.speed) > .5) car.yaw += str * (car.speed >= 0 ? 1 : -1) * Math.min(1, Math.abs(car.speed) / 10) * 2.25 * t;
						let nx = car.x + Math.sin(car.yaw) * car.speed * t, nz = car.z + Math.cos(car.yaw) * car.speed * t, res = n.resolveWalk(car.x, car.z, nx, nz, 3.2, 0, 3.8);
						if (Math.hypot(res.x - nx, res.z - nz) > .25) car.speed *= -.2, Math.abs(car.speed) < 1 && (car.speed = 0);
						let _spdAbs = Math.abs(car.speed);
						for (let ci = 0; ci < spawnedCars.length; ci++) {
							let oc = spawnedCars[ci];
							if (oc === car) continue;
							let dx = res.x - oc.x, dz = res.z - oc.z, dist = Math.hypot(dx, dz);
							if (dist < 6.4) {
								let nx0 = dx / (dist || 1), nz0 = dz / (dist || 1), ov = 6.4 - dist;
								res.x += nx0 * ov * .55, res.z += nz0 * ov * .55;
								oc.x -= nx0 * ov * .45, oc.z -= nz0 * ov * .45;
								if (_spdAbs > 10) {
									let _cdmg = _spdAbs > 26 ? 3 : _spdAbs > 16 ? 2 : 1;
									!oc.dead && _damageSpawnedCar(oc, _cdmg, oc.x, 2, oc.z);
									_spdAbs > 20 && _damageSpawnedCar(car, 1, car.x, 2, car.z);
								}
								car.speed *= -.22;
							}
						}
						for (let si = 0; si < S.length; si++) {
							let pk = S[si], dx = res.x - pk.x, dz = res.z - pk.z, dist = Math.hypot(dx, dz);
							if (dist < 6.6) {
								let nx0 = dx / (dist || 1), nz0 = dz / (dist || 1), ov = 6.6 - dist;
								res.x += nx0 * ov * .65, res.z += nz0 * ov * .65;
								if ((pk.deadT || 0) <= 0 && _spdAbs > 10) {
									let _pdmg = _spdAbs > 26 ? 3 : _spdAbs > 16 ? 2 : 1;
									_damagePickup(si, _pdmg, pk.x, 2.2, pk.z);
									_spdAbs > 20 && _damageSpawnedCar(car, 1, car.x, 2, car.z);
								}
								car.speed *= -.22;
							}
						}
						car.x = res.x, car.z = res.z, r.x = car.x, r.z = car.z, r.yaw = car.yaw, this.camYaw += m(car.yaw, this.camYaw) * Math.min(1, t * 4.5);
					} else {
						r.update(t, this.stick, this.camYaw);
						let bestC = null, bdC = 7.8;
						for (let ci = 0; ci < spawnedCars.length; ci++) {
							let sc = spawnedCars[ci];
							if (sc.dead) continue;
							let dd = Math.hypot(sc.x - r.x, sc.z - r.z);
							dd < bdC && (bdC = dd, bestC = sc);
						}
						if (bestC !== nearCar) nearCar = bestC, this.syncControls();
					}
					let _hasSam = spawnedCars.some((c) => c.model === `sam` && !c.dead); if (_hasSam && L.length > 0) { samCd -= t; if (samCd <= 0) { let _sm = spawnedCars.find((c) => c.model === `sam` && !c.dead), _bi = 0, _bd = 1e12; for (let _k = 0; _k < L.length; _k++) { let _tg = L[_k], _tx = Math.cos(_tg.ang) * _tg.rad, _tz = Math.sin(_tg.ang) * _tg.rad, _dd = (_tx - _sm.x) ** 2 + (_tz - _sm.z) ** 2; _dd < _bd && (_bd = _dd, _bi = _k); } let _tg = L[_bi]; if (_tg) { let _tx = Math.cos(_tg.ang) * _tg.rad, _ty = _tg.alt + Math.sin(_tg.wob) * 6, _tz = Math.sin(_tg.ang) * _tg.rad, _dx = _tx - _sm.x, _dy = _ty - 4.2, _dz = _tz - _sm.z, _dl = Math.hypot(_dx, _dy, _dz) || 1; b.push({ x: _sm.x, y: 4.5, z: _sm.z, vx: _dx / _dl * 210, vy: _dy / _dl * 210, vz: _dz / _dl * 210, life: 5.5, byPlayer: !0, charShot: !0, homing: !0, spd: 230, srcCar: _sm.id }); an({ x: _sm.x, y: 4.6, z: _sm.z, s: 2.6, grow: 3.4, life: .35, a0: .95, c0: [1, .7, .2], c1: [.45, .3, .2] }); F.tone(150, 52, .32, `sawtooth`, .1); this.banner(`🚀 Авто-ЗРК: запуск ракети на ${_tg.T.name}!`, 1900); } samCd = 10; } } else if (_hasSam) samCd = Math.max(0, samCd - t * .5); for (let ci = 0; ci < spawnedCars.length; ci++) {
						let sc = spawnedCars[ci];
						sc.hitFlash > 0 && (sc.hitFlash = Math.max(0, sc.hitFlash - t * 3.8));
						if (sc.dead || sc.hp <= sc.maxHp * .65) sc.smokeT -= t, sc.smokeT <= 0 && (sc.smokeT = sc.dead ? .16 : .32, an({
							x: sc.x + p(-.8, .8),
							y: 1.8,
							z: sc.z + p(-.8, .8),
							vy: p(3, 6),
							s: sc.dead ? 2.2 : 1.25,
							grow: 2.8,
							life: 1.3,
							a0: sc.dead ? .76 : .52,
							c0: [
								.14,
								.13,
								.12
							],
							c1: [
								.4,
								.38,
								.36
							]
						}));
					}
					_tccHonkCd = Math.max(0, _tccHonkCd - t);
					for (let ci = 0; ci < spawnedCars.length; ci++) {
						let sc = spawnedCars[ci];
						if (!sc.dead && (sc.isTcc || sc.model === `tcc`) && sc !== activeCar && sc.tccAi) {
							let tx = activeCar ? activeCar.x - Math.sin(activeCar.yaw) * 28 : sc.x + Math.cos(sc.patrolA || 0) * 24;
							let tz = activeCar ? activeCar.z - Math.cos(activeCar.yaw) * 28 : sc.z + Math.sin(sc.patrolA || 0) * 24;
							if (!activeCar) {
								sc.patrolA = (sc.patrolA || 0) + t * .28;
								tx = r.x + Math.cos(sc.patrolA) * 44;
								tz = r.z + Math.sin(sc.patrolA) * 44;
							}
							let dx = tx - sc.x, dz = tz - sc.z, dist = Math.hypot(dx, dz) || 1;
							if (dist > 8) {
								let tyaw = Math.atan2(dx, dz);
								sc.yaw += m(tyaw, sc.yaw) * Math.min(1, t * 2.4);
								let spd = d(activeCar ? Math.max(12, Math.abs(activeCar.speed) * .88) : 9.5, 4, 24);
								let nx = sc.x + Math.sin(sc.yaw) * spd * t, nz = sc.z + Math.cos(sc.yaw) * spd * t;
								let mv = n.resolveWalk(sc.x, sc.z, nx, nz, 3.2, 0, 5);
								sc.x = mv.x, sc.z = mv.z, sc.speed = spd;
							} else sc.speed = 0;
							let dPlayer = Math.hypot(r.x - sc.x, r.z - sc.z);
							if (dPlayer < 32 && _tccHonkCd <= 0 && !this.photoMode) {
								_tccHonkCd = 16;
								F.tone(360, 390, .12, `sine`, .03);
								setTimeout(() => F.tone(420, 440, .12, `sine`, .03), 150);
							}
						}
					}
					let bestTalk = null, bestTalkD = 26;
					for (let ci = 0; ci < spawnedCars.length; ci++) {
						let sc = spawnedCars[ci];
						if ((sc.isTcc || sc.model === `tcc`) && sc !== activeCar) {
							let dd = Math.hypot(sc.x - r.x, sc.z - r.z);
							if (dd < bestTalkD) bestTalkD = dd, bestTalk = { type: `tcc`, name: `Бус ТЦК (жартівливий)`, obj: sc };
						}
					}
					for (let ni = npcs.length - 1; ni >= 0; ni--) {
						let np = npcs[ni];
						if (np.dead) {
							np.deadT += t;
							np.deadT > 25 && npcs.splice(ni, 1);
							continue;
						}
						let dx = r.x - np.x, dz = r.z - np.z, dist = Math.hypot(dx, dz) || 1;
						if (np.friendly) {
							if (dist < 16) {
								np.moving = !1, np.walkT += t * 1.6;
								np.yaw += m(Math.atan2(dx, dz), np.yaw) * Math.min(1, t * 5);
							} else if (np.isTccNpc) {
								let bus = spawnedCars.find((c) => c.isTcc || c.model === `tcc`);
								if (bus) {
									let gx = bus.x + Math.cos(bus.yaw) * 4.6, gz = bus.z - Math.sin(bus.yaw) * 4.6;
									let bx = gx - np.x, bz = gz - np.z, bd = Math.hypot(bx, bz) || 1;
									if (bd > 2.5) {
										let mv = n.resolveWalk(np.x, np.z, np.x + bx / bd * 6.5 * t, np.z + bz / bd * 6.5 * t, .8, 0, 3);
										np.x = mv.x, np.z = mv.z, np.yaw += m(Math.atan2(bx, bz), np.yaw) * Math.min(1, t * 6), np.moving = !0, np.walkT += t * 6.2;
									} else np.moving = !1, np.walkT += t * 1.6;
								}
							} else if (np.route && np.route.length) {
								let wp = np.route[np.wpIdx || 0], wx = wp[0] - np.x, wz = wp[1] - np.z, wd = Math.hypot(wx, wz);
								if (wd < 2.2) {
									np.wpIdx = ((np.wpIdx || 0) + 1) % np.route.length;
								} else {
									let mv = n.resolveWalk(np.x, np.z, np.x + wx / wd * 5.2 * t, np.z + wz / wd * 5.2 * t, .78, 0, 3);
									np.x = mv.x, np.z = mv.z, np.yaw += m(Math.atan2(wx, wz), np.yaw) * Math.min(1, t * 5.5), np.moving = !0, np.walkT += t * 5.6;
								}
							}
							if (dist < bestTalkD) bestTalkD = dist, bestTalk = { type: np.isTccNpc ? `tcc` : `npc`, name: np.name || `Перехожий`, obj: np };
							continue;
						}
						np.yaw = Math.atan2(dx, dz), np.cd -= t;
						if (dist < 95 && np.cd <= 0) {
							np.cd = p(1.5, 2.4);
							let nx = dx / dist, nz = dz / dist;
							b.length < 40 && b.push({
								x: np.x + nx * 1.2,
								y: 3.1,
								z: np.z + nz * 1.2,
								vx: nx * 210,
								vy: 0,
								vz: nz * 210,
								life: 1.2,
								byPlayer: !1,
								npcShot: !0
							});
						}
					}
					if ((bestTalk?.name || ``) !== (_nearTalk?.name || ``)) {
						_nearTalk = bestTalk;
						let tb = g(`#npcTalkBtn`);
						tb && (bestTalk ? (tb.textContent = bestTalk.type === `tcc` ? `💬 Бус ТЦК` : `💬 Поговорити`, tb.style.display = !this.photoMode ? `` : `none`) : tb.style.display = `none`);
					}
					if (charScanOn) charScanT += t, charScanT >= 4.2 && (charScanT = 0, h.push({
						x: r.x,
						z: r.z,
						r: 4,
						maxR: 185,
						t: 0,
						life: 1.15,
						tint: [
							.22,
							.82,
							1,
							.78
						]
					}));
					if (charAutoOn) {
						let best = null, bd = 1e9, bx = 0, by = 0, bz = 0, bn = ``;
						for (let li = 0; li < L.length; li++) {
							let lg = L[li], lx = Math.cos(lg.ang) * lg.rad, lz = Math.sin(lg.ang) * lg.rad, ly = lg.alt + Math.sin(lg.wob) * 6, ld = Math.hypot(lx - r.x, ly - 4, lz - r.z);
							ld < bd && (bd = ld, best = lg, bx = lx, by = ly, bz = lz, bn = lg.T.name);
						}
						if (!best) for (let zi = 0; zi < z.length; zi++) {
							let zd = z[zi];
							if (zd.crashed) continue;
							let ld = Math.hypot(zd.x - r.x, zd.y - 4, zd.z - r.z);
							ld < bd && (bd = ld, best = zd, bx = zd.x, by = zd.y, bz = zd.z, bn = zd.name);
						}
						if (best) {
							let dx = bx - r.x, dy = by - (charCamMode === 1 ? r.y + 4.1 : 3.85), dz = bz - r.z, ty = Math.atan2(dx, dz), tp = d(Math.atan2(dy, Math.hypot(dx, dz)), -.45, 1.15);
							this.camYaw += m(ty, this.camYaw) * Math.min(1, t * 10), this.camPitch = f(this.camPitch, tp, Math.min(1, t * 9.5)), r.yaw += m(ty, r.yaw) * Math.min(1, t * 8), charLockName = bn, charLockDist = Math.round(bd);
							charWeapon === `bazooka` && (bazookaLockId === best.id ? bazookaLockT = Math.min(1, bazookaLockT + t * 1.1) : (bazookaLockId = best.id, bazookaLockT = .25, bazookaLockName = bn));
						} else charLockName = ``, bazookaLockId = null, bazookaLockT = 0, bazookaLockName = ``;
					} else {
						charLockName = ``;
						if (pistolOut && charWeapon === `bazooka` && !activeCar && L.length) {
							let fx = Math.sin(this.camYaw) * Math.cos(this.camPitch), fy = Math.sin(this.camPitch), fz = Math.cos(this.camYaw) * Math.cos(this.camPitch), bBest = null, bDot = .84;
							for (let li = 0; li < L.length; li++) {
								let lg = L[li], lx = Math.cos(lg.ang) * lg.rad - r.x, ly = (lg.alt + Math.sin(lg.wob) * 6) - 3.85, lz = Math.sin(lg.ang) * lg.rad - r.z, ll = Math.hypot(lx, ly, lz) || 1, dot = (lx * fx + ly * fy + lz * fz) / ll;
								dot > bDot && (bDot = dot, bBest = lg);
							}
							bBest ? (bazookaLockId === bBest.id ? bazookaLockT = Math.min(1, bazookaLockT + t * 1.1) : (bazookaLockId = bBest.id, bazookaLockT = .15, bazookaLockName = bBest.T?.name || `Ціль`)) : (bazookaLockT = Math.max(0, bazookaLockT - t * 1.5), bazookaLockT <= 0 && (bazookaLockId = null, bazookaLockName = ``));
						} else bazookaLockT = 0, bazookaLockId = null, bazookaLockName = ``;
					}
					let e = i.nearbyEntrance(r.x, r.z);
					if ((e?.id || ``) !== (ie?.id || ``)) {
						ie = e;
						let t = g(`#enterDoor`);
						t && (e ? (t.textContent = `🚪 Увійти: ${e.icon} ${e.name}`, t.style.display = !activeCar && !this.photoMode ? `` : `none`) : t.style.display = `none`);
					}
					hn(t, -1);
				} else if (this.mode === `drone`) (function(e) {
					let t = Y.drone, pow = _blastPower(t), _hitLabel = pow >= 2.2 ? `💥 МАСИВНИЙ УДАР!` : pow >= 1.6 ? `💥 Потужний вибух!` : `💥 Влучання!`, _finishCrash = (bx, by, bz, msg) => {
						if (evFalling) evFalling = !1, evRespawnT = 2.1, t.crashed = !0, t.crashT = 999, ye = [
							bx,
							Math.max(4, by),
							bz
						], F.motorOff(), Y.banner(`💥 Удар! Повертаємось у небо…`, 1900);
						else t.crashed = !0, t.crashT = 2.5, ye = [
							bx,
							Math.max(6, by),
							bz
						], F.motorOff(), Y.banner(msg, 2600);
					};
					if (evRespawnT > 0) {
						evRespawnT -= e, evRespawnT <= 0 && (evRespawnT = 0, Y.resetDrone(!1), Y.banner(`✈ Повернення в бій!`, 1400));
						return;
					}
					if (evFlCd > 0) {
						let prev = evFlCd;
						evFlCd = Math.max(0, evFlCd - e), prev > 0 && evFlCd === 0 && g(`#flareBtn`)?.classList.remove(`cd`);
					}
					evFlT > 0 && (evFlT = Math.max(0, evFlT - e));
					for (let fi = evFlares.length - 1; fi >= 0; fi--) {
						let fl = evFlares[fi];
						fl.life -= e, fl.vy -= 4.8 * e, fl.vx *= Math.exp(-e * .8), fl.vz *= Math.exp(-e * .8), fl.x += fl.vx * e, fl.y = Math.max(1.5, fl.y + fl.vy * e), fl.z += fl.vz * e, Math.random() < e * 28 && an({
							x: fl.x + p(-.6, .6),
							y: fl.y + p(-.4, .4),
							z: fl.z + p(-.6, .6),
							s: 2.1,
							grow: 2.8,
							life: .45,
							a0: .95,
							c0: [
								1,
								.97,
								.78
							],
							c1: [
								1,
								.72,
								.28
							]
						}), fl.life <= 0 && evFlares.splice(fi, 1);
					}
					if (t.warnT > 0 && (t.warnT -= e), t.bounceT > 0 && (t.bounceT -= e), t.crashed) {
						t.crashT -= e, t.crashT <= 0 && Y.resetDrone(!1);
						return;
					}
					let r = t.type === `jet` || t.type === `arrow` || t.type === `comet` || t.type === `sprint`, i = -Y.stick.x, a = -Y.stick.y * (A.invert ? -1 : 1), o = A.sens / 100;
					let c, l, u, h2;
					if (evFalling) {
						evTime += e, evFallVy -= 15 * e, t.yaw += i * .85 * e, t.roll += evFallSpin * e, t.pitch = f(t.pitch, -1.05, Math.min(1, e * 1.4)), c = Math.max(26, t.speed / 3.6 * .88), t.speed = c * 3.6, l = t.x + Math.sin(t.yaw) * c * e * .85, u = t.z + Math.cos(t.yaw) * c * e * .85, h2 = t.y + evFallVy * e;
						Math.random() < e * (A.maxFps ? 18 : 32) && (an({
							x: t.x + p(-1, 1),
							y: t.y + p(-.5, .5),
							z: t.z + p(-1, 1),
							s: 2.8,
							grow: 5.2,
							life: 1.7,
							a0: .82,
							c0: [
								.12,
								.11,
								.11
							],
							c1: [
								.42,
								.4,
								.38
							]
						}), Math.random() < .62 && an({
							x: t.x + p(-1, 1),
							y: t.y,
							z: t.z + p(-1, 1),
							s: 1.9,
							grow: 1.6,
							life: .38,
							a0: .94,
							c0: [
								1,
								.76,
								.22
							],
							c1: [
								.96,
								.22,
								.05
							]
						}));
					} else {
						if (t.autoFly) {
							if (Math.hypot(i, a) >= .12) {
								t.autoFly = !1, t.wp = null, t.status = `manual`, _n();
							} else {
								let n, o, s = Math.max(82, t.y);
								t.wp ? (n = t.wp[0], o = t.wp[1], s = Math.max(76, t.T.alt * .65), Math.hypot(n - t.x, o - t.z) < 28 && (t.orbitCx = n, t.orbitCz = o, t.orbitRad = r ? 165 : 115, t.wp = null, _n(), Y.banner(`✓ ${t.name} прибув у вказану точку — патрулює`, 2200), F.chime())) : (t.orbitAng += e * (r ? .3 : .25) * t.orbitDir, n = t.orbitCx + Math.cos(t.orbitAng) * t.orbitRad, o = t.orbitCz + Math.sin(t.orbitAng) * t.orbitRad), i = d(m(Math.atan2(n - t.x, o - t.z), t.yaw) * 2.2, -1, 1), a = d((s - t.y) * .035, -.5, .5);
							}
						}
						let s = t.type === `bug` ? 1.95 : t.type === `cargo` ? .95 : t.cat === `fast` ? 1.35 : 1.5;
						t.yaw += i * s * o * e;
						Math.abs(a) > .08 && (t.pitch = d(f(t.pitch, a * .88, 1 - Math.exp(-e * 5)), -.95, .85));
						t.roll = f(t.roll, i * .62, 1 - Math.exp(-e * 6));
						t.speed += d(t.want - t.speed, -220 * e, 220 * e);
						t.want <= 1 && Math.abs(t.speed) < 2 && (t.speed = 0);
						t.stallVy = 0;
						c = t.speed / 3.6, l = t.x + Math.sin(t.yaw) * Math.cos(t.pitch) * c * e, u = t.z + Math.cos(t.yaw) * Math.cos(t.pitch) * c * e, h2 = t.y + Math.sin(t.pitch) * c * e;
					}
					if (evOn && !evFalling && !t.crashed) {
						evTime += e;
						let stealth = t.y < 42, flTarget = evFlT > 0 && evFlares.length ? evFlares[0] : null;
						A.aiTurrets !== !1 && evHunters.length < 2 && _spawnEvHunters();
						if (A.aiTurrets !== !1) for (let hi = 0; hi < evHunters.length; hi++) {
							let ht = evHunters[hi], tgX = flTarget ? flTarget.x : t.x, tgY = flTarget ? flTarget.y : t.y, tgZ = flTarget ? flTarget.z : t.z, dx = tgX - ht.x, dy = tgY - ht.y, dz = tgZ - ht.z, dist = Math.hypot(dx, dy, dz) || 1;
							if (dist > 720) {
								let ang = t.yaw + Math.PI + (hi ? -.7 : .7);
								ht.x = t.x + Math.sin(ang) * 260, ht.z = t.z + Math.cos(ang) * 260, ht.y = Math.max(58, t.y + 28);
							}
							let ty = Math.atan2(dx, dz), tp = d(Math.atan2(dy, Math.hypot(dx, dz)), -.6, .6), dyaw = m(ty, ht.yaw);
							ht.yaw += d(dyaw, -1.9 * e, 1.9 * e), ht.pitch = f(ht.pitch, tp, Math.min(1, e * 2.4)), ht.roll = f(ht.roll, d(dyaw, -1, 1) * .65, Math.min(1, e * 4)), ht.x += Math.sin(ht.yaw) * Math.cos(ht.pitch) * ht.spd * e, ht.z += Math.cos(ht.yaw) * Math.cos(ht.pitch) * ht.spd * e, ht.y = Math.max(26, ht.y + Math.sin(ht.pitch) * ht.spd * e), ht.cd -= e;
							Math.random() < e * 16 && an({
								x: ht.x - Math.sin(ht.yaw) * 4.5,
								y: ht.y,
								z: ht.z - Math.cos(ht.yaw) * 4.5,
								s: 1.2,
								grow: 2.2,
								life: .45,
								a0: .52,
								c0: [
									1,
									.72,
									.28
								],
								c1: [
									.85,
									.88,
									.92
								]
							});
							if (ht.cd <= 0 && dist < 155 && Math.abs(dyaw) < .36) {
								ht.cd = stealth ? 2.4 : 1.65;
								let nx = dx / dist, ny = dy / dist, nz = dz / dist;
								b.length < 36 && b.push({
									x: ht.x + nx * 3,
									y: ht.y + ny * 3,
									z: ht.z + nz * 3,
									vx: nx * 290,
									vy: ny * 290,
									vz: nz * 290,
									life: .85,
									byPlayer: !1,
									evShot: !0
								}), dist < 100 && !flTarget && (evHp -= stealth ? 8 : 14, et = Math.max(et, .42), F.tone(240, 85, .14, `sawtooth`, .08), I([
									40,
									20,
									50
								]), Y.banner(stealth ? `⚠ Перехоплювач зачепив (стелс зменшив шкоду!)` : `⚠ Вас обстрілює перехоплювач!`, 1100));
							}
						}
						if (A.aiTurrets !== !1) for (let si = 0; si < S.length; si++) {
							let pk = S[si];
							if ((pk.deadT || 0) > 0) continue;
							let tx = flTarget ? flTarget.x : t.x, ty = flTarget ? flTarget.y : t.y, tz = flTarget ? flTarget.z : t.z, dx = tx - pk.x, dy = ty - 4, dz = tz - pk.z;
							if ((Math.hypot(dx, dy, dz) || 1) < 410) {
								let cy = Math.atan2(dx, dz), cp = d(Math.atan2(dy, Math.hypot(dx, dz)), .08, 1.22);
								pk.aimYaw += m(cy, pk.aimYaw) * Math.min(1, e * 4.2), pk.aimPitch = f(pk.aimPitch, cp, Math.min(1, e * 4.2)), pk.cd -= e;
								if (pk.cd <= 0 && Math.abs(m(cy, pk.aimYaw)) < .32) {
									pk.cd = stealth ? p(.95, 1.4) : p(.48, .78);
									let spr = stealth ? .11 : .06, ex = Math.sin(pk.aimYaw) * Math.cos(pk.aimPitch) + p(-spr, spr), ey = Math.sin(pk.aimPitch) + p(-spr * .7, spr * .7), ez = Math.cos(pk.aimYaw) * Math.cos(pk.aimPitch) + p(-spr, spr), el = Math.hypot(ex, ey, ez) || 1;
									b.length < 36 && b.push({
										x: pk.x + ex / el * 2.8,
										y: 3.9 + ey / el * 2,
										z: pk.z + ez / el * 2.8,
										vx: ex / el * 275,
										vy: ey / el * 275,
										vz: ez / el * 275,
										life: 1.5,
										byPlayer: !1,
										evShot: !0,
										srcPickup: si
									});
								}
							}
						}
						if (evHp <= 0) evHp = 0, evFalling = !0, evFallVy = Math.sin(t.pitch) * c, evFallSpin = (Math.random() < .5 ? 1 : -1) * 2.8, on(t.x, t.y, t.z, .7), F.tone(180, 45, .45, `sawtooth`, .12), I([
							90,
							40,
							120
						]), Y.banner(`🔥 ПІДБИТО! Падіння — тримайте курс!`, 2800);
					}
					let g2 = Math.hypot(l - t.x, h2 - t.y, u - t.z), v = Math.max(1, Math.min(10, Math.ceil(g2 / 2.2))), y = 1.45 * Math.min(1.4, t.T.size), b2 = null, hx = l, x = h2, hz = u;
					for (let e = 1; e <= v && !b2; e++) {
						let r = e / v, i = t.x + (l - t.x) * r, a = t.y + (h2 - t.y) * r, o = t.z + (u - t.z) * r;
						for (let e = 0; e < n.props.length; e++) {
							let t = n.props[e];
							if (t.damaged || t.hitCd > 0) continue;
							let r = t.kind === `apartment` ? 26 : 20;
							if (!(Math.abs(i - t.x) > 15 || Math.abs(o - t.z) > 15 || a > r)) {
								n.propBoxes(t, gt);
								for (let e = 0; e < gt.length; e++) {
									let n = gt[e];
									if (a + y * .6 > n.y0 && a - y * .6 < n.y1 && Math.abs(i - n.x) < n.hw + y && Math.abs(o - n.z) < n.hl + y) {
										b2 = t, hx = i, x = a, hz = o;
										break;
									}
								}
								if (b2) break;
							}
						}
					}
					if (b2) {
						let _crad = pow >= 2.2 ? 6.8 : pow >= 1.6 ? 5.2 : 3.8;
						if (b2.kind === `apartment` && b2.tiers) {
							let e = d(Math.floor(x / 5.2), 0, b2.tiers.length - 1);
							on(hx, Math.max(2.5, x), hz, Math.min(2.2, pow * 1.12), !0);
							let r = Y.damageProp(b2, 0, pow >= 1.6, hx, Math.max(1.5, x), hz, _crad);
							pow >= 1.7 && (sn(hx, hz, 10 * pow), _checkVehBlast(hx, Math.max(4, x), hz, 16 * pow), _checkPickupBlast(hx, Math.max(4, x), hz, 12 * pow));
							let cnt = Math.max(1, r);
							j.down += cnt, evDmg += cnt, P(), _finishCrash(hx, Math.max(4, x), hz, `${_hitLabel} Поверх ${e + 1} — вирізано ${r} секц.!`);
							return;
						}
						let e = Y.damageProp(b2, 0, pow >= 1.6 || t.speed > 250, hx, Math.max(1.2, x), hz, _crad);
						pow >= 1.6 && (_checkVehBlast(hx, Math.max(4, x), hz, 14 * pow), _checkPickupBlast(hx, Math.max(4, x), hz, 10 * pow));
						j.down += e, evDmg += e, P(), _finishCrash(hx, Math.max(4, x), hz, b2.damaged ? `${_hitLabel} Споруду повністю зруйновано!` : b2.dg && b2.dg.grid ? `${_hitLabel} Локальний пролом (залишилось ${b2.dg.grid.alive}/${b2.dg.grid.total})!` : `${_hitLabel} Споруду пошкоджено!`);
						return;
					}
					for (let ci = 0; ci < spawnedCars.length; ci++) {
						let sc = spawnedCars[ci];
						if (sc.dead) continue;
						if (segPtDistSq(t.x, t.y, t.z, l, h2, u, sc.x, 2.4, sc.z) < 5.4 * 5.4) {
							let bx = sc.x, by = 2.8, bz = sc.z;
							_damageSpawnedCar(sc, Math.max(8, Math.round(12 * pow)), bx, by, bz, !0);
							on(bx, by, bz, Math.min(2.0, pow * 1.05), !0), sn(bx, bz, 8 * pow);
							j.down++, evDmg++, P(), _finishCrash(bx, 4, bz, `${_hitLabel} Влучання в ${sc.name}!`);
							return;
						}
					}
					for (let si = 0; si < S.length; si++) {
						let pk = S[si];
						if ((pk.deadT || 0) > 0) continue;
						let _act = Y.mode === `turret` && si === C, px0 = _act ? w.x : pk.x, pz0 = _act ? w.z : pk.z;
						if (segPtDistSq(t.x, t.y, t.z, l, h2, u, px0, 2.8, pz0) < 5.2 * 5.2) {
							_damagePickup(si, Math.max(7, Math.round(11 * pow)), px0, 3.0, pz0, !0);
							on(px0, 3.0, pz0, Math.min(2.0, pow * 1.05), !0), sn(px0, pz0, 8 * pow);
							j.down++, evDmg++, P(), _finishCrash(px0, 4, pz0, `${_hitLabel} Влучання в ${pk.name}!`);
							return;
						}
					}
					let S2 = n.resolveFly(t.x, t.y, t.z, l, h2, u, 1.5 * Math.min(1.5, t.T.size));
					if (t.x = S2.x, t.z = S2.z, t.y = d(S2.y, 2.5, 520), S2.hit) {
						if (S2.col && S2.col.br && n.destroyCol(S2.col, pow, t.x, Math.max(2, t.y), t.z)) {
							let bx = t.x, bz = t.z, by = Math.max(2.5, t.y);
							_inVehBoom = !0;
							on(t.x, by, t.z, Math.min(2.3, pow * 1.12), !0);
							_inVehBoom = !1;
							sn(bx, bz, Math.min(28, Math.max(8, Math.max(S2.col.hw, S2.col.hl) * .85) * pow)), rn(bx, Math.max(4, by * .7), bz, A.maxFps ? Math.round(8 * Math.min(1.8, pow)) : Math.round(14 * Math.min(2, pow)), p(14, 32), 1.05 * Math.min(1.6, pow)), h.push({
								x: bx,
								z: bz,
								r: 3,
								maxR: 28 * pow,
								t: 0,
								life: .72 + pow * .1,
								tint: [
									1,
									.68,
									.24,
									.82
								]
							}), _.push({
								x: bx,
								z: bz,
								t: 18
							});
							_checkVehBlast(bx, by, bz, 15 * pow), _checkPickupBlast(bx, by, bz, 11 * pow);
							j.down++, evDmg++, P(), _finishCrash(bx, Math.max(6, by), bz, pow >= 2.2 ? `${_hitLabel} Локальний пролом будівлі!` : `${_hitLabel} Будівля частково зруйнована!`);
							return;
						}
						if (S2.isRoof && !evFalling) t.pitch = Math.max(.08, t.pitch);
						else if (!evFalling) {
							let e = m(Math.atan2(S2.nx, S2.nz), t.yaw);
							if (t.yaw += d(e, -.45, .45), t.roll = d(e > 0 ? -.42 : .42, -.65, .65), t.warnT <= 0) {
								t.warnT = .45;
								for (let e = 0; e < 4; e++) {
									let e = xt(p(5, 14));
									an({
										x: t.x,
										y: t.y,
										z: t.z,
										vx: e[0],
										vy: Math.abs(e[1]),
										vz: e[2],
										s: 1.1,
										grow: 1.8,
										life: .35,
										c0: [
											1,
											.9,
											.4
										],
										c1: [
											.9,
											.45,
											.1
										]
									});
								}
								et = Math.max(et, .22), F.tone(190, 95, .11, `triangle`, .06), I(18);
							}
						}
					}
					let C2 = n.groundType(t.x, t.z);
					if (!evFalling && F.motorSet(Math.min(280, t.speed * .85)), !evFalling && Math.random() < e * (r ? 20 : 10) && an({
						x: t.x - Math.sin(t.yaw) * 4.5 * t.T.size,
						y: t.y,
						z: t.z - Math.cos(t.yaw) * 4.5 * t.T.size,
						s: r ? 1.3 : .9,
						grow: r ? 2.6 : 2,
						life: r ? .82 : .55,
						a0: r ? .54 : .35,
						c0: r ? [
							1,
							.72,
							.25
						] : [
							.85,
							.86,
							.88
						],
						c1: r ? [
							.86,
							.9,
							.94
						] : [
							.55,
							.56,
							.58
						]
					}), t.y <= 3.5) {
						if (C2 === `building` && !evFalling) {
							t.y = 3.5, t.pitch = Math.max(.02, t.pitch);
							return;
						}
						C2 === `water` ? (function(e, t) {
							for (let n = 0; n < 24; n++) {
								let r = n / 24 * 6.283, i = p(8, 22);
								an({
									x: e,
									y: 1.5,
									z: t,
									vx: Math.cos(r) * i,
									vy: p(8, 20),
									vz: Math.sin(r) * i,
									s: p(1.8, 3.6),
									grow: 3.5,
									drag: 1.4,
									life: p(.7, 1.3),
									a0: .85,
									c0: [
										.65,
										.9,
										1
									],
									c1: [
										.95,
										.98,
										1
									]
								});
							}
							et = Math.max(et, .6), F.boom(.45), I(45);
						}(t.x, t.z), _finishCrash(t.x, 4, t.z, `💦 Сплеск на воді!`)) : (sn(t.x, t.z, d((4.5 + t.speed / 260 * 3.5) * pow, 5.5, 13)), on(t.x, 4.5, t.z, Math.min(2.3, pow * 1.08), !0), _checkBldBlast(t.x, 4.5, t.z, pow >= 2.2 ? 12 : 8.5), h.push({
							x: t.x,
							z: t.z,
							r: 3,
							maxR: 24 * pow,
							t: 0,
							life: .72,
							tint: [
								1,
								.68,
								.24,
								.8
							]
						}), _.push({
							x: t.x,
							z: t.z,
							t: 16
						}), _finishCrash(t.x, 4, t.z, `${_hitLabel} Утворено яму (всього: ${M.length})`));
					}
				})(t), hn(t, ee);
				else if (this.mode === `free`) {
					let e = 95 * t, r = Math.sin(this.freePos.yaw), i = Math.cos(this.freePos.yaw), a = -Math.cos(this.freePos.yaw), o = Math.sin(this.freePos.yaw), s = this.freePos.x + (r * -this.stick.y + a * this.stick.x) * e, c = this.freePos.z + (i * -this.stick.y + o * this.stick.x) * e, l = d(this.freePos.y + this.freeUp * 65 * t, 8, 520), u = n.resolveFly(this.freePos.x, this.freePos.y, this.freePos.z, s, l, c, 2.2);
					this.freePos.x = u.x, this.freePos.y = d(u.y, 8, 520), this.freePos.z = u.z, hn(t, -1);
				} else this.mode === `observer` && (this.obsAng += t * .14, hn(t, -1));
				if (this.mode !== `intercept`) {
					mn(!1), we = Math.max(0, we - t);
					let e = this.mode === `character` ? r.x : this.mode === `drone` ? this.drone.x : this.mode === `free` ? this.freePos.x : this.obsCenter[0], n = this.mode === `character` ? r.z : this.mode === `drone` ? this.drone.z : this.mode === `free` ? this.freePos.z : this.obsCenter[2];
					for (let r of L) {
						if (!A.autoAirspace && !r.isManual) continue;
						r.ang += r.speed * t, r.wob += t;
						let i = Math.cos(r.ang) * r.rad, a = Math.sin(r.ang) * r.rad, o = r.alt + Math.sin(r.wob) * 6;
						(r.type === `jet` || r.type === `arrow` || r.type === `comet` || r.type === `sprint`) && Ee - r.lastTrail > .14 && (r.lastTrail = Ee, an({
							x: i,
							y: o,
							z: a,
							s: 1.5,
							grow: 2.8,
							life: .9,
							a0: .45,
							c0: [
								1,
								.72,
								.28
							],
							c1: [
								.85,
								.88,
								.92
							]
						})), A.sound && we <= 0 && Math.hypot(i - e, a - n) < 165 && (we = 7.5, F.targetSound(r.T.cat));
					}
				}
				this.mode === `intercept` && function(e) {
					for (let t of N) {
						if (!t.alive) continue;
						t.wob += e, t.age += e, t.type === `unknown` || t.type === `bug` || t.type === `orb` ? (t.yaw += Math.sin(t.wob * 1.3) * .45 * e, t.roll = Math.sin(t.wob * 1.3) * .35) : (t.type === `komar` || t.type === `jet` || t.type === `heavy`) && (t.yaw += Math.sin(t.wob * .45) * .09 * e, t.roll = Math.sin(t.wob * .45) * .14), t.pitch = 0;
						let n = t.type === `acorn` ? Math.max(35, t.baseAlt - t.wob * 4.5) : t.baseAlt + Math.sin(t.wob * .6) * (t.type === `bug` ? 8 : 5);
						t.y += d(n - t.y, -20 * e, 20 * e), t.x += Math.sin(t.yaw) * t.v * e, t.z += Math.cos(t.yaw) * t.v * e, (t.type === `jet` || t.type === `arrow` || t.type === `comet` || t.type === `sprint`) && an({
							x: t.x - Math.sin(t.yaw) * 6,
							y: t.y,
							z: t.z - Math.cos(t.yaw) * 6,
							s: 1.4,
							grow: 3,
							life: t.type === `jet` ? .5 : 1.5,
							a0: .62,
							c0: [
								1,
								.65,
								.2
							],
							c1: [
								.85,
								.88,
								.92
							]
						});
						let r = Math.hypot(t.x - G.x, t.y - G.y, t.z - G.z), i = (t.x - G.x) * Math.sin(t.yaw) + (t.z - G.z) * Math.cos(t.yaw) > 0;
						r > (t.fast ? 2600 : 1700) && (i || t.fast && t.age > 14) && (t.alive = !1, j.missed++, P(), a.escaped(t.t, [ue.mx - t.x / 1e3, ue.my - t.z / 1e3]), Y.banner(`«${t.T.name}» вийшов із сектора`), ce === t && (ce = N.find((e) => e.alive) || t));
					}
					if (!G.dead) {
						G.speed > 1 && (G.batt -= e * (.6 + G.speed / K.max * .6));
						let t = -Y.stick.x, n = -Y.stick.y * (A.invert ? -1 : 1), r = ce;
						if (W) {
							if (Math.hypot(t, n) >= .15) {
								Y.setAuto(!1), se = !1;
							} else if (r && r.alive) {
								let i = r.x - G.x, a = r.y - G.y, o = r.z - G.z, s = Math.hypot(i, a, o), c = Math.max(10, G.speed / 3.6), l = Math.sin(r.yaw) * r.v, u = Math.cos(r.yaw) * r.v, f = l * l + u * u - c * c, p = 2 * (i * l + o * u), h = s * s, g = s / (c + r.v), _ = p * p - 4 * f * h;
								if (_ > 0 && Math.abs(f) > 1) {
									let e = [(-p - Math.sqrt(_)) / (2 * f), (-p + Math.sqrt(_)) / (2 * f)].filter((e) => e > 0);
									e.length && (g = Math.min(...e));
								}
								g = Math.min(g, 12);
								let v = i + l * g, y = o + u * g;
								t = d(m(Math.atan2(v, y), G.yaw) * 3, -1, 1), n = d((Math.atan2(a, Math.hypot(v, y)) - G.pitch) * 4, -1, 1), se = !0;
							} else se = !1;
						} else se = !1;
						let i = A.sens / 100;
						G.yaw += t * K.turn * i * e * (W ? 1.2 : .85);
						if (se) G.pitch = d(G.pitch + n * 1.4 * e, -.9, .9);
						else if (Math.abs(n) > .08) G.pitch = d(f(G.pitch, n * .85 * Math.min(1.2, i), 1 - Math.exp(-e * 5)), -.9, .9);
						G.roll = f(G.roll, t * .6, 1 - Math.exp(-e * 6));
						let a = (V ? 260 : 180) * e;
						G.speed += d(G.want - G.speed, -a, a), G.want <= 1 && Math.abs(G.speed) < 2 && (G.speed = 0), V && G.speed > 5 && an({
							x: G.x - Math.sin(G.yaw) * 5,
							y: G.y,
							z: G.z - Math.cos(G.yaw) * 5,
							s: 1.3,
							grow: -3,
							life: .18,
							c0: [
								1,
								.9,
								.4
							],
							c1: [
								1,
								.35,
								.05
							]
						}), G.batt <= 0 ? (G.batt = 0, G.pitch = f(G.pitch, -1, e * 2), G.speed *= 1 - .3 * e, G.stallVy = Math.min(28, (G.stallVy || 0) + 9 * e), ge || (ge = !0, Y.banner(`Батарея розряджена!`, 3e3))) : G.stallVy = 0;
						let o = G.speed / 3.6, s = G.x, c = G.y, l = G.z;
						G.x += Math.sin(G.yaw) * Math.cos(G.pitch) * o * e, G.z += Math.cos(G.yaw) * Math.cos(G.pitch) * o * e, G.y += (Math.sin(G.pitch) * o - (G.stallVy || 0)) * e, G.y > 900 && (G.y = 900, G.pitch = Math.min(0, G.pitch)), F.motorSet(G.speed);
						for (let t of N) {
							if (!t.alive) continue;
							let n = t.v * e, r = s - (t.x - Math.sin(t.yaw) * n), i = c - t.y, a = l - (t.z - Math.cos(t.yaw) * n), o = G.x - t.x, u = G.y - t.y, f = G.z - t.z, p = o - r, m = u - i, h = f - a, g = d(-(r * p + i * m + a * h) / (p * p + m * m + h * h || 1), 0, 1);
							if (Math.hypot(r + p * g, i + m * g, a + h * g) < K.fuse * t.T.size) {
								ln(t);
								for (let e of N) e.alive && Math.hypot(e.x - G.x, e.y - G.y, e.z - G.z) < K.fuse * 2.5 * e.T.size && ln(e);
								let _rem = N.filter((e) => e.alive);
								if (_rem.length) {
									ce = un(G) || _rem[0], G.batt = Math.max(G.batt, K.battery * 20), et = Math.max(et, .35), F.chime(), I([30, 15, 45]), Y.banner(`🎯 Збито! Летимо на: ${ce.T.name} (ще ${_rem.length})`, 2200);
								} else {
									G.dead = !0, F.motorOff(), dn(``);
								}
								break;
							}
						}
						!G.dead && G.y < 4 && (G.dead = !0, G.y = 4, ye = [
							G.x,
							6,
							G.z
						], F.motorOff(), on(G.x, 6, G.z, .7), _.push({
							x: G.x,
							z: G.z,
							t: 9
						}), fn(`Апарат втрачено`, G.batt <= 0 ? `Закінчилась батарея.` : `Зіткнення із землею.`)), !_e && !N.some((e) => e.alive) && fn(q ? `Виліт завершено` : `Ціль вийшла із зони`, `Нейтралізовано ${q} з ${fe}.`, q > 0);
					}
					he > 0 && !_e && (he -= e, N.some((e) => e.alive) ? he <= 0 && (pe++, pn()) : fn(`Виліт завершено`, `Нейтралізовано ${q} з ${fe}.`, !0)), _e && ve > 0 && (ve -= e) <= 0 && function() {
						if (!_e) return;
						let e = N.filter((e) => e.alive).length, t = g(`#result`);
						if (!t) return;
						t.innerHTML = `<h2>${_e.title}</h2><p>${_e.text}</p><p class="muted" style="margin-top:6px">Збито: ${q}/${fe} · перехоплювачів: ${pe} · +${me} очок</p>` + (e ? `<button class="wide primary" id="rAgain">Новий перехоплювач (${e})</button>` : a.list.some((e) => !e.engaged) ? `<button class="wide primary" id="rNext">Наступна ціль</button>` : ``) + `<button class="wide" id="rExplore">Оглянути світ</button><button class="wide" id="rMap">На карту</button>`, t.style.display = `block`;
						let n = g(`#rAgain`);
						n && (n.onclick = () => pn());
						let r = g(`#rNext`);
						r && (r.onclick = () => {
							Y.stop();
							let _nx = a.list.find((e) => !e.engaged) || a.list[0];
							_nx && s.onInterceptNext(_nx, le);
						});
						let i = g(`#rExplore`);
						i && (i.onclick = () => Y.enterWorld(`observer`));
						let o = g(`#rMap`);
						o && (o.onclick = () => s.onExitGame());
					}();
				}(t);
				let y = e.cam.eye;
				if (ne.update(t, y, !0), E > 0 && (E = Math.max(0, E - t)), k > 0 && (k = Math.max(0, k - t * 6)), this.mode !== `intercept`) for (let _si = 0; _si < S.length; _si++) {
					let _s = S[_si];
					_s.hitFlash > 0 && (_s.hitFlash = Math.max(0, _s.hitFlash - t * 3.8));
					if ((_s.deadT || 0) > 0) {
						_s.deadT -= t;
						let _sx = this.mode === `turret` && _si === C ? w.x : _s.x, _sz = this.mode === `turret` && _si === C ? w.z : _s.z;
						Math.random() < t * 5 && an({
							x: _sx + p(-1.2, 1.2),
							y: 2.4,
							z: _sz + p(-1.2, 1.2),
							vy: p(3, 7),
							s: 2.1,
							grow: 3.2,
							life: 1.3,
							a0: .75,
							c0: [
								.14,
								.13,
								.12
							],
							c1: [
								.42,
								.4,
								.38
							]
						});
						if (_s.deadT <= 0) _s.deadT = 0, _s.hp = _s.maxHp || 10, _s.hitFlash = 0, this.mode === `turret` && _si === C && (pDead = 0, this.banner(`🚙 Пікап МВГ відновлено!`, 1700), F.chime());
					} else if ((_s.hp ?? _s.maxHp ?? 10) <= (_s.maxHp || 10) * .6) {
						_s.smokeT = (_s.smokeT || 0) - t;
						if (_s.smokeT <= 0) {
							_s.smokeT = .34;
							let _sx = this.mode === `turret` && _si === C ? w.x : _s.x, _sz = this.mode === `turret` && _si === C ? w.z : _s.z;
							an({ x: _sx + p(-.8, .8), y: 2.2, z: _sz + p(-.8, .8), vy: p(2.4, 4.8), s: 1.35, grow: 2.4, life: 1.2, a0: .55, c0: [.18, .16, .15], c1: [.42, .4, .38] });
						}
					}
				}
				if (this.mode === `turret`) {
					if (pDead > 0) pDead = Math.max(0, pDead - t), pv = 0;
					else {
						let thr = -this.stick.y, str = this.stick.x;
						pv = f(pv, thr * 30, Math.min(1, t * (Math.abs(thr) > .08 ? 3.6 : 4.8)));
						if (Math.abs(str) > .05) {
							let sgn = pv < -1.5 ? -1 : 1, dyaw = -str * sgn * (Math.abs(pv) > 1.5 ? 1.95 : 1.05) * t;
							w.yaw += dyaw, this.camYaw += dyaw;
						}
						if (Math.abs(pv) > .06) {
							let nx = w.x + Math.sin(w.yaw) * pv * t, nz = w.z + Math.cos(w.yaw) * pv * t, res = n.resolveWalk(w.x, w.z, nx, nz, 3, 0, 4.5);
							Math.hypot(res.x - nx, res.z - nz) > .2 && (pv *= .2);
							for (let ci = 0; ci < spawnedCars.length; ci++) {
								let sc = spawnedCars[ci], dx = res.x - sc.x, dz = res.z - sc.z, dist = Math.hypot(dx, dz);
								if (dist < 6.6) {
									let nx0 = dx / (dist || 1), nz0 = dz / (dist || 1), ov = 6.6 - dist;
									res.x += nx0 * ov * .55, res.z += nz0 * ov * .55;
									sc.x -= nx0 * ov * .45, sc.z -= nz0 * ov * .45;
									if (Math.abs(pv) > 10) !sc.dead && _damageSpawnedCar(sc, Math.abs(pv) > 22 ? 3 : 2, sc.x, 2, sc.z);
									pv *= -.2;
								}
							}
							for (let si = 0; si < S.length; si++) {
								if (si === C) continue;
								let pk = S[si], dx = res.x - pk.x, dz = res.z - pk.z, dist = Math.hypot(dx, dz);
								if (dist < 6.8) {
									let nx0 = dx / (dist || 1), nz0 = dz / (dist || 1), ov = 6.8 - dist;
									res.x += nx0 * ov * .6, res.z += nz0 * ov * .6;
									if ((pk.deadT || 0) <= 0 && Math.abs(pv) > 10) _damagePickup(si, Math.abs(pv) > 22 ? 3 : 2, pk.x, 2.2, pk.z);
									pv *= -.2;
								}
							}
							w.x = res.x, w.z = res.z;
						}
						S[C].x = w.x, S[C].z = w.z, S[C].yaw = w.yaw;
					}
					let e = d(this.camPitch, -.05, 1.25), n2 = Math.sin(this.camYaw) * Math.cos(e), r = Math.sin(e), i = Math.cos(this.camYaw) * Math.cos(e);
					if (pDead <= 0 && T && !O && E <= 0) {
						E = .11, k = 1, (D = Math.min(100, D + 6.5)) >= 100 && (O = !0, R(`Перегрів турелі — охолодження…`));
						let t = w.x + n2 * 3, a = 3.9 + r * 2.2, o = w.z + i * 3;
						S[C].aimYaw = this.camYaw, S[C].aimPitch = e, b.push({
							x: t,
							y: a,
							z: o,
							vx: n2 * 305,
							vy: r * 305,
							vz: i * 305,
							life: 1.55,
							byPlayer: !0,
							srcPickup: C
						}), an({
							x: t,
							y: a,
							z: o,
							s: 1.3,
							grow: 2.2,
							life: .14,
							a0: .9,
							c0: [
								1,
								.92,
								.48
							],
							c1: [
								1,
								.45,
								.1
							]
						}), et = Math.max(et, .08), F.tone(185, 58, .09, `square`, .05);
					} else D = Math.max(0, D - t * (O ? 32 : 24)), O && D <= 18 && (O = !1);
				} else T = !1, pv = 0, D = Math.max(0, D - t * 30);
				for (let vh of n.vehicles) if (vh.dead && vh.deadT < 14) {
					vh.smokeT -= t;
					if (vh.smokeT <= 0) {
						vh.smokeT = A.maxFps ? .24 : .14;
						an({
							x: vh.wreckX + p(-1, 1),
							y: 2.1,
							z: vh.wreckZ + p(-1, 1),
							vx: p(-1.2, 1.2),
							vy: p(3.5, 6.8),
							vz: p(-1.2, 1.2),
							s: 2.1,
							grow: 3.6,
							life: 1.8,
							a0: .72,
							c0: [
								.12,
								.12,
								.12
							],
							c1: [
								.4,
								.38,
								.36
							]
						});
						vh.deadT < 5 && Math.random() < .55 && an({
							x: vh.wreckX + p(-.8, .8),
							y: 1.6,
							z: vh.wreckZ + p(-.8, .8),
							vy: p(2, 4.5),
							s: 1.2,
							grow: 1.1,
							life: .35,
							a0: .88,
							c0: [
								1,
								.68,
								.18
							],
							c1: [
								.92,
								.2,
								.05
							]
						});
					}
				}
				if (A.aiTurrets !== !1 && this.mode !== `intercept` && L.length > 0) for (let _pkIdx = 0; _pkIdx < S.length; _pkIdx++) {
					if (this.mode === `turret` && _pkIdx === C) continue;
					let n = S[_pkIdx];
					if ((n.deadT || 0) > 0) continue;
					n.cd -= t;
					let r = null, i = 340, a = 0, o = 0, s = 0;
					for (let e = 0; e < L.length; e++) {
						let t = L[e], c = Math.cos(t.ang) * t.rad, l = Math.sin(t.ang) * t.rad, u = t.alt + Math.sin(t.wob) * 6, d = Math.hypot(c - n.x, u - 4, l - n.z);
						d < i && (i = d, r = t, a = c, o = u, s = l);
					}
					if (r) {
						let e = a - n.x, r = o - 4, i = s - n.z, c = Math.atan2(e, i), l = d(Math.atan2(r, Math.hypot(e, i)), .08, 1.18);
						if (n.aimYaw += m(c, n.aimYaw) * Math.min(1, t * 4.5), n.aimPitch = f(n.aimPitch, l, Math.min(1, t * 4.5)), n.cd <= 0 && Math.abs(m(c, n.aimYaw)) < .28) {
							n.cd = p(.28, .45);
							let e = Math.sin(n.aimYaw) * Math.cos(n.aimPitch) + p(-.055, .055), t = Math.sin(n.aimPitch) + p(-.0385, .0385), r = Math.cos(n.aimYaw) * Math.cos(n.aimPitch) + p(-.055, .055), i = Math.hypot(e, t, r) || 1;
							b.length < 28 && b.push({
								x: n.x + e / i * 2.8,
								y: 3.9 + t / i * 2,
								z: n.z + r / i * 2.8,
								vx: e / i * 285,
								vy: t / i * 285,
								vz: r / i * 285,
								life: 1.35,
								byPlayer: !1,
								srcPickup: _pkIdx
							});
						}
					}
				}
				for (let e = b.length - 1; e >= 0; e--) {
					let r = b[e], px = r.x, py = r.y, pz = r.z;
					if (r.homing && L.length) { let _bi = r.lockId != null ? L.findIndex((x) => x.id === r.lockId) : -1; if (_bi < 0) { let _bd = 1e12; for (let _k = 0; _k < L.length; _k++) { let _tg = L[_k], _tx = Math.cos(_tg.ang) * _tg.rad, _tz = Math.sin(_tg.ang) * _tg.rad, _ty = _tg.alt + Math.sin(_tg.wob) * 6, _dd = (_tx - r.x) ** 2 + (_ty - r.y) ** 2 + (_tz - r.z) ** 2; _dd < _bd && (_bd = _dd, _bi = _k); } } if (_bi >= 0) { let _tg = L[_bi], _tx = Math.cos(_tg.ang) * _tg.rad, _tz = Math.sin(_tg.ang) * _tg.rad, _ty = _tg.alt + Math.sin(_tg.wob) * 6, _dx = _tx - r.x, _dy = _ty - r.y, _dz = _tz - r.z, _dl = Math.hypot(_dx, _dy, _dz) || 1, _sp = r.spd || 235, _k2 = Math.min(1, t * 11.5); r.vx = f(r.vx, _dx / _dl * _sp, _k2), r.vy = f(r.vy, _dy / _dl * _sp, _k2), r.vz = f(r.vz, _dz / _dl * _sp, _k2); } Math.random() < .8 && an({ x: r.x, y: r.y, z: r.z, s: 1.35, grow: 2.0, life: .42, a0: .78, c0: [1, .75, .28], c1: [.48, .48, .5] }); }
					r.life -= t, r.x += r.vx * t, r.y += r.vy * t, r.z += r.vz * t;
					let i = !1, hr = r.homing ? 22 : r.byPlayer ? 15.5 : 10.5;
					for (let k = L.length - 1; k >= 0; k--) {
						let tg = L[k], tx = Math.cos(tg.ang) * tg.rad, tz = Math.sin(tg.ang) * tg.rad, ty = tg.alt + Math.sin(tg.wob) * 6, rad = hr * tg.T.size;
						if (segPtDistSq(px, py, pz, r.x, r.y, r.z, tx, ty, tz) < rad * rad) {
							let dir = tg.speed >= 0 ? 1 : -1, c = -Math.sin(tg.ang) * dir, l = Math.cos(tg.ang) * dir, u = Math.max(18, Math.abs(tg.speed) * tg.rad * .85);
							on(tx, ty, tz, .9 * tg.T.size), v.push({
								x: tx,
								y: ty,
								z: tz,
								vx: c * u,
								vy: p(2, 6),
								vz: l * u,
								pitch: -.25,
								roll: 0,
								yaw: Math.atan2(c, l),
								spinP: p(2.4, 4.6),
								spinR: p(4.5, 9),
								smokeT: 0,
								age: 0,
								type: tg.type
							}), L.splice(k, 1);
							if (tg.isLive && typeof tg.id === `number`) {
								let mt = a.list.find((m) => m.id === tg.id);
								mt && a.remove(mt);
							}
							r.byPlayer ? (j.score += tg.T.score, j.down++, this.mode === `turret` && (j.turretDown = (j.turretDown || 0) + 1), P(), window.__mp?.roomId && window.AndroidBridge?.mpAddSharedHit && (window.AndroidBridge.mpAddSharedHit(tg.T.score, 1), window.AndroidBridge.mpSendGameEvent(`hit`, tg.type, String(tg.id), tg.ang, tg.rad, tg.alt, 0)), this.banner(`🎯 Підбито: ${tg.T.name}! (+${tg.T.score})`, 1800), I(40)) : this.banner(`🚙 МВГ збив: ${tg.T.name}!`, 1700), i = !0;
							break;
						}
					}
					if (!i && r.evShot && evOn && !evFalling && !evOver && this.mode === `drone` && !this.drone.crashed) {
						let dr = this.drone;
						if (segPtDistSq(px, py, pz, r.x, r.y, r.z, dr.x, dr.y, dr.z) < 68) {
							let st = dr.y < 42;
							evHp -= st ? 9 : 16, et = Math.max(et, .42), F.tone(240, 80, .13, `sawtooth`, .08), I([
								40,
								20,
								60
							]);
							for (let si = 0; si < 5; si++) {
								let sp = xt(p(6, 16));
								an({
									x: dr.x,
									y: dr.y,
									z: dr.z,
									vx: sp[0],
									vy: sp[1],
									vz: sp[2],
									s: 1.4,
									grow: 2,
									life: .35,
									c0: [
										1,
										.9,
										.4
									],
									c1: [
										.95,
										.3,
										.1
									]
								});
							}
							i = !0;
						}
					}
					if (!i && r.npcShot && this.mode === `character`) {
						let px0 = activeCar ? activeCar.x : r.x, pz0 = activeCar ? activeCar.z : r.z;
						if (segPtDistSq(px, py, pz, r.x, r.y, r.z, px0, 3, pz0) < 5.5) {
							charHp -= 12, et = Math.max(et, .22), F.tone(180, 70, .1, `sawtooth`, .06), I(30);
							if (charHp <= 0) charHp = 100, Y.banner(`❤ Вас підстрелили — відновлено!`, 1800);
							i = !0;
						}
					}
					if (!i && r.charShot) {
						for (let ni = npcs.length - 1; ni >= 0; ni--) {
							let np = npcs[ni];
							if (np.dead || np.friendly || np.isTccNpc) continue;
							if (segPtDistSq(px, py, pz, r.x, r.y, r.z, np.x, 2.6, np.z) < 5.2) {
								np.hp = (np.hp ?? 2) - 1, an({
									x: np.x,
									y: 2.8,
									z: np.z,
									s: 1.2,
									grow: 1.6,
									life: .25,
									a0: .9,
									c0: [
										1,
										.82,
										.3
									],
									c1: [
										.8,
										.2,
										.1
									]
								});
								if (np.hp <= 0) np.dead = !0, np.deadT = 0, F.tone(240, 80, .18, `triangle`, .08), Y.banner(`✔ Противника нейтралізовано! Можна сісти в авто`, 2200);
								i = !0;
								break;
							}
						}
					}
					if (!i && r.y >= 0 && r.y < 6.5) for (let sc of spawnedCars) {
						if (sc.dead || r.srcCar && sc.id === r.srcCar) continue;
						if (segPtDistSq(px, py, pz, r.x, r.y, r.z, sc.x, 2.2, sc.z) < 5.2 * 5.2) {
							let _dmg = r.homing ? 7 : r.charShot ? 1 : 2;
							_damageSpawnedCar(sc, _dmg, r.x, r.y, r.z);
							i = !0;
							break;
						}
					}
					if (!i && r.y >= 0 && r.y < 6.8) for (let _si = 0; _si < S.length; _si++) {
						let _pk = S[_si];
						if ((_pk.deadT || 0) > 0 || r.srcPickup === _si) continue;
						let _act = this.mode === `turret` && _si === C, _px = _act ? w.x : _pk.x, _pz = _act ? w.z : _pk.z;
						if (segPtDistSq(px, py, pz, r.x, r.y, r.z, _px, 2.6, _pz) < 5.0 * 5.0) {
							let _dmg = r.homing ? 6 : r.charShot ? 1 : 2;
							_damagePickup(_si, _dmg, r.x, r.y, r.z);
							i = !0;
							break;
						}
					}
					if (!i && r.byPlayer && r.y >= 0 && r.y < 5.5) for (let vh of n.vehicles) {
						if (vh.dead) continue;
						let vx = vh.x - n.OX, vz = n.roadZ(vh.rk, vh.x) + (vh.dir > 0 ? 3.2 : -3.2) - n.OZ;
						if (Math.hypot(r.x - vx, r.z - vz) < 5.2) {
							if (r.charShot) {
								vh.hits = (vh.hits || 0) + 1, an({
									x: r.x,
									y: r.y,
									z: r.z,
									s: 1.1,
									grow: 1.5,
									life: .24,
									a0: .95,
									c0: [
										1,
										.94,
										.45
									],
									c1: [
										.95,
										.45,
										.1
									]
								}), F.tone(520, 180, .08, `triangle`, .06);
								if (vh.hits >= 5) {
									vh.dead = !0, vh.deadT = 0, vh.hits = 0;
									let sp = _carModels.sedan, car = {
										id: `hj_` + Date.now() + (Math.random() * 99 | 0),
										model: [
											`bmw`,
											`mercedes`,
											`sedan`,
											`suv`
										][Math.random() * 4 | 0],
										name: `Перехоплене авто`,
										x: vx,
										z: vz,
										yaw: vh.dir > 0 ? Math.PI / 2 : -Math.PI / 2,
										speed: 0,
										maxSpd: sp.maxSpd + 6,
										hp: 7,
										maxHp: 7,
										dead: !1,
										hitFlash: 0,
										smokeT: 0
									};
									car.name = (_carModels[car.model] || sp).name, spawnedCars.push(car), npcs.push({
										x: vx + 2.8,
										z: vz + 2.8,
										yaw: 0,
										hp: 2,
										cd: 1.1,
										dead: !1,
										deadT: 0
									}), npcs.push({
										x: vx - 2.8,
										z: vz - 2.8,
										yaw: 0,
										hp: 2,
										cd: 1.7,
										dead: !1,
										deadT: 0
									}), Y.banner(`⚠ Вони вийшли з авто! Вбийте їх і забирайте ${car.name}!`, 2800), I([
										40,
										20,
										60
									]);
								} else Y.banner(`🔫 Влучання в авто (${vh.hits}/5)`, 1100);
							} else _blowVeh(vh, vx, vz);
							i = !0;
							break;
						}
					}
					if (!i && r.byPlayer && r.y >= 0 && r.y < 24) for (let pr of n.props) {
						if (pr.damaged || pr.hitCd > 0) continue;
						let _isRifle = !!(r.charShot && !r.homing);
						if (pr.kind === `apartment` && pr.tiers) {
							let _ny = pr.yaw || 0, dx = r.x - pr.x, dz = r.z - pr.z, cy = Math.cos(_ny), sy = Math.sin(_ny), lx = dx * cy - dz * sy, lz = dx * sy + dz * cy;
							if (Math.abs(lx) < 8.6 && Math.abs(lz) < 6.6) {
								if (pr.dg && pr.dg.grid) {
									n.propBoxes(pr, gt);
									let _hitS = !1;
									for (let _gi = 0; _gi < gt.length; _gi++) {
										let _gb = gt[_gi];
										if (r.y >= _gb.y0 - .35 && r.y <= _gb.y1 + .35 && Math.abs(r.x - _gb.x) <= _gb.hw + .6 && Math.abs(r.z - _gb.z) <= _gb.hl + .6) { _hitS = !0; break; }
									}
									if (!_hitS) continue;
								}
								if (_isRifle) {
									if (r.y >= 2.2) {
										let _fb = Math.abs(lx) / 8.6 < Math.abs(lz) / 6.6, _nlx = _fb ? lx : (lx >= 0 ? 8.66 : -8.66), _nlz = _fb ? (lz >= 0 ? 6.66 : -6.66) : lz, _wy = _fb ? _ny : _ny + Math.PI / 2, _wx = pr.x + _nlx * cy + _nlz * sy, _wz = pr.z - _nlx * sy + _nlz * cy;
										windowHits.length >= 42 && windowHits.shift(), windowHits.push({ x: _wx, y: d(r.y, 2.5, 19.6), z: _wz, yaw: _wy });
										for (let gi = 0; gi < 9; gi++) { let sp = xt(p(4, 13)); an({ x: _wx, y: r.y, z: _wz, vx: sp[0], vy: Math.abs(sp[1]) * .65 + 1.5, vz: sp[2], s: .58, grow: -.25, drag: 1.4, life: .52, a0: .95, c0: [.78, .96, 1], c1: [.45, .75, .95] }); }
										F.tone(2450, 920, .09, `triangle`, .07), F.tone(3600, 1450, .06, `sine`, .045), this.banner(`🪟 Скло розбито!`, 900);
									} else {
										for (let gi = 0; gi < 4; gi++) { let sp = xt(p(2, 7)); an({ x: r.x, y: r.y, z: r.z, vx: sp[0], vy: Math.abs(sp[1]) + 1, vz: sp[2], s: .45, grow: .8, drag: 2.2, life: .28, a0: .75, c0: [.78, .76, .72], c1: [.45, .44, .42] }); }
										F.tone(420, 180, .04, `square`, .03);
									}
									i = !0;
									break;
								}
								if (n.isCutoutProp && n.isCutoutProp(pr)) {
									n.propBoxes(pr, gt);
									let _hitC = !1;
									for (let _gi = 0; _gi < gt.length; _gi++) {
										let _gb = gt[_gi];
										if (r.y >= _gb.y0 - .35 && r.y <= _gb.y1 + .35 && Math.abs(r.x - _gb.x) <= _gb.hw + .6 && Math.abs(r.z - _gb.z) <= _gb.hl + .6) { _hitC = !0; break; }
									}
									if (_hitC) {
										this.damageProp(pr, 0, !!r.homing, r.x, r.y, r.z, r.homing ? 4.4 : 2.8), i = !0;
										break;
									}
								} else {
									let fl = d(Math.floor(r.y / 5.2), 0, pr.tiers.length - 1);
									if (!pr.tiers[fl].collapsed) {
										pr.hitCd = .25, cn(pr, fl, 1, r.x, r.y, r.z), i = !0;
										break;
									}
								}
							}
						} else if (r.y < n.propHeight(pr.kind) + 1.5 && Math.hypot(r.x - pr.x, r.z - pr.z) < n.propRadius(pr.kind) + 1.2) {
							if (pr.dg && pr.dg.grid || pr.kind === 'arch') {
								n.propBoxes(pr, gt);
								let _hitP = !1;
								for (let _gi = 0; _gi < gt.length; _gi++) {
									let _gb = gt[_gi];
									if (r.y >= _gb.y0 - .35 && r.y <= _gb.y1 + .35 && Math.abs(r.x - _gb.x) <= _gb.hw + .6 && Math.abs(r.z - _gb.z) <= _gb.hl + .6) { _hitP = !0; break; }
								}
								if (!_hitP) continue;
							}
							if (_isRifle) {
								let _ph = n.propHeight(pr.kind), _rad = n.propRadius(pr.kind) + .22, _ang = Math.atan2(r.x - pr.x, r.z - pr.z);
								if (r.y >= 2.1 && _ph >= 4.5 && r.y < _ph - .6) {
									let _wx = pr.x + Math.sin(_ang) * _rad, _wz = pr.z + Math.cos(_ang) * _rad;
									windowHits.length >= 42 && windowHits.shift(), windowHits.push({ x: _wx, y: r.y, z: _wz, yaw: _ang });
									for (let gi = 0; gi < 8; gi++) { let sp = xt(p(4, 12)); an({ x: _wx, y: r.y, z: _wz, vx: sp[0], vy: Math.abs(sp[1]) * .65 + 1.5, vz: sp[2], s: .54, grow: -.25, drag: 1.4, life: .48, a0: .95, c0: [.78, .96, 1], c1: [.45, .75, .95] }); }
									F.tone(2450, 920, .09, `triangle`, .07), F.tone(3600, 1450, .06, `sine`, .045), this.banner(`🪟 Скло розбито!`, 900);
								} else {
									for (let gi = 0; gi < 4; gi++) { let sp = xt(p(2, 7)); an({ x: r.x, y: r.y, z: r.z, vx: sp[0], vy: Math.abs(sp[1]) + 1, vz: sp[2], s: .45, grow: .8, drag: 2.2, life: .28, a0: .75, c0: [.78, .76, .72], c1: [.45, .44, .42] }); }
									F.tone(420, 180, .04, `square`, .03);
								}
								i = !0;
								break;
							}
							this.damageProp(pr, 0, !!r.homing, r.x, r.y, r.z, r.homing ? 3.8 : 2.5), i = !0;
							break;
						}
					}
					(i || r.y < .5 || r.life <= 0) && b.splice(e, 1);
				}
				for (let e of v) {
					if (e.grounded) {
						e.age += t, e.smokeT -= t;
						e.smokeT <= 0 && !A.maxFps && (e.smokeT = p(.55, 1.05), an({ x: e.x + p(-.7, .7), y: e.y + .55, z: e.z + p(-.7, .7), vy: p(2.4, 4.5), s: 1.5, grow: 2.2, drag: .55, life: 2.1, a0: .42, c0: [.16, .15, .15], c1: [.42, .41, .4] }));
						continue;
					}
					e.age += t, e.vy -= 18 * t;
					let r = Math.exp(-t * .14);
					e.vx *= r, e.vz *= r, e.x += e.vx * t, e.y += e.vy * t, e.z += e.vz * t, e.pitch += e.spinP * t, e.roll += e.spinR * t, e.smokeT -= t, e.smokeT <= 0 && (e.smokeT = A.maxFps ? .08 : .04, an({
						x: e.x,
						y: e.y,
						z: e.z,
						s: 2.4,
						grow: 4.2,
						life: 1.7,
						a0: .76,
						c0: [
							.14,
							.13,
							.13
						],
						c1: [
							.44,
							.42,
							.4
						]
					}), Math.random() < .35 && an({
						x: e.x + p(-1, 1),
						y: e.y,
						z: e.z + p(-1, 1),
						s: 1.2,
						grow: 1.0,
						life: .32,
						a0: .82,
						c0: [
							1,
							.68,
							.2
						],
						c1: [
							.92,
							.24,
							.05
						]
					}));
					for (let pr of n.props) {
						if (pr.damaged) continue;
						let rr = Math.hypot(e.x - pr.x, e.z - pr.z);
						if (pr.kind === `apartment` && pr.tiers && rr < 10.6 && e.y < 23.2 && e.y >= .8) {
							e.vx = e.vy = e.vz = 0, e.grounded = !0, e.smokeT = .2, e.pitch = p(-.48, .48), e.roll = p(-.65, .65), rn(e.x, e.y, e.z, 4, p(6, 12), .6);
							for (let di = 0; di < 6; di++) { let sp = xt(p(3, 10)); an({ x: e.x, y: e.y, z: e.z, vx: sp[0], vy: Math.abs(sp[1]) + 2, vz: sp[2], s: 1.8, grow: 2.2, life: .7, a0: .7, c0: [.52, .48, .44], c1: [.32, .3, .28] }); }
							break;
						} else if (pr.kind !== `apartment` && rr < n.propRadius(pr.kind) + 1.8 && e.y < n.propHeight(pr.kind) + 1.2) {
							e.vx = e.vy = e.vz = 0, e.grounded = !0, e.smokeT = .2, e.pitch = p(-.42, .42), e.roll = p(-.6, .6), rn(e.x, Math.max(1.5, e.y), e.z, 4, p(5, 11), .55);
							for (let di = 0; di < 5; di++) { let sp = xt(p(3, 9)); an({ x: e.x, y: Math.max(1.5, e.y), z: e.z, vx: sp[0], vy: Math.abs(sp[1]) + 2, vz: sp[2], s: 1.6, grow: 2, life: .65, a0: .68, c0: [.48, .45, .42], c1: [.28, .26, .24] }); }
							break;
						}
					}
					if (!e.grounded && e.y < 1.1) {
						e.y = .72, e.vx = e.vy = e.vz = 0, e.grounded = !0, e.smokeT = .15, e.pitch = p(-.36, .36), e.roll = p(-.62, .62), rn(e.x, 1.4, e.z, A.maxFps ? 4 : 7, p(7, 15), .75);
						for (let di = 0; di < 7; di++) { let sp = xt(p(3, 12)); an({ x: e.x, y: 1.2, z: e.z, vx: sp[0], vy: Math.abs(sp[1]) + 2, vz: sp[2], s: 2.1, grow: 3.1, life: 1.1, a0: .72, c0: [.38, .35, .32], c1: [.55, .52, .48] }); }
					}
				}
				if (v.length > 24) {
					let _gc = v.filter((x) => x.grounded).length;
					for (let _ri = 0; _ri < v.length && _gc > 24; _ri++) if (v[_ri].grounded) v.splice(_ri--, 1), _gc--;
				}
				if (!A.maxFps && this.autoLodLevel < 2) {
					let e = t * (A.quality === 0 ? .7 : 1.3);
					for (let r of n.chunks.values()) {
						for (let [t, n, i, a] of r.smoke) if (Math.random() < e) {
							let e = t - y[0], r = i - y[2];
							e * e + r * r < 2102500 && an({
								x: t,
								y: n,
								z: i,
								vx: 2.5,
								vy: 7,
								s: a,
								grow: 3.5,
								drag: .1,
								life: 4.5,
								a0: .5,
								c0: [
									.94,
									.95,
									.96
								],
								c1: [
									.78,
									.82,
									.88
								]
							});
						}
						if (r.fountains) {
							for (let [e, n, i] of r.fountains) if (Math.random() < t * 8) {
								let t = e - y[0], r = i - y[2];
								t * t + r * r < 102400 && an({
									x: e + p(-1.2, 1.2),
									y: n,
									z: i + p(-1.2, 1.2),
									vx: p(-2.2, 2.2),
									vy: p(5, 8.5),
									vz: p(-2.2, 2.2),
									s: .9,
									grow: .8,
									drag: .8,
									life: .85,
									a0: .75,
									c0: [
										.62,
										.88,
										1
									],
									c1: [
										.95,
										.98,
										1
									]
								});
							}
						}
					}
				}
				for (let e = u.length - 1; e >= 0; e--) {
					let n = u[e];
					if (n.life -= t, !n.settled) {
						n.vy -= 28 * t, n.x += n.vx * t, n.y += n.vy * t, n.z += n.vz * t, n.rx += n.ax * t, n.ry += n.ay * t, n.rz += n.az * t;
						let e = .42 * n.scale;
						n.y < e && (n.y = e, Math.abs(n.vy) > 3.2 ? (n.vy = -n.vy * .34, n.vx *= .68, n.vz *= .68, n.ax *= .7, n.ay *= .7, n.az *= .7) : (n.vy = 0, n.vx = 0, n.vz = 0, n.ax = 0, n.ay = 0, n.az = 0, n.settled = !0));
					}
					if (n.life <= 0) {
						let t = u.pop();
						e < u.length && (u[e] = t), ft.push(n);
					}
				}
				for (let e = h.length - 1; e >= 0; e--) {
					let n = h[e];
					n.t += t;
					let r = d(n.t / n.life, 0, 1);
					if (n.r = f(2.5, n.maxR, 1 - (1 - r) * (1 - r)), n.t >= n.life) {
						let t = h.pop();
						e < h.length && (h[e] = t);
					}
				}
				for (let e = l.length - 1; e >= 0; e--) {
					let n = l[e];
					if (n.life -= t, n.vy -= 26 * t, n.x += n.vx * t, n.y += n.vy * t, n.z += n.vz * t, n.burn && !A.maxFps && Math.random() < .65 && an({
						x: n.x,
						y: n.y,
						z: n.z,
						s: .9,
						grow: 2,
						life: .65,
						a0: .75,
						c0: [
							1,
							.55,
							.1
						],
						c1: [
							.25,
							.25,
							.25
						]
					}), n.y < 1 && (n.burn && _.length < 14 && _.push({
						x: n.x,
						z: n.z,
						t: 8
					}), n.life = 0), n.life <= 0) {
						let t = l.pop();
						e < l.length && (l[e] = t), dt.push(n);
					}
				}
				let x = A.maxFps ? .55 : 1;
				for (let e = _.length - 1; e >= 0; e--) {
					let n = _[e];
					if (n.t -= t, n.t <= 0) {
						let t = _.pop();
						e < _.length && (_[e] = t);
					} else Math.random() < t * 12 * x && an({
						x: n.x + p(-2.2, 2.2),
						y: 2,
						z: n.z + p(-2.2, 2.2),
						vy: p(5, 11),
						s: p(1.6, 3.2),
						grow: -1,
						life: p(.3, .68),
						c0: [
							1,
							.85,
							.2
						],
						c1: [
							.9,
							.2,
							.05
						]
					}), Math.random() < t * 5 * x && an({
						x: n.x,
						y: 6,
						z: n.z,
						vx: 3,
						vy: p(8, 13),
						s: 3,
						grow: 4,
						drag: .15,
						life: p(2, 3.8),
						a0: .58,
						c0: [
							.2,
							.2,
							.2
						],
						c1: [
							.5,
							.5,
							.5
						]
					});
				}
				_.length > 14 && _.splice(0, _.length - 14);
				for (let e = c.length - 1; e >= 0; e--) {
					let n = c[e];
					if (n.delay > 0) {
						n.delay -= t;
						continue;
					}
					if (n.t += t, n.t >= n.life) {
						let t = c.pop();
						e < c.length && (c[e] = t), ut.push(n);
						continue;
					}
					let r = Math.exp(-n.drag * t);
					n.vx *= r, n.vy *= r, n.vz *= r, n.x += n.vx * t, n.y += n.vy * t, n.z += n.vz * t, n.s = Math.max(.1, n.s + n.grow * t);
				}
				et = Math.max(0, et - t * 1.6);
			},
			render() {
				let a = A.maxFps ? 3 : Math.min(3, Math.max(0, A.quality)), o = n.QUAL[a], s = A.maxFps ? 0 : Math.min(3, Math.max(0, this.autoLodLevel)), m = s === 3 ? .85 : s === 2 ? .9 : s === 1 ? .95 : 1, _dm = this.photoMode ? Math.max(1.32, d((A.drawDist ?? 100) / 100, .6, 1.4)) : d((A.drawDist ?? 100) / 100, .6, 1.4), _sq = A.shadowQual ?? (A.shadows ? 2 : 0), g = _sq > 0 && A.shadows && !A.maxFps && s < 2, _ = A.maxFps ? 180 : Math.max(140, (o.lodDist || 260) * _dm * (s === 3 ? .5 : s === 2 ? .65 : s === 1 ? .8 : 1)), y = g ? (o.shadowDist || 0) * (_sq === 1 ? .6 : 1) * (s === 1 ? .75 : 1) : 0, x = 1 - d(A.fog / 100, 0, .92) * .78, T = Math.max(220, o.rad * n.CH * .98 * _dm * x * (s >= 2 ? .85 : 1)), E = T * .36, D = te.env(), O, j, P;
				if (D.near = E, D.far = T, e.resize(Math.max(1, o.dpr * m)), e.setCullFace(A.cullFace), e.setSimpleSky(A.maxFps || A.quality === 0 || s > 0), e.resetStats(), this.mode === `interior`) {
					i.render(D, Ee, this.camYaw, this.camPitch, this.camDist), this.hud();
					return;
				}
				if (this.mode === `character`) {
					let cx = activeCar ? activeCar.x : r.x, cz = activeCar ? activeCar.z : r.z;
					P = [cx, cz];
					if (charCamMode === 1) {
						let cp = d(this.camPitch, -.85, 1.25);
						O = [
							cx,
							activeCar ? 2.9 : r.y + 4.25,
							cz
						], j = [
							O[0] + Math.sin(this.camYaw) * Math.cos(cp) * 60,
							O[1] + Math.sin(cp) * 60,
							O[2] + Math.cos(this.camYaw) * Math.cos(cp) * 60
						];
					} else if (charCamMode === 2) {
						let e = d(Math.max(26, this.camDist), 22, 78), t = d(this.camPitch, .22, 1.22);
						O = [
							cx - Math.sin(this.camYaw) * Math.cos(t) * e,
							Math.max(4, 5 + Math.sin(t) * e),
							cz - Math.cos(this.camYaw) * Math.cos(t) * e
						], j = [
							cx,
							activeCar ? 2.4 : 3.2,
							cz
						];
					} else {
						let e = d(activeCar ? Math.max(18, this.camDist) : this.camDist, 8, 65), t = d(this.camPitch, .05, 1.15);
						O = [
							cx - Math.sin(this.camYaw) * Math.cos(t) * e,
							Math.max(2.5, (activeCar ? 3.8 : 4.2) + Math.sin(t) * e),
							cz - Math.cos(this.camYaw) * Math.cos(t) * e
						], j = [
							cx,
							activeCar ? 2.2 : 3.2,
							cz
						];
					}
				} else if (this.mode === `drone`) {
					let e = this.drone, t = e.yaw + this.camYaw;
					if (P = [e.x, e.z], e.crashed) {
						let t = ye || [
							e.x,
							4,
							e.z
						], n = e.yaw + this.camYaw + Ee * .2;
						O = [
							t[0] - Math.sin(n) * 56,
							30,
							t[2] - Math.cos(n) * 56
						], j = [
							t[0],
							4,
							t[2]
						];
					} else if (this.camMode === 1) {
						let n = d(e.pitch + this.camPitch, -1.12, 1.18);
						O = [
							e.x + Math.sin(e.yaw) * 4.2,
							e.y + 1.25,
							e.z + Math.cos(e.yaw) * 4.2
						];
						j = [
							O[0] + Math.sin(t) * Math.cos(n) * 60,
							O[1] + Math.sin(n) * 60,
							O[2] + Math.cos(t) * Math.cos(n) * 60
						];
					} else if (this.camMode === 2) {
						let n = d(this.camDist, 16, 110), r = t, ep = d(.26 + this.camPitch, -.18, 1.25);
						O = [
							e.x - Math.sin(r) * Math.cos(ep) * n,
							Math.max(4.5, e.y + Math.sin(ep) * n),
							e.z - Math.cos(r) * Math.cos(ep) * n
						], j = [
							e.x,
							e.y,
							e.z
						];
					} else {
						let n = d(this.camDist, 12, 105), r = d(.22 + this.camPitch, -.25, 1.22);
						O = [
							e.x - Math.sin(t) * Math.cos(r) * n,
							Math.max(4.5, e.y + Math.sin(r) * n),
							e.z - Math.cos(t) * Math.cos(r) * n
						], j = [
							e.x + Math.sin(t) * n * .85,
							e.y + Math.sin(e.pitch) * n * .32,
							e.z + Math.cos(t) * n * .85
						];
					}
				} else if (this.mode === `free`) {
					P = [this.freePos.x, this.freePos.z], O = [
						this.freePos.x,
						this.freePos.y,
						this.freePos.z
					];
					let e = d(this.freePos.pitch, -1.25, .9);
					j = [
						O[0] + Math.sin(this.freePos.yaw) * Math.cos(e) * 60,
						O[1] + Math.sin(e) * 60,
						O[2] + Math.cos(this.freePos.yaw) * Math.cos(e) * 60
					];
				} else if (this.mode === `turret`) {
					P = [w.x, w.z];
					let e = d(this.camPitch, -.05, 1.25), t = 1.65 + k * .18 + Math.abs(pv) * .03;
					O = [
						w.x - Math.sin(this.camYaw) * Math.cos(e) * t,
						4.65 - Math.sin(e) * .2,
						w.z - Math.cos(this.camYaw) * Math.cos(e) * t
					], j = [
						w.x + Math.sin(this.camYaw) * Math.cos(e) * 120,
						4.55 + Math.sin(e) * 120,
						w.z + Math.cos(this.camYaw) * Math.cos(e) * 120
					];
				} else if (this.mode === `observer`) {
					let e = this.obsAng + this.camYaw, t = d(this.obsRadius * (this.camDist / 190), 75, 420);
					O = [
						this.obsCenter[0] + Math.sin(e) * t,
						Math.max(25, this.obsHeight + this.camPitch * 80),
						this.obsCenter[2] + Math.cos(e) * t
					], j = this.obsCenter, P = [this.obsCenter[0], this.obsCenter[2]];
				} else {
					let e = G.yaw + this.camYaw, t = ce;
					if (P = [G.x, G.z], this.camMode === 1) {
						O = [
							G.x + Math.sin(G.yaw) * 3.5,
							G.y + 1,
							G.z + Math.cos(G.yaw) * 3.5
						];
						let t = G.pitch + this.camPitch;
						j = [
							O[0] + Math.sin(e) * Math.cos(t) * 50,
							O[1] + Math.sin(t) * 50,
							O[2] + Math.cos(e) * Math.cos(t) * 50
						];
					} else if (this.camMode === 2 && t) {
						let e = t.yaw + this.camYaw, n = this.camDist * 1.3;
						O = [
							t.x - Math.sin(e) * n,
							t.y + n * (.35 + this.camPitch),
							t.z - Math.cos(e) * n
						], j = [
							t.x,
							t.y,
							t.z
						];
					} else {
						let t = this.camDist, n = d(.36 + this.camPitch - G.pitch * .45, -.2, 1.3);
						O = [
							G.x - Math.sin(e) * Math.cos(n) * t,
							Math.max(5, G.y + Math.sin(n) * t),
							G.z - Math.cos(e) * Math.cos(n) * t
						], j = [
							G.x + Math.sin(e) * t * .9,
							G.y + t * .08 + Math.sin(G.pitch) * t * .5,
							G.z + Math.cos(e) * t * .9
						];
					}
					if (G.dead) {
						let e = ye || [
							G.x,
							G.y,
							G.z
						], t = G.yaw + this.camYaw, n = this.camDist * 3.2, r = [
							e[0] - Math.sin(t) * n,
							Math.max(20, e[1] + n * (.22 + this.camPitch * .5)),
							e[2] - Math.cos(t) * n
						];
						be = be ? be.map((e, t) => f(e, r[t], .1)) : r, O = be, j = [
							e[0],
							e[1] - 8,
							e[2]
						];
					} else be = null;
				}
				if (this.photoMode && _photoPreset > 0 && !_photoFree) {
					let base = this.mode === `drone` ? this.drone : this.mode === `intercept` ? G : this.mode === `character` ? (activeCar || r) : { x: this.obsCenter[0], y: 0, z: this.obsCenter[2], yaw: 0 };
					let by = (base.y || 0) + (this.mode === `character` ? 3.2 : 1), byaw = base.yaw || 0;
					_photoOrbitAng += .008;
					if (_photoPreset === 1) {
						O = [base.x + Math.sin(byaw) * 18, by + 3.5, base.z + Math.cos(byaw) * 18];
						j = [base.x, by, base.z];
					} else if (_photoPreset === 2) {
						O = [base.x + Math.sin(byaw + .65) * 14, Math.max(1.8, by - 1.2), base.z + Math.cos(byaw + .65) * 14];
						j = [base.x, by + 2.2, base.z];
					} else if (_photoPreset === 3) {
						O = [base.x - Math.sin(byaw + .4) * 58, by + 42, base.z - Math.cos(byaw + .4) * 58];
						j = [base.x, by, base.z];
					} else if (_photoPreset === 4) {
						O = [base.x + Math.sin(_photoOrbitAng) * 28, by + 9 + Math.sin(_photoOrbitAng * .7) * 4, base.z + Math.cos(_photoOrbitAng) * 28];
						j = [base.x, by, base.z];
					}
					P = [base.x, base.z];
				}
				if (_camCenterAnim && _camCenterAnim.mode === this.mode) {
					let _k = .18, _angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
					if (this.mode === `free`) {
						let _dy = _angDiff(_camCenterAnim.ty, this.freePos.yaw);
						this.freePos.yaw += _dy * _k;
						this.freePos.pitch = f(this.freePos.pitch, _camCenterAnim.tp, _k);
						Math.abs(_angDiff(_camCenterAnim.ty, this.freePos.yaw)) < .004 && Math.abs(this.freePos.pitch - _camCenterAnim.tp) < .004 && (_camCenterAnim = null);
					} else {
						let _dy = _angDiff(_camCenterAnim.ty, this.camYaw);
						this.camYaw += _dy * _k;
						this.camPitch = f(this.camPitch, _camCenterAnim.tp, _k);
						Math.abs(_angDiff(_camCenterAnim.ty, this.camYaw)) < .004 && Math.abs(this.camPitch - _camCenterAnim.tp) < .004 && (this.camYaw = _camCenterAnim.ty, this.camPitch = _camCenterAnim.tp, _camCenterAnim = null);
					}
				} else if (_camCenterAnim) _camCenterAnim = null;
				let _ck = `${this.mode}|${this.camMode}|${charCamMode}`;
				if (_lastCamKey && _lastCamKey !== _ck && this.mode !== `interior`) _camBlendT = .35;
				_lastCamKey = _ck;
				if (_camBlendT > 0 && _camEyeSmooth && _camLookSmooth && !G.dead) {
					_camBlendT = Math.max(0, _camBlendT - .016);
					let _bl = .18;
					_camEyeSmooth[0] = f(_camEyeSmooth[0], O[0], _bl), _camEyeSmooth[1] = f(_camEyeSmooth[1], O[1], _bl), _camEyeSmooth[2] = f(_camEyeSmooth[2], O[2], _bl);
					_camLookSmooth[0] = f(_camLookSmooth[0], j[0], _bl), _camLookSmooth[1] = f(_camLookSmooth[1], j[1], _bl), _camLookSmooth[2] = f(_camLookSmooth[2], j[2], _bl);
					O = [_camEyeSmooth[0], _camEyeSmooth[1], _camEyeSmooth[2]], j = [_camLookSmooth[0], _camLookSmooth[1], _camLookSmooth[2]];
				} else _camEyeSmooth = [O[0], O[1], O[2]], _camLookSmooth = [j[0], j[1], j[2]];
				let F = et * 2;
				F && (O = [
					O[0] + p(-F, F),
					O[1] + p(-F, F),
					O[2] + p(-F, F)
				]), n.update(P[0], P[1], o, n.chunks.size ? 1 : 36), e.camera(O, j, 1.08), e.setBlast(xe, Se), e.begin(D, Ee, !0), n.draw(g, _, y);
				let I = 0, R = y * y, re = O[0], ie = O[2];
				if (M.length) {
					let n = t.crater();
					for (let t = 0; t < M.length; t++) {
						let r = M[t];
						e.sphereInFrustum(r.x, .5, r.z, Math.min(13, r.r) + 2) && e.draw(n, e.modelInto(J, r.x, .02, r.z, r.yaw, 0, 0, Math.min(13, r.r)));
					}
				}
				if (A.debris3d && u.length) for (let n = 0; n < u.length; n++) {
					let r = u[n];
					if (!e.sphereInFrustum(r.x, r.y, r.z, 3)) continue;
					let i = r.life < 1.2 ? d(r.life / 1.2, 0, 1) : 1;
					e.draw(t.debrisChunk(r.variant), e.modelInto(bt, r.x, r.y, r.z, r.ry, r.rx, r.rz, r.scale * (.4 + .6 * i)));
				}
				if (this.mode === `character` && !activeCar && charCamMode !== 1 && r.draw(g), this.mode !== `intercept`) {
					let n = t.pusher(), r = t.rotor(), i = t.waypointPin(), _ct = _craftTint();
					for (let a = 0; a < z.length; a++) {
						let o = z[a];
						if (o.crashed || (o.wp && e.sphereInFrustum(o.wp[0], 14, o.wp[1], 18) && e.draw(i, e.modelInto(J, o.wp[0], .1, o.wp[1], Ee * .6, 0, 0, a === ee ? 1.15 : .72)), this.mode === `drone` && a === ee && this.camMode === 1) || !e.sphereInFrustum(o.x, o.y, o.z, 9 * o.T.size)) continue;
						let s = t.target(o.type);
						if (e.modelInto(J, o.x, o.y, o.z, o.yaw, o.pitch, o.roll, 2 * o.T.size), e.draw(s, J, _ct, !0), g && y > 0 && (o.x - re) ** 2 + (o.z - ie) ** 2 <= R) {
							let e = _t[I] || (_t[I] = {
								mesh: s,
								m: /* @__PURE__ */ new Float32Array(16)
							});
							e.mesh = s, e.m.set(J), I++;
						}
						if (hasPusher(o.type)) e.modelInto(mt, 0, .15, -3.4, 0, 0, Ee * 42, 1), e.draw(n, e.mulInto(J, mt, ht));
						else if (o.type === `bug` || o.type === `heavy`) {
							let n = o.type === `heavy` ? t.HEAVY_ROTOR : t.ROTOR, i = o.type === `heavy` ? 1.1 : .7;
							for (let t = 0; t < n.length; t++) e.modelInto(mt, n[t][0], .65, n[t][1], Ee * 40, 0, 0, i), e.draw(r, e.mulInto(J, mt, ht));
						}
					}
				}
				if (this.mode === `intercept`) {
					let n = t.rotor(), r = t.pusher();
					if (!G.dead && this.camMode !== 1) {
						let r = t.icpt(le);
						if (e.modelInto(J, G.x, G.y, G.z, G.yaw, G.pitch, G.roll, 1), e.draw(r, J), g && y > 0) {
							let e = _t[I] || (_t[I] = {
								mesh: r,
								m: /* @__PURE__ */ new Float32Array(16)
							});
							e.mesh = r, e.m.set(J), I++;
						}
						for (let r = 0; r < t.ROTOR.length; r++) e.modelInto(mt, t.ROTOR[r][0], .55, t.ROTOR[r][1], Ee * (38 + r) * (r % 2 ? 1 : -1), 0, 0, 1), e.draw(n, e.mulInto(J, mt, ht));
					}
					for (let i = 0; i < N.length; i++) {
						let a = N[i];
						if (!a.alive || !e.sphereInFrustum(a.x, a.y, a.z, 10 * a.T.size)) continue;
						let o = t.target(a.type);
						if (e.modelInto(J, a.x, a.y, a.z, a.yaw, a.pitch, a.roll, 2.1 * a.T.size), e.draw(o, J, _craftTint(), !0), g && y > 0 && (a.x - re) ** 2 + (a.z - ie) ** 2 <= R) {
							let e = _t[I] || (_t[I] = {
								mesh: o,
								m: /* @__PURE__ */ new Float32Array(16)
							});
							e.mesh = o, e.m.set(J), I++;
						}
						if (hasPusher(a.type)) e.modelInto(mt, 0, .15, -3.4, 0, 0, Ee * 40, 1), e.draw(r, e.mulInto(J, mt, ht));
						else if (a.type === `bug` || a.type === `heavy`) {
							let r = a.type === `heavy` ? t.HEAVY_ROTOR : t.ROTOR, i = a.type === `heavy` ? 1.1 : .7;
							for (let t = 0; t < r.length; t++) e.modelInto(mt, r[t][0], .65, r[t][1], Ee * 40, 0, 0, i), e.draw(n, e.mulInto(J, mt, ht));
						}
					}
				} else {
					let n = t.pusher(), r = t.rotor();
					for (let i = 0; i < L.length; i++) {
						let a = L[i], o = Math.cos(a.ang) * a.rad, s = Math.sin(a.ang) * a.rad, c = a.alt + Math.sin(a.wob) * 6;
						if (!e.sphereInFrustum(o, c, s, 10 * a.T.size)) continue;
						let l = a.speed >= 0 ? 1 : -1, u = Math.atan2(-Math.sin(a.ang) * l, Math.cos(a.ang) * l), d = t.target(a.type);
						if (e.modelInto(J, o, c, s, u, 0, l > 0 ? -.15 : .15, 2.2 * a.T.size), e.draw(d, J, _craftTint(), !0), g && y > 0 && (o - re) ** 2 + (s - ie) ** 2 <= R) {
							let e = _t[I] || (_t[I] = {
								mesh: d,
								m: /* @__PURE__ */ new Float32Array(16)
							});
							e.mesh = d, e.m.set(J), I++;
						}
						if (hasPusher(a.type)) e.modelInto(mt, 0, .15, -3.4, 0, 0, Ee * 38, 1), e.draw(n, e.mulInto(J, mt, ht));
						else if (a.type === `bug` || a.type === `heavy`) {
							let n = a.type === `heavy` ? t.HEAVY_ROTOR : t.ROTOR, i = a.type === `heavy` ? 1.1 : .7;
							for (let t = 0; t < n.length; t++) e.modelInto(mt, n[t][0], .65, n[t][1], Ee * 36, 0, 0, i), e.draw(r, e.mulInto(J, mt, ht));
						}
					}
				}
				if (this.mode !== `intercept` && A.winter && e.sphereInFrustum(0, 14, 0, 28)) {
					e.draw(t.christmasTree(), e.modelInto(J, 0, 0, 0, 0, 0, 0, 1));
					let gl = e.gl, tw = .72 + Math.sin(Ee * 4.2) * .28;
					gl.enable(gl.BLEND), gl.blendFunc(gl.SRC_ALPHA, gl.ONE), gl.depthMask(!1), e.setAlpha(tw), e.draw(t.treeLights(), e.modelInto(J, 0, 0, 0, 0, 0, 0, 1), [
						1,
						.96,
						.72,
						tw
					], !0), e.setAlpha(1), gl.depthMask(!0), gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA), gl.disable(gl.BLEND);
				}
				if (this.mode !== `intercept`) {
					let n = t.turretPickup(), r = t.turretMount(), bm = t.searchBeam();
					for (let t = 0; t < S.length; t++) {
						let i = S[t], a = this.mode === `turret` && t === C, o = a ? w.x : i.x, s = a ? w.z : i.z, c = a ? w.yaw : i.yaw, isD = (i.deadT || 0) > 0 || a && pDead > 0, _pkLow = !isD && (i.hp ?? i.maxHp ?? 10) <= (i.maxHp || 10) * .55, _pkT = isD ? [
							.12,
							.1,
							.09,
							.86
						] : i.hitFlash > .08 ? [
							1,
							.52,
							.18,
							Math.min(.62, i.hitFlash * .55)
						] : _pkLow ? [
							.22,
							.18,
							.15,
							.32
						] : null;
						if (!e.sphereInFrustum(o, 2.5, s, 9)) continue;
						e.draw(n, e.modelInto(J, o, isD ? -.18 : 0, s, c, isD ? .06 : 0, isD ? .14 : 0, 1), _pkT);
						let l = a ? d(this.camPitch, -.05, 1.25) : i.aimPitch, u = a ? this.camYaw : i.aimYaw;
						e.draw(r, e.modelInto(J, o, isD ? 3.25 : 3.65, s, u, l, 0, 1), _pkT);
						if (!isD && searchOn && (a || D.night > .35)) {
							let gl = e.gl, ba = a ? D.night > .35 ? .26 : .11 : .14;
							gl.enable(gl.BLEND), gl.blendFunc(gl.SRC_ALPHA, gl.ONE), gl.depthMask(!1), e.setAlpha(ba), e.draw(bm, e.modelInto(J, o, 3.95, s, u, l, 0, 1), [
								1,
								.96,
								.76,
								ba
							], !0), e.setAlpha(1), gl.depthMask(!0), gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA), gl.disable(gl.BLEND);
						}
					}
				}
				if (spawnedCars.length && this.mode !== `intercept`) for (let ci = 0; ci < spawnedCars.length; ci++) {
					let sc = spawnedCars[ci], _scLow = !sc.dead && (sc.hp ?? sc.maxHp ?? 8) <= (sc.maxHp || 8) * .55, _scT = sc.dead ? [
						.14,
						.12,
						.1,
						.86
					] : sc.hitFlash > .08 ? [
						1,
						.52,
						.18,
						Math.min(.62, sc.hitFlash * .55)
					] : _scLow ? [
						.22,
						.18,
						.15,
						.34
					] : null;
					e.sphereInFrustum(sc.x, 2, sc.z, 12) && e.draw(t.customCar(sc.model), e.modelInto(J, sc.x, sc.dead ? -.12 : 0, sc.z, sc.yaw, sc.dead ? .05 : 0, sc.dead ? .14 : 0, 1.65), _scT);
				}
				if (window.__mp && window.__mp.roomId && window.__mp.players && window.__mp.players.length) {
					let _mpl = document.getElementById(`mpLabels`), _vw = window.innerWidth, _vh = window.innerHeight, _html = ``;
					let _myId = window.__mp.userId;
					for (let pi = 0; pi < window.__mp.players.length; pi++) {
						let rp = window.__mp.players[pi];
						if (!rp || rp.userId === _myId) continue;
						if (rp.mode === `turret`) {
							e.sphereInFrustum(rp.x, 2.5, rp.z, 12) && (e.draw(t.turretPickup(), e.modelInto(J, rp.x, 0, rp.z, rp.yaw, 0, 0, 1), [.55, .85, 1, .95]), e.draw(t.turretMount(), e.modelInto(J, rp.x, 3.65, rp.z, rp.yaw, .15, 0, 1), [.55, .85, 1, .95]));
						} else if (rp.mode === `drone` || rp.mode === `intercept`) {
							e.sphereInFrustum(rp.x, rp.y, rp.z, 14) && e.draw(t.icpt(`p1`), e.modelInto(J, rp.x, rp.y, rp.z, rp.yaw, 0, 0, 2.2), [.35, .9, 1, .95]);
						} else if (rp.carModel) {
							e.sphereInFrustum(rp.x, 2, rp.z, 14) && e.draw(t.customCar(rp.carModel), e.modelInto(J, rp.x, 0, rp.z, rp.yaw, 0, 0, 1.65), [.65, .92, 1, .95]);
						} else {
							let rpm = t.characterParts(`soldier`);
							if (e.sphereInFrustum(rp.x, 2, rp.z, 10)) {
								let _rpB = window.__rpMat || (window.__rpMat = new Float32Array(16));
								e.modelInto(_rpB, rp.x, 2.2, rp.z, rp.yaw, 0, 0, 1.55);
								e.draw(rpm.torso, _rpB, [.45, .82, 1, .95]);
								e.draw(rpm.head, e.mulInto(J, e.modelInto(mt, 0, .48, 0, 0, 0, 0, 1), _rpB));
								e.draw(rpm.leg, e.mulInto(J, e.modelInto(mt, -.18, -.44, 0, 0, 0, 0, 1), _rpB));
								e.draw(rpm.leg, e.mulInto(J, e.modelInto(mt, .18, -.44, 0, 0, 0, 0, 1), _rpB));
							}
						}
						if (_mpl && typeof e.project === `function`) {
							let pr = e.project([rp.x, (rp.y || 0) + (rp.mode === `drone` || rp.mode === `intercept` ? 4 : 5.4), rp.z]);
							if (pr && pr.w > 0 && pr.x > 12 && pr.x < _vw - 12 && pr.y > 16 && pr.y < _vh - 16) {
								let ic = rp.mode === `turret` ? `🚙` : rp.mode === `drone` ? `🛸` : rp.mode === `intercept` ? `🎯` : rp.carModel ? `🚗` : `🪖`;
								let safeN = String(rp.displayName || `Гравець`).replace(/[&<>]/g, ``);
								_html += `<div class="mp-tag" style="transform:translate3d(${pr.x | 0}px,${pr.y | 0}px,0) translate(-50%,-100%)">${ic} ${safeN}</div>`;
							}
						}
					}
					_mpl && _mpl._lastHtml !== _html && (_mpl.innerHTML = _html, _mpl._lastHtml = _html);
				} else {
					let _mpl = document.getElementById(`mpLabels`);
					_mpl && _mpl._lastHtml && (_mpl.innerHTML = ``, _mpl._lastHtml = ``);
				}
				if (npcs.length && this.mode === `character`) {
					for (let ni = 0; ni < npcs.length; ni++) {
						let np = npcs[ni];
						if (!e.sphereInFrustum(np.x, 2, np.z, 10)) continue;
						let npM = t.characterParts(np.outfit || `soldier`);
						if (np.dead) e.draw(npM.torso, e.modelInto(J, np.x, .55, np.z, np.yaw, 1.5, 0, 1.55), [
							.22,
							.16,
							.14,
							.55
						]);
						else {
							let sw = np.moving ? Math.sin(np.walkT || 0) * .52 : 0, bob = np.moving ? Math.abs(Math.cos(np.walkT || 0)) * .08 : Math.sin(np.walkT || 0) * .02;
							e.modelInto(J, np.x, (1.35 + bob) * 1.65, np.z, np.yaw, 0, 0, 1.65);
							e.draw(npM.torso, J);
							e.draw(npM.head, e.mulInto(J, e.modelInto(mt, 0, .48, 0, 0, 0, 0, 1), ht));
							e.draw(npM.arm, e.mulInto(J, e.modelInto(mt, -.48, .36, 0, 0, -sw * .85, .06, 1), ht));
							e.draw(npM.arm, e.mulInto(J, e.modelInto(mt, .48, .36, 0, 0, sw * .85, -.06, 1), ht));
							e.draw(npM.leg, e.mulInto(J, e.modelInto(mt, -.18, -.44, 0, 0, sw, 0, 1), ht));
							e.draw(npM.leg, e.mulInto(J, e.modelInto(mt, .18, -.44, 0, 0, -sw, 0, 1), ht));
						}
					}
				}
				if (evHunters.length && this.mode === `drone`) {
					let im = t.icpt(`p1`);
					for (let hi = 0; hi < evHunters.length; hi++) {
						let ht = evHunters[hi];
						e.sphereInFrustum(ht.x, ht.y, ht.z, 14) && e.draw(im, e.modelInto(J, ht.x, ht.y, ht.z, ht.yaw, ht.pitch, ht.roll, 2.4));
					}
				}
				e.setAlpha(1);
				if (b.length) {
					let n = t.tracerBolt(), rk = t.rocketBolt();
					for (let t = 0; t < b.length; t++) {
						let r = b[t], i = Math.atan2(r.vx, r.vz), a = Math.atan2(r.vy, Math.hypot(r.vx, r.vz));
						e.draw(r.homing ? rk : n, e.modelInto(J, r.x, r.y, r.z, i, a, 0, r.homing ? 1.15 : 1));
					}
				}
				if (windowHits.length && this.mode !== `intercept`) {
					let _sw = t.shatterWin();
					for (let wi = 0; wi < windowHits.length; wi++) { let wh = windowHits[wi]; e.sphereInFrustum(wh.x, wh.y, wh.z, 4) && e.draw(_sw, e.modelInto(J, wh.x, wh.y, wh.z, wh.yaw, 0, 0, 1)); }
				}
				if (v.length) for (let n = 0; n < v.length; n++) {
					let r = v[n];
					e.sphereInFrustum(r.x, r.y, r.z, 12) && e.draw(t.target(r.type), e.modelInto(J, r.x, r.y, r.z, r.yaw, r.pitch, r.roll, r.grounded ? 1.48 : 1.6), r.grounded ? [.16, .15, .14, .88] : _craftTint(), !0);
				}
				if (I > 0) {
					e.beginShadows();
					for (let t = 0; t < I; t++) e.shadow(_t[t].mesh, _t[t].m, 1.5);
					e.endShadows();
				}
				if (e.drawSky(), h.length) {
					let n = t.shockRing(), r = e.gl;
					r.enable(r.BLEND), r.depthMask(!1);
					for (let t = 0; t < h.length; t++) {
						let r = h[t], i = d(r.t / r.life, 0, 1);
						e.setAlpha((1 - i) * r.tint[3]), e.draw(n, e.modelInto(J, r.x, .25 + i * 1.4, r.z, 0, 0, 0, r.r), r.tint, !0);
					}
					e.setAlpha(1), r.depthMask(!0), r.disable(r.BLEND);
				}
				let B = 0, ae = D.night ? .52 : 1;
				for (let e = 0; e < c.length; e++) {
					let t = c[e];
					if (t.delay > 0) continue;
					let n = t.t / t.life, r = t.c1[0] < .6 ? ae : 1, i = pt[B] || (pt[B] = {
						x: 0,
						y: 0,
						z: 0,
						s: 1,
						r: 1,
						g: 1,
						b: 1,
						a: 1
					});
					i.x = t.x, i.y = t.y, i.z = t.z, i.s = t.s, i.r = f(t.c0[0], t.c1[0], n) * r, i.g = f(t.c0[1], t.c1[1], n) * r, i.b = f(t.c0[2], t.c1[2], n) * r, i.a = t.a0 * (1 - n * n), B++;
				}
				for (let e = 0; e < l.length; e++) {
					let t = l[e], n = pt[B] || (pt[B] = {
						x: 0,
						y: 0,
						z: 0,
						s: 1,
						r: 1,
						g: 1,
						b: 1,
						a: 1
					});
					n.x = t.x, n.y = t.y, n.z = t.z, n.s = .65, n.r = .14, n.g = .12, n.b = .11, n.a = 1, B++;
				}
				e.particles(pt, B), ne.render(e, O), this.hud();
			},
			hud() {
				let t = yt.labels ||= g(`#labels`);
				if (!t) return;
				if (this.photoMode || this.mode === `interior`) {
					if (t.style.visibility !== `hidden` && (t.style.visibility = `hidden`), this.photoMode) return;
				} else t.style.visibility !== `visible` && (t.style.visibility = `visible`);
				let s = performance.now(), c = e.cv.clientWidth, l = e.cv.clientHeight;
				if (this.mode === `intercept`) for (let n = 0; n < N.length; n++) {
					let r = N[n], o = r === ce;
					if (!r.alive) {
						r.sx = null, r.label && r.label.style.display !== `none` && (r.label.style.display = `none`);
						continue;
					}
					let i = e.project([
						r.x,
						r.y + 5,
						r.z
					]);
					if (r.sx = null, i.w > 0 && i.x > 20 && i.x < c - 20 && i.y > 40 && i.y < l - 40 && (r.sx = i.x, r.sy = i.y), !o) {
						r.label && r.label.style.display !== `none` && (r.label.style.display = `none`);
						continue;
					}
					r.label || (r.label = document.createElement(`div`), r.label.style.left = `0px`, r.label.style.top = `0px`, r._lastTxt = ``, t.appendChild(r.label));
					let a = Math.round(Math.hypot(r.x - G.x, r.y - G.y, r.z - G.z)), s = a > 999 ? (a / 1e3).toFixed(1) + ` км` : a + ` м`, u = `${r.T.name} · ${s}`;
					if (r.sx != null) {
						r.label.className !== `tl cur` && (r.label.className = `tl cur`);
						r._lastTxt !== u && (r.label.textContent = u, r._lastTxt = u), r.label.style.display !== `block` && (r.label.style.display = `block`), r.label.style.transform = `translate3d(${i.x | 0}px,${i.y - 4 | 0}px,0) translate(-50%,-100%)`;
					} else {
						let e = i.side > 0;
						r.label.className !== `tl off` && (r.label.className = `tl off`);
						let t = (e ? `` : `◀ `) + u + (e ? ` ▶` : ``);
						r._lastTxt !== t && (r.label.textContent = t, r._lastTxt = t), r.label.style.display !== `block` && (r.label.style.display = `block`), r.label.style.transform = `translate3d(${(e ? c - 85 : 85) | 0}px,${l * .52 | 0}px,0) translate(-50%,-100%)`;
					}
				}
				else if (this.mode !== `interior` && (A.showLabels || this.mode === `character` && charScanOn)) {
					st && t.contains(st[0].el) || (t.textContent = ``, st = Array.from({ length: 14 }, () => {
						let e = document.createElement(`div`);
						e.className = `tl sky`, e.style.left = `0px`, e.style.top = `0px`, e.style.display = `none`;
						let n = document.createElement(`span`);
						n.className = `dot`;
						let r = document.createTextNode(``);
						return e.appendChild(n), e.appendChild(r), t.appendChild(e), {
							el: e,
							dot: n,
							txt: r,
							lastTxt: ``,
							lastCol: ``,
							vis: !1
						};
					}));
					let isSc = this.mode === `character` && charScanOn, n = this.mode === `character` ? r.x : this.mode === `drone` ? this.drone.x : this.mode === `free` ? this.freePos.x : this.obsCenter[0], i = this.mode === `character` ? r.z : this.mode === `drone` ? this.drone.z : this.mode === `free` ? this.freePos.z : this.obsCenter[2], a = 0, o = (e, t, n, r, i, o, s) => {
						let c = vt[a] || (vt[a] = {
							ax: 0,
							ay: 0,
							az: 0,
							name: ``,
							color: ``,
							d: 0,
							st: ``
						});
						c.ax = e, c.ay = t, c.az = n, c.name = r, c.color = i, c.d = o, c.st = s, a++;
					};
					for (let e = 0; e < z.length; e++) {
						let t = z[e];
						t.crashed || this.mode === `drone` && e === ee || o(t.x, t.y + 8, t.z, t.name, t.color, Math.hypot(t.x - n, t.z - i), Et(t));
					}
					for (let e = 0; e < L.length; e++) {
						let t = L[e], r = Math.cos(t.ang) * t.rad, a = Math.sin(t.ang) * t.rad;
						o(r, t.alt + Math.sin(t.wob) * 6 + 9, a, t.T.name, t.T.color, Math.hypot(r - n, a - i), isSc ? Math.round(t.alt) + `м` : ``);
					}
					if (isSc) for (let si = 0; si < S.length; si++) {
						let pk = S[si];
						(pk.deadT || 0) > 0 || o(pk.x, 8, pk.z, pk.name, `#38bdf8`, Math.hypot(pk.x - n, pk.z - i), `МВГ`);
					}
					vt.length = a, a > 1 && vt.sort((e, t) => e.d - t.d);
					let u = s - at >= 120;
					u && (at = s);
					let d = 0, f = Math.min(a, 14), _cls = isSc ? `tl scan` : `tl sky`;
					for (let t = 0; t < f; t++) {
						let n = vt[t], r = e.project([
							n.ax,
							n.ay,
							n.az
						]);
						if (r.w > 0 && r.x > 16 && r.x < c - 16 && r.y > 42 && r.y < l - 60) {
							let e = st[d++];
							if (e.el.className !== _cls && (e.el.className = _cls), e.vis ||= (e.el.style.display = `block`, !0), e.el.style.transform = `translate3d(${r.x | 0}px,${r.y | 0}px,0) translate(-50%,-100%)`, u || !e.lastTxt) {
								let t = `${n.name}${n.st ? ` (` + n.st + `)` : ``} · ${Math.round(n.d)} м`;
								e.lastTxt !== t && (e.txt.nodeValue = t, e.lastTxt = t), e.lastCol !== n.color && (e.dot.style.background = n.color, e.dot.style.color = n.color, e.lastCol = n.color);
							}
						} else if (isSc && t < 4) {
							let e = st[d++], right = r.side > 0, ex = right ? c - 74 : 74, ey = Math.max(76, Math.min(l - 86, r.w > 0 ? r.y : l * .45));
							if (e.el.className !== _cls && (e.el.className = _cls), e.vis ||= (e.el.style.display = `block`, !0), e.el.style.transform = `translate3d(${ex | 0}px,${ey | 0}px,0) translate(-50%,-50%)`, u || !e.lastTxt) {
								let t = (right ? `` : `◀ `) + `${n.name} · ${Math.round(n.d)}м` + (right ? ` ▶` : ``);
								e.lastTxt !== t && (e.txt.nodeValue = t, e.lastTxt = t), e.lastCol !== n.color && (e.dot.style.background = n.color, e.dot.style.color = n.color, e.lastCol = n.color);
							}
						}
					}
					for (let e = d; e < st.length; e++) {
						let t = st[e];
						t.vis &&= (t.el.style.display = `none`, !1);
					}
				} else if (st) for (let e = 0; e < st.length; e++) st[e].vis && (st[e].el.style.display = `none`, st[e].vis = !1);
				let _hudMs = this.autoLodLevel >= 2 ? 220 : 140;
				if (s - nt < _hudMs) return;
				nt = s;
				let _aliveN = 0;
				if (this.mode === `intercept`) for (let _i = 0; _i < N.length; _i++) N[_i].alive && _aliveN++;
				let _dmgP = 0;
				for (let _i = 0; _i < n.props.length; _i++) n.props[_i].damaged && _dmgP++;
				let f = (this.mode === `intercept` ? _aliveN : L.length + z.length) + n.objectCount() + M.length + u.length, p = yt.objCount ||= g(`#objCount`), m = yt.hud ||= g(`#hud`);
				if (p && (p.textContent = `${f} ⓘ`), m) { let _td = j.turretDown || 0, _samOk = A.samUnlocked || _td >= 50; if (_samOk && !A.samUnlocked) { A.samUnlocked = !0, P(), F.chime(), I([40, 25, 60]), this.banner(`🎉 Завдання виконано! Відкрито машину ПВО (Авто-ЗРК) у «Завдання»!`, 4200); } let _qb = g(`#questBtn`); _qb && _qb.classList.toggle(`done`, _samOk);
					if (this.mode === `interior`) {
						let e = i.currentDef(), t = i.currentRoom();
						m.innerHTML = `${e ? e.icon : `🏢`} <b>${e ? e.name : `Інтер’єр`}</b> · П${t ? t.floor : 1}<br>${t ? t.name : ``}${B ? ` · <span style="color:#4ade80">Вихід</span>` : ``}`;
					} else {
						if (this.mode === `intercept`) {
							let e = G.pitch > .12 ? ` ▲` : G.pitch < -.12 ? ` ▼` : ``, _stH = G.speed < 40 ? ` · <span style="color:#f87171">⬇ ЗВАЛЮВАННЯ</span>` : G.speed < 70 ? ` · <span style="color:#fbbf24">↓ ЗНИЖЕННЯ</span>` : ``;
							m.innerHTML = `<b>${K.name}</b> · ${Math.round(G.speed)} км/г · ${Math.round(G.y)} м${e}${_stH}<br>🔋${Math.ceil(G.batt / 60)}хв · 🎯 ${q}/${fe}`;
						} else if (this.mode === `drone`) {
							let e = this.drone, r = gn(e.x, e.z), i = e.wp ? ` · 📍${Math.round(Math.hypot(e.wp[0] - e.x, e.wp[1] - e.z))}м` : ``, _stD = e.speed < 40 ? ` · <span style="color:#f87171">⬇ ЗВАЛЮВАННЯ</span>` : e.speed < 70 ? ` · <span style="color:#fbbf24">↓ ЗНИЖЕННЯ</span>` : ``, a = [
								`Зад`,
								`FPV`,
								`Орб`
							][this.camMode] || `Зад`;
							m.innerHTML = evOn ? `<b style="color:${evFalling ? `#f87171` : `#fbbf24`}">❤ ${Math.max(0, Math.ceil(evHp))}%</b> · ⚔ ${evHunters.length} · ⏱ ${Math.floor(evTime)}с${e.y < 42 && !evFalling ? ` · <span style="color:#4ade80">СТЕЛС</span>` : evFalling ? ` · <span style="color:#f87171">ПАДІННЯ!</span>` : _stD}<br>${Math.round(e.speed)} км/г · ${Math.round(e.y)} м · ${_blastPower(e).toFixed(1)}x` : `<b style="color:${e.color}">${e.name}</b> · ${a}<br>${Math.round(e.speed)} км/г · ${Math.round(e.y)} м${_stD}${i}${r ? ` · ${r.icon}` : ``}`;
						} else if (this.mode === `character`) {
							let t = gn(activeCar ? activeCar.x : r.x, activeCar ? activeCar.z : r.z), cm = [
								`3-тє`,
								`1-е`,
								`Орб`
							][charCamMode], lk = charWeapon === `bazooka` && bazookaLockT > .05 ? ` · <span style="color:${bazookaLockT >= .7 ? `#4ade80` : `#facc15`}">${bazookaLockT >= .7 ? `🔒 ЗАХВАТ` : `⏳ Захват ${Math.round(bazookaLockT * 100)}%`}: ${bazookaLockName}</span>` : charAutoOn && charLockName ? ` · <span style="color:#4ade80">⌖ ${charLockName} ${charLockDist}м</span>` : charScanOn ? ` · <span style="color:#38bdf8">📡 ${L.length + z.length}</span>` : ``, hpS = charHp < 100 || npcs.some((n) => !n.dead) ? ` · <span style="color:${charHp < 40 ? `#f87171` : `#fbbf24`}">❤ ${Math.max(0, Math.round(charHp))}%</span>` : ``;
							m.innerHTML = activeCar ? `<b>🚗 ${activeCar.name}</b> · ${Math.round(Math.abs(activeCar.speed) * 2.8)} км/г${activeCar.model === `sam` ? ` · <span style="color:#4ade80">🚀 ${samCd <= .2 ? `ГОТОВО` : Math.ceil(samCd) + `с`}</span>` : ``} · ${cm}${hpS}` : `<b>${charRole === `soldier` ? `Воєнний (МВГ)` : charRole === `operator` ? `Оператор` : `Людина`}</b> · ${cm}${hpS}${lk}${t ? `<br>${t.icon} ${t.name}` : ``}`;
						} else if (this.mode === `turret`) {
							let e = Math.round(D);
							m.innerHTML = `<b>МВГ · Пікап</b> · Цілей: ${L.length}<br>Нагрів: ${O ? `<span style="color:#f87171">ПЕРЕГРІВ</span>` : e + `%`} · 🎯 ${j.down} (${j.score})`;
						} else if (this.mode === `free`) {
							let e = gn(this.freePos.x, this.freePos.z);
							m.innerHTML = `<b>Камера</b> · ${Math.round(this.freePos.y)} м${e ? `<br>${e.icon} ${e.name}` : ``}`;
						} else {
							let e = gn(this.obsCenter[0], this.obsCenter[2]);
							m.innerHTML = `<b>Спостерігач</b>${e ? `<br>${e.icon} ${e.name}` : ``}`;
						}
						(function() {
							let e = yt.mini ||= g(`#mini`);
							if (!e) return;
							let t = ot ||= e.getContext(`2d`);
							if (!t) return;
							let i = e.width, s = e.height;
							if (t.setTransform(1, 0, 0, 1, 0, 0), Y.mode === `intercept`) {
								let e = i / 1360, n = ue.mx - G.x / 1e3, r = ue.my - G.z / 1e3;
								t.fillStyle = `#0f172a`, t.fillRect(0, 0, i, s), t.setTransform(e, 0, 0, e, 0, 0), o.draw(t, e, {}), t.setTransform(1, 0, 0, 1, 0, 0);
								for (let n of a.list) n.engaged || (t.fillStyle = y[n.type].color, t.fillRect(n.x * e - 2, n.y * e - 2, 4, 4));
								for (let n of N) if (n.alive) {
									let r = ue.mx - n.x / 1e3, i = ue.my - n.z / 1e3;
									t.fillStyle = n.fast ? `#fff` : `#fb7185`, t.beginPath(), t.arc(r * e, i * e, 3.5, 0, 7), t.fill();
								}
								H(t, `icpt`, n * e, r * e, 10, `#38bdf8`, -G.yaw);
								return;
							}
							let c = Y.mode === `character` ? r.x : Y.mode === `drone` ? Y.drone.x : Y.mode === `free` ? Y.freePos.x : Y.obsCenter[0], l = Y.mode === `character` ? r.z : Y.mode === `drone` ? Y.drone.z : Y.mode === `free` ? Y.freePos.z : Y.obsCenter[2], u = [
								.095,
								.145,
								.24
							][Ce], d = (e) => i / 2 - (e - c) * u, f = (e) => s / 2 - (e - l) * u;
							t.fillStyle = `#12221a`, t.fillRect(0, 0, i, s), t.strokeStyle = `rgba(255,255,255,0.07)`, t.lineWidth = 1;
							for (let e = -2; e <= 2; e++) t.beginPath(), t.moveTo(i / 2 + e * 40, 0), t.lineTo(i / 2 + e * 40, s), t.stroke(), t.beginPath(), t.moveTo(0, s / 2 + e * 35), t.lineTo(i, s / 2 + e * 35), t.stroke();
							let p = n.riverK(c + n.OX);
							t.strokeStyle = `#38bdf8`, t.lineWidth = Math.max(2, 54 * u), t.beginPath();
							for (let e = -750; e <= 750; e += 100) {
								let r = d(n.riverX(p, l + n.OZ + e) - n.OX), i = f(l + e);
								e === -750 ? t.moveTo(r, i) : t.lineTo(r, i);
							}
							t.stroke();
							let m = n.roadK(l + n.OZ);
							t.strokeStyle = `#64748b`, t.lineWidth = Math.max(1.8, 17 * u), t.beginPath();
							for (let e = -950; e <= 950; e += 120) {
								let r = d(c + e), i = f(n.roadZ(m, c + n.OX + e) - n.OZ);
								e === -950 ? t.moveTo(r, i) : t.lineTo(r, i);
							}
							t.stroke();
							let h = n.railK(l + n.OZ), _ = f(n.railZ(h) - n.OZ);
							_ > -10 && _ < s + 10 && (t.strokeStyle = `#d97706`, t.lineWidth = 2, t.setLineDash([4, 3]), t.beginPath(), t.moveTo(0, _), t.lineTo(i, _), t.stroke(), t.setLineDash([]));
							for (let e of M) t.fillStyle = `#3f2e1f`, t.beginPath(), t.arc(d(e.x), f(e.z), Math.max(2.5, e.r * u), 0, 7), t.fill(), t.strokeStyle = `#a16207`, t.lineWidth = 1, t.stroke();
							for (let e of n.landmarks) {
								let n = d(e.x), r = f(e.z);
								n < -12 || n > i + 12 || r < -12 || r > s + 12 || (t.fillStyle = e.type === `lake` ? `#38bdf8` : e.type === `city` ? `#cbd5e1` : e.type === `power` ? `#f59e0b` : e.type === `hospital` ? `#ef4444` : e.type === `arena` ? `#fb7185` : `#34d399`, t.beginPath(), t.arc(n, r, 4.5, 0, 7), t.fill());
							}
							for (let e of n.props) t.fillStyle = e.damaged ? `#ef4444` : `#fbbf24`, t.fillRect(d(e.x) - 2.5, f(e.z) - 2.5, 5, 5);
							t.fillStyle = `#e2e8f0`;
							for (let e of n.vehicles) t.fillRect(d(e.x - n.OX) - 1.5, f(n.roadZ(e.rk, e.x) - n.OZ) - 1.5, 3, 3);
							t.fillStyle = `#fb923c`;
							for (let e of n.trains) t.fillRect(d(e.x - n.OX) - 4, f(n.railZ(e.tk) - n.OZ) - 2, 8, 4);
							for (let e of L) t.fillStyle = e.T.color, t.beginPath(), t.arc(d(Math.cos(e.ang) * e.rad), f(Math.sin(e.ang) * e.rad), 2.4, 0, 7), t.fill();
							z.forEach((e, n) => {
								let r = d(e.x), i = f(e.z);
								if (e.wp) {
									let n = d(e.wp[0]), a = f(e.wp[1]);
									t.strokeStyle = e.color, t.lineWidth = 1.4, t.setLineDash([3, 3]), t.beginPath(), t.moveTo(r, i), t.lineTo(n, a), t.stroke(), t.setLineDash([]), t.fillStyle = e.color, t.beginPath(), t.arc(n, a, 3.2, 0, 7), t.fill();
								}
								(Y.mode !== `drone` || n !== ee) && (t.fillStyle = e.crashed ? `#ef4444` : e.color, t.beginPath(), t.arc(r, i, 4.2, 0, 7), t.fill(), t.strokeStyle = `#0b0f17`, t.lineWidth = 1, t.stroke(), t.strokeStyle = e.color, t.lineWidth = 1.4, t.beginPath(), t.moveTo(r, i), t.lineTo(r - Math.sin(e.yaw) * 10, i - Math.cos(e.yaw) * 10), t.stroke());
							}), Y.mode === `drone` && Y.wpPickMode && (t.strokeStyle = `#38bdf8`, t.lineWidth = 3, t.strokeRect(1.5, 1.5, i - 3, s - 3));
							let v = Y.mode === `drone` ? Y.drone.color : `#38bdf8`;
							t.fillStyle = v, t.beginPath(), t.arc(i / 2, s / 2, 5.5, 0, 7), t.fill(), t.strokeStyle = `#fff`, t.lineWidth = 1.5, t.stroke();
							let b = Y.mode === `character` ? r.yaw : Y.mode === `drone` ? Y.drone.yaw : Y.mode === `free` ? Y.freePos.yaw : Y.obsAng + Math.PI;
							t.strokeStyle = v, t.lineWidth = 2.5, t.beginPath(), t.moveTo(i / 2, s / 2), t.lineTo(i / 2 - Math.sin(b) * 16, s / 2 - Math.cos(b) * 16), t.stroke();
						})();
					}
				}
			},
			stop() {
				if (!this.on) return;
				this.on = !1, this.photoMode = !1, this.wpPickMode = !1, T = !1, D = 0, O = !1, b = [], windowHits = [], charAutoOn = !1, charScanOn = !1, charLockName = ``, pistolOut = !1, charFireHeld = !1, _carPedals.g = _carPedals.b = _carPedals.l = _carPedals.r = 0, activeCar = null, nearCar = null, evOn = !1, evFalling = !1, evOver = !1, evRespawnT = 0, evHunters.length = 0, evFlares.length = 0, Te = ``, ie = null, B = !1, ae = ``, ct = !1, lt = null, this.benchActive = !1, F.motorOff(), F.setRain(!1), F.setWind(0);
				for (let e of N) e.alive && e.t && (e.t.engaged = !1);
				let e = yt.labels || g(`#labels`);
				e && (e.textContent = ``, e.style.visibility = ``), st = null, at = 0;
				let _mpl = g(`#mpLabels`); _mpl && (_mpl.innerHTML = ``, _mpl._lastHtml = ``);
				let t = g(`#banner`);
				t && (t.textContent = ``), g(`#game`)?.classList.remove(`photo`), n.clear();
			},
			runBenchmark(e, t) {
				this.on && this.mode !== `intercept` || this.enterWorld(`character`), ct || (ct = !0, this.benchActive = !0, lt = {
					t: 0,
					dur: 6.4,
					prevMode: this.mode,
					prevX: r.x,
					prevZ: r.z,
					prevYaw: this.camYaw,
					prevPitch: this.camPitch,
					prevDist: this.camDist,
					stageIdx: -1,
					dts: [],
					dcs: [],
					onProgress: e,
					onDone: t
				}, e(0, `Підготовка сцени...`));
			},
			get charCamMode() {
				return charCamMode;
			},
			getDrawCalls: () => e.getDrawCalls()
		};
		function tn() {
			let e = z[ee];
			e && (e.camYaw = Y.camYaw, e.camPitch = Y.camPitch, e.camDist = Y.camDist, e.camMode = Y.camMode);
		}
		function nn(e, t, n, r, i, a, o, s) {
			if (l.length >= (A.maxFps ? 26 : 64)) return;
			let c = dt.pop() || {
				x: 0,
				y: 0,
				z: 0,
				vx: 0,
				vy: 0,
				vz: 0,
				life: 0,
				burn: !1
			};
			c.x = e, c.y = t, c.z = n, c.vx = r, c.vy = i, c.vz = a, c.life = o, c.burn = s, l.push(c);
		}
		function rn(e, t, n, r, i, a) {
			if (!A.debris3d) return;
			let o = A.maxFps ? 24 : 56;
			for (let s = 0; s < r && u.length < o; s++) {
				let r = xt(p(i * .45, i)), o = ft.pop() || {
					x: 0,
					y: 0,
					z: 0,
					vx: 0,
					vy: 0,
					vz: 0,
					rx: 0,
					ry: 0,
					rz: 0,
					ax: 0,
					ay: 0,
					az: 0,
					scale: 1,
					life: 1,
					maxLife: 1,
					variant: 0,
					settled: !1
				};
				o.x = e + p(-2.2, 2.2), o.y = Math.max(1.4, t + p(-1.5, 2.2)), o.z = n + p(-2.2, 2.2), o.vx = r[0], o.vy = Math.abs(r[1]) + p(6, 15), o.vz = r[2], o.rx = p(0, 6.28), o.ry = p(0, 6.28), o.rz = p(0, 6.28), o.ax = p(-7, 7), o.ay = p(-7, 7), o.az = p(-7, 7), o.scale = a * p(.65, 1.35), o.life = p(4.5, 7.2), o.maxLife = o.life, o.variant = s % 3, o.settled = !1, u.push(o);
			}
		}
		function an(e) {
			let t = A.maxFps ? 3 : Math.min(3, Math.max(0, A.quality)), r = n.QUAL[t] && n.QUAL[t].maxParts || 280, i = Y.autoLodLevel ? Math.max(80, Math.round(r * (Y.autoLodLevel === 1 ? .68 : .45))) : r;
			if (c.length >= i) return;
			let a = ut.pop() || {
				x: 0,
				y: 0,
				z: 0,
				vx: 0,
				vy: 0,
				vz: 0,
				s: 1,
				grow: 0,
				drag: .5,
				g: 0,
				t: 0,
				life: 1,
				delay: 0,
				a0: 1,
				c0: [
					1,
					1,
					1
				],
				c1: [
					1,
					1,
					1
				]
			};
			a.x = e.x, a.y = e.y, a.z = e.z, a.vx = e.vx || 0, a.vy = e.vy || 0, a.vz = e.vz || 0, a.s = e.s ?? 1, a.grow = e.grow || 0, a.drag = e.drag ?? .5, a.g = e.g || 0, a.t = 0, a.life = e.life || 1, a.delay = e.delay || 0, a.a0 = e.a0 ?? 1, a.c0 = e.c0 || [
				1,
				1,
				1
			], a.c1 = e.c1 || a.c0, c.push(a);
		}
		function _blowVeh(vh, vx, vz) {
			if (!vh || vh.dead) return;
			let _rk = n.roadZ(vh.rk, vh.x), _sl = (n.roadZ(vh.rk, vh.x + 4) - _rk) * .25;
			vh.dead = !0, vh.deadT = 0, vh.wreckX = vx, vh.wreckZ = vz, vh.wreckYaw = vh.dir > 0 ? Math.atan2(1, _sl) : Math.atan2(-1, -_sl), vh.smokeT = 0;
			let _lb = vh.kind === `bus` ? `Автобус` : vh.kind === `truck` ? `Вантажівку` : vh.kind === `van` ? `Фургон` : `Машину`;
			_inVehBoom = !0;
			on(vx, 3.2, vz, .95);
			_inVehBoom = !1;
			sn(vx, vz, 6.5), h.push({
				x: vx,
				z: vz,
				r: 1.8,
				maxR: 16,
				t: 0,
				life: .55,
				tint: [
					1,
					.68,
					.24,
					.75
				]
			}), Y.banner(`💥 ${_lb} підбито!`, 1800);
		}
		function _damageSpawnedCar(sc, dmg = 1, hx, hy, hz, byBlast = !1) {
			if (!sc || sc.dead || sc.isTcc || sc.model === `tcc`) return !1;
			let maxHp = sc.maxHp || 8;
			sc.hp = Math.max(0, (sc.hp ?? maxHp) - dmg);
			sc.hitFlash = 1;
			let sx = hx != null ? hx : sc.x, sy = hy != null ? hy : 2.2, sz = hz != null ? hz : sc.z;
			an({ x: sx, y: sy, z: sz, s: 1.0, grow: 1.4, life: .22, a0: .9, c0: [1, .88, .35], c1: [.9, .35, .08] });
			F.tone(360, 130, .08, `square`, .05);
			if (sc.hp <= 0) {
				sc.dead = !0, sc.speed = 0, sc.smokeT = 0;
				if (!byBlast) {
					_inVehBoom = !0;
					on(sc.x, 3, sc.z, 1.25, !0);
					_inVehBoom = !1;
				}
				sn(sc.x, sc.z, 7), h.push({ x: sc.x, z: sc.z, r: 2, maxR: 20, t: 0, life: .6, tint: [1, .58, .2, .82] });
				_.push({ x: sc.x, z: sc.z, t: 16 });
				activeCar === sc && (r.x = sc.x + 4.2, r.z = sc.z, activeCar = null, Y.camDist = 18);
				nearCar === sc && (nearCar = null);
				Y.syncControls(), Y.banner(`💥 ${sc.name} підбито!`, 2200), I([60, 25, 90]);
			} else if (!byBlast) {
				Y.banner(`🎯 ${sc.name}: ${sc.hp}/${maxHp} HP`, 1100);
			}
			return !0;
		}
		function _damagePickup(_si, dmg = 1, hx, hy, hz, byBlast = !1) {
			let _s = S[_si];
			if (!_s || (_s.deadT || 0) > 0) return !1;
			let maxHp = _s.maxHp || 10;
			_s.hp = Math.max(0, (_s.hp ?? maxHp) - dmg);
			_s.hitFlash = 1;
			let _act = Y.mode === `turret` && _si === C, _px = _act ? w.x : _s.x, _pz = _act ? w.z : _s.z;
			let sx = hx != null ? hx : _px, sy = hy != null ? hy : 2.6, sz = hz != null ? hz : _pz;
			an({ x: sx, y: sy, z: sz, s: 1.0, grow: 1.4, life: .22, a0: .9, c0: [1, .88, .35], c1: [.9, .35, .08] });
			F.tone(360, 130, .08, `square`, .05);
			if (_s.hp <= 0) {
				_s.deadT = 20, _s.smokeT = 0;
				_act && (pDead = 20, pv = 0, T = !1, et = Math.max(et, 1.1));
				if (!byBlast) {
					_inVehBoom = !0;
					on(_px, 3.2, _pz, 1.05, !0);
					_inVehBoom = !1;
				}
				sn(_px, _pz, 7), h.push({
					x: _px,
					z: _pz,
					r: 2,
					maxR: 18,
					t: 0,
					life: .6,
					tint: [
						1,
						.58,
						.2,
						.8
					]
				}), Y.banner(_act ? `💥 Пікап МВГ підбито! Відновиться через 20 с` : `💥 ${_s.name} підбито! Відновиться через 20 с`, 2400), I([
					70,
					30,
					100
				]);
			} else if (!byBlast) {
				Y.banner(`🎯 ${_s.name}: ${_s.hp}/${maxHp} HP`, 1100);
			}
			return !0;
		}
		function _checkVehBlast(bx, by, bz, rad) {
			if (by > 28) return;
			if (n.vehicles) for (let vh of n.vehicles) {
				if (vh.dead) continue;
				let vx = vh.x - n.OX, vz = n.roadZ(vh.rk, vh.x) + (vh.dir > 0 ? 3.2 : -3.2) - n.OZ;
				Math.hypot(vx - bx, vz - bz) < rad && _blowVeh(vh, vx, vz);
			}
			for (let sc of spawnedCars) {
				if (sc.dead) continue;
				let dist = Math.hypot(sc.x - bx, sc.z - bz);
				if (dist < rad) {
					let dmg = Math.max(4, Math.round(14 * (1 - dist / Math.max(1, rad))));
					_damageSpawnedCar(sc, dmg, sc.x, 2.5, sc.z, !0);
				}
			}
		}
		function _checkPickupBlast(bx, by, bz, rad) {
			if (by > 26) return;
			for (let _si = 0; _si < S.length; _si++) {
				let _s = S[_si];
				if ((_s.deadT || 0) > 0) continue;
				let _act = Y.mode === `turret` && _si === C, _px = _act ? w.x : _s.x, _pz = _act ? w.z : _s.z;
				let dist = Math.hypot(_px - bx, _pz - bz);
				if (dist < rad) {
					let dmg = Math.max(4, Math.round(12 * (1 - dist / Math.max(1, rad))));
					_damagePickup(_si, dmg, _px, 2.8, _pz, !0);
				}
			}
		}
		function on(e, t, n, i = 1, _skipBldBlast = !1) {
			let a = A.maxFps ? 3 : Math.min(3, Math.max(0, A.quality)), _fxM = A.fxQual === 0 ? .55 : A.fxQual === 2 ? 1.3 : 1, o = (a === 3 ? .36 : a === 0 || Y.autoLodLevel === 2 ? .55 : 1) * _fxM;
			an({
				x: e,
				y: t,
				z: n,
				s: 14 * i,
				grow: 110 * i,
				life: .18,
				c0: [
					1,
					1,
					.85
				],
				c1: [
					1,
					.8,
					.3
				]
			});
			for (let r = 0; r < 30 * o; r++) {
				let r = xt(p(5, 34) * i);
				an({
					x: e,
					y: t,
					z: n,
					vx: r[0],
					vy: r[1],
					vz: r[2],
					s: p(2.5, 6) * i,
					grow: 7 * i,
					drag: 2.4,
					life: p(.4, 1.1),
					c0: [
						1,
						.94,
						.25
					],
					c1: [
						.95,
						.3,
						.05
					]
				});
			}
			for (let r = 0; r < 24 * o; r++) {
				let r = xt(p(3, 20) * i);
				an({
					x: e + r[0] * .3,
					y: t + r[1] * .3,
					z: n + r[2] * .3,
					vx: r[0],
					vy: r[1] + 4,
					vz: r[2],
					s: p(2.5, 4.5) * i,
					grow: 2.4 * i,
					drag: 1.7,
					life: p(2, 4),
					a0: .88,
					c0: [
						.24,
						.22,
						.2
					],
					c1: [
						.36,
						.36,
						.36
					],
					delay: p(.08, .38)
				});
			}
			for (let r = 0; r < 10 * o; r++) {
				let i = xt(p(22, 62));
				nn(e, t, n, i[0], Math.abs(i[1]), i[2], 5.2, r < 4);
			}
			let s = Y.mode === `character` ? r : Y.mode === `free` ? Y.freePos : G, c = Math.hypot(e - s.x, t - (s.y || 0), n - s.z);
			xe = [
				e,
				t,
				n
			], Se = Math.max(Se, d(1.35 * i, .9, 1.9)), et = Math.max(et, d(1.4 - c / 180, 0, 1.2) * i);
			let l = g(`#flash`);
			l && (l.style.transition = `none`, l.style.opacity = String(d(.85 - c / 150, 0, .65)), requestAnimationFrame(() => {
				l.style.transition = `opacity .48s`, l.style.opacity = `0`;
			})), F.boomAt(e - s.x, n - s.z, Y.camYaw || 0, d(1.1 - c / 520, .2, 1)), I([
				55,
				25,
				95
			]);
			!_inVehBoom && Y.mode !== `intercept` && (_checkVehBlast(e, t, n, 14 * i), _checkPickupBlast(e, t, n, 11 * i), !_skipBldBlast && _checkBldBlast(e, t, n, Math.min(9.5, 5.5 * i)));
		}
		function _checkBldBlast(bx, by, bz, rad) {
			if (!n.destroyColsAt) return;
			n.destroyColsAt(bx, by, bz, rad);
		}
		function sn(e, t, n = 9.5) {
			M.push({
				x: e,
				z: t,
				r: n,
				yaw: p(0, 6.283)
			}), M.length > 24 && M.shift();
		}
		function cn(e, t, _dmg = 1, _hx, _hy, _hz, _hr) {
			if (!e.tiers || !e.tiers[t]) return 0;
			if (n.isCutoutProp && n.isCutoutProp(e)) {
				let _iy = _hy != null ? _hy : t * 5.2 + 2.6;
				let _rad = _hr != null ? _hr : (_dmg >= 3 ? 6.2 : _dmg >= 2 ? 4.6 : 3.4);
				return Y.damageProp(e, 0, _dmg >= 2, _hx != null ? _hx : e.x, _iy, _hz != null ? _hz : e.z, _rad);
			}
			let r = e.tiers[t];
			if (r.collapsed) return 0;
			r.hp = Math.max(0, r.hp - _dmg), r.flash = 1;
			let i = t * 5.2 + 2.6, a = A.maxFps ? 10 : 20;
			for (let t = 0; t < a; t++) {
				let t = xt(p(6, 20));
				an({
					x: e.x + p(-6, 6),
					y: i + p(-1.5, 2.5),
					z: e.z + p(-5, 5),
					vx: t[0],
					vy: Math.abs(t[1]) + 4,
					vz: t[2],
					s: p(2.2, 4.4),
					grow: 3.4,
					drag: 1.5,
					life: p(1.5, 3),
					a0: .85,
					c0: [
						.76,
						.72,
						.66
					],
					c1: [
						.34,
						.32,
						.3
					]
				});
			}
			if (rn(e.x, i, e.z, A.maxFps ? 7 : 15, p(12, 26), 1.05), h.push({
				x: e.x,
				z: e.z,
				r: 3,
				maxR: 28,
				t: 0,
				life: .7,
				tint: [
					.94,
					.74,
					.44,
					.82
				]
			}), et = Math.max(et, .45), F.boom(.65), I(60), r.hp <= 0) {
				r.collapsed = !0, r.collapseT = .02, r.shiftX = p(-2.4, 2.4), r.shiftZ = p(-2, 2), _.push({
					x: e.x + p(-3, 3),
					z: e.z + p(-3, 3),
					t: 18
				}), sn(e.x, e.z, 10.5);
				for (let n = t + 1; n < e.tiers.length; n++) {
					let t = e.tiers[n];
					t.collapsed || (t.hp = Math.max(1, t.hp - 1), t.tilt += .08 * r.tiltDir, t.flash = .75);
				}
				return e.hp = e.tiers.reduce((e, t) => e + (t.collapsed ? 0 : t.hp), 0), e.tiers.every((e) => e.collapsed) && (e.damaged = !0), 2;
			}
			return e.hp = e.tiers.reduce((e, t) => e + (t.collapsed ? 0 : t.hp), 0), 1;
		}
		function ln(e) {
			e.alive = !1, ye = [
				e.x,
				e.y,
				e.z
			], on(e.x, e.y, e.z, 1.15 * e.T.size), q++, me += e.T.score, j.score += e.T.score, j.down++, P(), window.__mp?.roomId && window.AndroidBridge?.mpAddSharedHit && window.AndroidBridge.mpAddSharedHit(e.T.score, 1), a.remove(e.t), v.push({
				x: e.x,
				y: e.y,
				z: e.z,
				vx: Math.sin(e.yaw) * e.v * .42,
				vy: p(2, 6),
				vz: Math.cos(e.yaw) * e.v * .42,
				pitch: -.2,
				roll: 0,
				yaw: e.yaw,
				spinP: p(2.2, 4.4),
				spinR: p(4, 8.2),
				smokeT: 0,
				age: 0,
				type: e.type
			}), ce === e && (ce = un(e) || e);
		}
		let un = (e) => N.filter((e) => e.alive).sort((t, n) => Math.hypot(t.x - e.x, t.y - (e.y || 0), t.z - e.z) - Math.hypot(n.x - e.x, n.y - (e.y || 0), n.z - e.z))[0] || null;
		function dn(e) {
			N.filter((e) => e.alive).length ? de ? (he = 2.2, Y.banner(e || `Збито ${q} з ${fe} · новий перехоплювач`)) : fn(e || `Влучання!`, `Залишились цілі.`, !e) : fn(q < fe ? `Виліт завершено` : de ? `Хвилю завершено!` : `Ціль нейтралізовано!`, `Збито ${q} з ${fe}.`, !0);
		}
		function fn(e, t, n) {
			_e || (_e = {
				title: e,
				text: t,
				win: n
			}, ve = 1.6);
		}
		function pn() {
			_e = null, he = 0, Y.setBoost(!1), pe++;
			let e = g(`#result`);
			if (e && (e.style.display = `none`), !(ce = un(G))) return;
			let t = ce, n = t.fast ? -700 : 180;
			Object.assign(G, {
				x: t.x - Math.sin(t.yaw) * n,
				z: t.z - Math.cos(t.yaw) * n,
				y: Math.max(55, t.y - 15),
				yaw: t.yaw + (t.fast ? Math.PI : 0),
				pitch: 0,
				roll: 0,
				stallVy: 0,
				dead: !1,
				batt: K.battery * 60,
				speed: 0,
				want: 0
			}), t.fast && (G.yaw = Math.atan2(t.x - G.x, t.z - G.z)), Y.setAuto(!1), en(0, K.max, 0), Y.spdLabel(), F.motorOn();
		}
		function mn(e = !1) {
			if (!A.autoAirspace) {
				let _man = L.filter((x) => x.isManual).slice(-16);
				if (e || L.length !== _man.length || Te !== `manual`) {
					L = _man, Te = `manual`, Y.ambientSky = L;
				}
				return;
			}
			let t = a.list.slice(0, 30), n = t.length ? t.map((e) => e.id + `:` + e.type).join(`,`) : `default`;
			if (e || n !== Te) {
				let _man = L.filter((x) => x.isManual).slice(-16);
				if (Te = n, t.length) {
					let e = new Map(L.map((e) => [e.id, e]));
					L = t.map((n, r) => {
						let i = e.get(n.id);
						if (i) return i.engaged = !!n.engaged, i;
						let a = y[n.type] || y.komar, o = 180 + r % 5 * 95 + (a.cat === `fast` ? 85 : 0);
						return {
							id: n.id,
							type: n.type,
							T: a,
							engaged: !!n.engaged,
							isLive: !0,
							rad: o,
							ang: r / t.length * Math.PI * 2 + p(-.15, .15),
							speed: (.07 + a.speed / 2400) * (r % 2 ? 1 : -1),
							alt: d(a.alt * .72 + r % 4 * 24, 65, 290),
							wob: p(0, 6.28),
							lastTrail: 0
						};
					});
				} else L = [];
				for (let x of _man) L.push(x);
				Y.ambientSky = L;
			}
		}
		function hn(e, t) {
			if (!A.autoAirspace) return;
			for (let r = 0; r < z.length; r++) {
				if (r === t) continue;
				let i = z[r];
				if (i.bounceT > 0 && (i.bounceT -= e), i.crashed) {
					i.crashT -= e, i.crashT <= 0 && (i.crashed = !1, i.y = Math.max(78, Math.min(165, i.T.alt * .72)), i.pitch = -.04, i.x = i.orbitCx + Math.cos(i.orbitAng) * i.orbitRad, i.z = i.orbitCz + Math.sin(i.orbitAng) * i.orbitRad);
					continue;
				}
				let a = i.type === `jet` || i.type === `arrow` || i.type === `comet` || i.type === `sprint`, o, s, c = d(i.T.alt * .68 + r % 4 * 14, 65, 200);
				i.wp ? (o = i.wp[0], s = i.wp[1], Math.hypot(o - i.x, s - i.z) < 30 && (i.orbitCx = o, i.orbitCz = s, i.orbitRad = a ? 165 : 115, i.wp = null)) : (i.orbitAng += e * (a ? .32 : .22) * i.orbitDir, o = i.orbitCx + Math.cos(i.orbitAng) * i.orbitRad, s = i.orbitCz + Math.sin(i.orbitAng) * i.orbitRad);
				let l = m(Math.atan2(o - i.x, s - i.z), i.yaw);
				i.yaw += d(l, -(a ? 1.5 : 1.15) * e, (a ? 1.5 : 1.15) * e), i.roll = f(i.roll, d(l * .7, -.55, .55), 1 - Math.exp(-e * 4)), i.y = f(i.y, c, 1 - Math.exp(-e * 1.4)), i.speed = f(i.speed, d(i.T.speed * .82, Math.max(40, i.minSpd), Math.min(340, i.maxSpd)), e * 1.5);
				let u = i.speed / 3.6, p = n.resolveFly(i.x, i.y, i.z, i.x + Math.sin(i.yaw) * u * e, i.y, i.z + Math.cos(i.yaw) * u * e, 2);
				i.x = p.x, i.z = p.z, p.hit && (p.isRoof ? i.y = Math.max(i.y, p.y + 4) : i.yaw += .9 * e * (i.orbitDir || 1)), Y.mode !== `interior` && Ee - i.lastTrail > (a ? .14 : .28) && (i.lastTrail = Ee, an({
					x: i.x - Math.sin(i.yaw) * 4.5 * i.T.size,
					y: i.y,
					z: i.z - Math.cos(i.yaw) * 4.5 * i.T.size,
					s: a ? 1.15 : .65,
					grow: a ? 2.4 : 1.7,
					life: a ? .72 : .42,
					a0: a ? .46 : .26,
					c0: a ? [
						1,
						.74,
						.28
					] : [
						.85,
						.88,
						.92
					],
					c1: a ? [
						.86,
						.9,
						.94
					] : [
						.55,
						.58,
						.62
					]
				}));
			}
			for (let e = 0; e < z.length; e++) {
				let t = z[e];
				if (!t.crashed) for (let n = e + 1; n < z.length; n++) {
					let r = z[n];
					if (r.crashed) continue;
					let i = 7.2 * (t.T.size + r.T.size), a = r.x - t.x, o = r.y - t.y, s = r.z - t.z, c = Math.hypot(a, o, s);
					if (c > .01 && c < i) {
						let l = (i - c) * .55, u = a / c, f = o / c, m = s / c;
						if (t.x -= u * l, t.y = Math.max(12, t.y - f * l * .5), t.z -= m * l, r.x += u * l, r.y = Math.max(12, r.y + f * l * .5), r.z += m * l, t.roll = d(t.roll + .35, -.8, .8), r.roll = d(r.roll - .35, -.8, .8), t.bounceT <= 0 || r.bounceT <= 0) {
							t.bounceT = .45, r.bounceT = .45;
							let i = (t.x + r.x) * .5, a = (t.y + r.y) * .5, o = (t.z + r.z) * .5;
							for (let e = 0; e < 6; e++) {
								let e = xt(p(8, 22));
								an({
									x: i,
									y: a,
									z: o,
									vx: e[0],
									vy: e[1],
									vz: e[2],
									s: 1.4,
									grow: 2.2,
									life: .42,
									c0: [
										1,
										.88,
										.35
									],
									c1: [
										.95,
										.4,
										.1
									]
								});
							}
							Y.mode === `drone` && (e === ee || n === ee) && (et = Math.max(et, .35), F.tone(240, 110, .14, `triangle`, .08), I(25));
						}
					}
				}
			}
		}
		function gn(e, t) {
			let r = null, i = 1e9;
			for (let a of n.landmarks) {
				let n = Math.hypot(a.x - e, a.z - t);
				n < i && (i = n, r = {
					...a,
					dist: Math.round(n)
				});
			}
			return r;
		}
		function _n() {
			let e = g(`#droneBar`);
			e && (e.innerHTML !== `` && (e.innerHTML = ``), e.style.display !== `none` && (e.style.display = `none`));
		}
		function vn() {
			let e = g(`#intBar`);
			if (!e) return;
			let t = i.nearbyDoor(), n = `${i.id}|${i.camMode}|${t ? t.id + (t.open ? `O` : `C`) : `N`}`;
			if (n === it && e.childElementCount > 0) return;
			it = n, e.innerHTML = ``;
			let r = document.createElement(`button`);
			r.textContent = `🚪 Назовні`, r.className = `exit-int`, r.onclick = () => Y.exitInterior(), e.appendChild(r);
			let a = document.createElement(`button`);
			if (a.textContent = i.camMode ? `👁 1-ша` : `👁 3-тя`, a.onclick = () => Y.toggleInteriorCam(), e.appendChild(a), t) {
				let n = document.createElement(`button`);
				n.textContent = t.open ? `🔒 Двері` : `🔓 Двері`, n.onclick = () => Y.toggleDoor(), e.appendChild(n);
			}
			let o = document.createElement(`div`);
			o.className = `drone-chips`;
			for (let e of i.list()) {
				let t = document.createElement(`button`);
				t.className = `dchip` + (i.id === e.id ? ` sel` : ``), t.textContent = e.icon, t.setAttribute(`aria-label`, e.name), t.onclick = () => Y.enterInterior(e.id), o.appendChild(t);
			}
			e.appendChild(o);
		}
		return Y;
}

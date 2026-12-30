/**
 * Infinite chunked world & destructible local 3D cell-grid cutout engine (_dg*),
 * terrain/roads/landmarks, collisions, traffic vehicles, trains, and destructible buildings/props.
 */
import { d, f, p, m, hasPusher, segPtDistSq, h, g, _ } from "../utils.js";
import { v, y, b, x, S, D, O } from "../data/catalog.js";
import { k, A, j, M, N, P } from "../data/settings.js";
import { F, I, R } from "../audio.js";
import { z, ee, te, ne } from "../environment.js";
import { V, H } from "../data/mapData.js";

export function createWorldSystem(e, t, n) {
		let r = /* @__PURE__ */ new Map(), i = [
			{
				rad: 2,
				trees: .22,
				flowers: 0,
				dpr: 1,
				maxParts: 90,
				lodDist: 170,
				shadowDist: 0
			},
			{
				rad: 2,
				trees: .34,
				flowers: 0,
				dpr: 1.5,
				maxParts: 150,
				lodDist: 230,
				shadowDist: 115
			},
			{
				rad: 3,
				trees: .56,
				flowers: 20,
				dpr: 2,
				maxParts: 240,
				lodDist: 320,
				shadowDist: 200
			},
			{
				rad: 2,
				trees: .16,
				flowers: 0,
				dpr: 1,
				maxParts: 75,
				lodDist: 145,
				shadowDist: 0
			}
		], a = {
			x: -380,
			z: 460
		}, o = !1, s = 0, c = 0, l = 2100, u = (e, t) => o ? s + e * l + 550 + Math.sin(t / 420 + e * 2) * 28 : e * l + 420 + Math.sin(t / 520 + e * 2) * 190 + Math.sin(t / 177 + e) * 55, d = 1700, m = (e, t) => o ? c + e * d - 115 + Math.sin(t / 320 + e * 3) * 16 : e * d + 260 + Math.sin(t / 610 + e * 3) * 150 + Math.sin(t / 233) * 35, g = 2900, _ = (e) => o ? c + e * g + 500 : e * g + 1150, v = (e) => Math.round(o ? (e - s - 550) / l : (e - 420) / l), y = (e) => Math.round(o ? (e - c + 115) / d : (e - 260) / d), b = (e) => Math.round(o ? (e - c - 500) / g : (e - 1150) / g), x = (e, t) => Math.abs(e - u(v(e), t)), S = (e) => Math.abs(e - _(b(e))), C = (e, t) => Math.imul(e, 73856093) ^ Math.imul(t, 19349663) | 0, w = 0, T = 0, E = [], D = [], O = [], k = [], j = [], M = [], N = 1150, P = {
			city: 260,
			village: 155,
			power: 165,
			factory: 170,
			stadium: 135,
			mall: 150,
			lake: 135,
			park: 120,
			school: 95,
			hospital: 100,
			rail: 140
		};
		function F(e, t) {
			let r = h(C(e, t) ^ 991), i = (e + .25 + r() * .5) * N, a = (t + .25 + r() * .5) * N, o = r(), s = -i / 1e3, c = -a / 1e3, l = n.nearestCity(s, c), u = null;
			if (l && Math.hypot(l.x - s, l.y - c) < l.size * 4.2 || o < .16 ? u = `city` : o < .36 ? u = `village` : o < .45 ? u = `factory` : o < .52 ? u = `power` : o < .59 ? u = `lake` : o < .65 ? u = `stadium` : o < .71 ? u = `mall` : o < .77 ? u = `park` : o < .82 ? u = `school` : o < .87 && (u = `hospital`), !u) return null;
			let d = P[u] || 140;
			return S(a) < d + 36 || (u === `power` || u === `lake` || u === `factory`) && x(i, a) < 160 || E.some((e) => Math.hypot(e.x - i, e.z - a) < e.r + d + 45) ? null : {
				type: u,
				name: u,
				x: i,
				z: a,
				r: d,
				seed: C(e, t)
			};
		}
		function I(e, t, n, r = !1) {
			for (let _op of O) _dgFreeProp(_op);
			_deadCols.clear(), _partCols.clear(), _bldGrids.clear(), re(), o = r, w = e, T = t, s = r ? e : 0, c = r ? t : 0, M = [], D = [], O = [], E = n.map((n, i) => {
				var a;
				let o = e + n.x, s = t + n.z;
				if (!r && (n.type === `lake` || n.type === `power` || n.type === `factory`)) for (let e = 0; e < 8 && x(o, s) < 180; e++) o += (n.x >= 0 ? 1 : -1) * 120;
				n.type === `rail` && (s = _(b(s)));
				let c = {
					type: n.type,
					name: n.name || n.type,
					x: o,
					z: s,
					r: P[n.type] || 140,
					seed: C((n.x | 0) + i * 17, n.z | 0) ^ C(e | 0, t | 0)
				}, [l, u] = (a = c.type) === `school` ? [0, -8] : a === `hospital` ? [0, 3] : a === `mall` ? [0, -4] : a === `factory` ? [-36, 4] : a === `city` ? [0, 26] : [0, 0];
				return D.push({
					id: n.id || n.type + `_` + i,
					name: c.name,
					type: c.type,
					x: o - w,
					z: s - T,
					doorX: o - w + l,
					doorZ: s - T + u,
					icon: n.icon || `📍`
				}), n.type === `lake` && M.push({
					x: o - w,
					z: s - T,
					rx: 78,
					rz: 58
				}), c;
			}), O = (r ? [
				{
					dx: -155,
					dz: 165,
					kind: `ring`,
					hp: 2,
					arena: !1
				},
				{
					dx: -200,
					dz: 210,
					kind: `crates`,
					hp: 2,
					arena: !1
				},
				{
					dx: -165,
					dz: 270,
					kind: `beacon`,
					hp: 2,
					arena: !1
				},
				{
					dx: 35,
					dz: 335,
					kind: `ring`,
					hp: 2,
					arena: !1
				},
				{
					dx: 115,
					dz: 365,
					kind: `barrel`,
					hp: 1,
					arena: !1
				},
				{
					dx: 145,
					dz: 355,
					kind: `crates`,
					hp: 2,
					arena: !1
				},
				{
					dx: 195,
					dz: 365,
					kind: `wall`,
					hp: 3,
					arena: !1
				},
				{
					dx: -65,
					dz: 375,
					kind: `beacon`,
					hp: 2,
					arena: !1
				},
				{
					dx: -95,
					dz: 360,
					kind: `barrel`,
					hp: 1,
					arena: !1
				},
				{
					dx: -420,
					dz: 432,
					kind: `monolith`,
					hp: 3,
					arena: !0
				},
				{
					dx: -380,
					dz: 428,
					kind: `arch`,
					hp: 3,
					arena: !0
				},
				{
					dx: -340,
					dz: 432,
					kind: `silo`,
					hp: 3,
					arena: !0
				},
				{
					dx: -424,
					dz: 472,
					kind: `wall`,
					hp: 3,
					arena: !0
				},
				{
					dx: -380,
					dz: 462,
					kind: `tower`,
					hp: 3,
					arena: !0
				},
				{
					dx: -336,
					dz: 472,
					kind: `monolith`,
					hp: 3,
					arena: !0
				},
				{
					dx: -404,
					dz: 492,
					kind: `barrel`,
					hp: 1,
					arena: !0
				},
				{
					dx: -356,
					dz: 492,
					kind: `barrel`,
					hp: 1,
					arena: !0
				},
				{
					dx: -380,
					dz: 496,
					kind: `crates`,
					hp: 2,
					arena: !0
				},
				{
					dx: -380,
					dz: 405,
					kind: `apartment`,
					hp: 8,
					arena: !0
				},
				{
					dx: 115,
					dz: -245,
					kind: `apartment`,
					hp: 8,
					arena: !1
				},
				{
					dx: 155,
					dz: -245,
					kind: `apartment`,
					hp: 8,
					arena: !1
				}
			] : [
				{
					dx: -140,
					dz: 130,
					kind: `ring`,
					hp: 2,
					arena: !1
				},
				{
					dx: -195,
					dz: 155,
					kind: `crates`,
					hp: 2,
					arena: !1
				},
				{
					dx: -170,
					dz: 210,
					kind: `beacon`,
					hp: 2,
					arena: !1
				},
				{
					dx: 150,
					dz: 145,
					kind: `ring`,
					hp: 2,
					arena: !1
				},
				{
					dx: 205,
					dz: 175,
					kind: `barrel`,
					hp: 1,
					arena: !1
				},
				{
					dx: 185,
					dz: 220,
					kind: `wall`,
					hp: 3,
					arena: !1
				},
				{
					dx: -65,
					dz: 270,
					kind: `tower`,
					hp: 3,
					arena: !1
				},
				{
					dx: 70,
					dz: 295,
					kind: `crates`,
					hp: 2,
					arena: !1
				},
				{
					dx: 28,
					dz: 210,
					kind: `apartment`,
					hp: 8,
					arena: !1
				},
				{
					dx: -32,
					dz: 245,
					kind: `apartment`,
					hp: 8,
					arena: !1
				}
			]).map((e, t) => ({
				id: t + 1,
				kind: e.kind,
				arena: !!e.arena,
				x: e.dx,
				z: e.dz,
				ox: e.dx,
				oz: e.dz,
				yaw: e.kind === `apartment` ? e.arena ? 0 : t % 2 * 1.5708 : e.arena ? 0 : t * .9 % 6.28,
				maxHp: e.hp || 3,
				hp: e.hp || 3,
				damaged: !1,
				dmgT: 0,
				collapseT: 0,
				collapseDir: (t % 2 ? 1 : -1) * (.4 + t % 3 * .25),
				restoreT: 0,
				hitCd: 0,
				hitFlash: 0,
				smokeT: 0,
				debrisSpawned: !1,
				pushX: 0,
				pushZ: 0,
				tiers: e.kind === `apartment` ? ((e) => [
					0,
					1,
					2,
					3
				].map((t) => ({
					hp: 2,
					maxHp: 2,
					collapsed: !1,
					collapseT: 0,
					fallY: 0,
					tilt: 0,
					tiltDir: ((e + t) % 2 == 0 ? 1 : -1) * (.65 + t % 2 * .25),
					flash: 0,
					shiftX: 0,
					shiftZ: 0
				})))(t) : void 0,
				variant: t % 3
			})), k = [];
			let i = y(T);
			for (let e of [
				i - 1,
				i,
				i + 1
			]) for (let t = 0; t < 28; t++) {
				let n = t % 7 == 0 ? `bus` : t % 5 == 2 ? `truck` : t % 4 == 3 ? `van` : `car`, r = t % 2 == 0 ? 1 : -1;
				k.push({
					rk: e,
					x: w + (t - 13.5) * 106 + p(-22, 22),
					dir: r,
					baseSpeed: n === `bus` ? p(12, 17) : n === `truck` ? p(11, 16) : n === `van` ? p(15, 21) : p(18, 28),
					speed: n === `bus` ? 14 : n === `truck` ? 13 : 21,
					kind: n,
					isBus: n === `bus`,
					brakeT: 0,
					colorIdx: t % 5,
					dead: !1,
					deadT: 0,
					wreckX: 0,
					wreckZ: 0,
					wreckYaw: 0,
					smokeT: 0
				});
			}
			j = [];
			let a = b(T + (r ? 500 : 0));
			for (let e of [
				a,
				a + 1,
				a - 1
			]) j.push({
				tk: e,
				x: w + (e - a) * 520 - 180,
				dir: e % 2 == 0 ? 1 : -1,
				speed: p(24, 32),
				cars: 5
			});
		}
		let L = /* @__PURE__ */ new Float32Array(16), R = [], z = (e, t) => (Math.sin(e * .0071 + Math.sin(t * .0043) * 2) + Math.sin(t * .0093 + e * .0029) + Math.sin((e + t) * .0031)) / 3, ee = [
			[
				.95,
				.95,
				.95
			],
			[
				.94,
				.82,
				.24
			],
			[
				.86,
				.28,
				.25
			],
			[
				.35,
				.48,
				.88
			],
			[
				.74,
				.38,
				.78
			]
		], te = [
			[
				.91,
				.88,
				.82
			],
			[
				.82,
				.86,
				.91
			],
			[
				.78,
				.54,
				.44
			],
			[
				.72,
				.82,
				.88
			],
			[
				.93,
				.82,
				.64
			],
			[
				.7,
				.74,
				.78
			]
		];
		let _isW = () => !!A.winter, _deadCols = /* @__PURE__ */ new Set(), _partCols = /* @__PURE__ */ new Map(), _bldGrids = /* @__PURE__ */ new Map(), _ck = (e, t) => Math.round(e) + `,` + Math.round(t);
		// --- Destructible Geometry: Local 3D Cell-Grid Cutout Engine (Dimensity 6300 / Android tuned) ---
		// Cell values: 0 = intact, 1 = carved (removed), 2 = scorched surviving edge, 3 = architectural opening (e.g. arch)
		const _DG_MAX_GRIDS = 180;
		const _DG_PROP_SPECS = {
			apartment: { w: 16, h: 20.8, d: 12, nx: 4, ny: 4, nz: 3, base: [.78, .76, .72], accent: [.62, .6, .56], win: 1, rad: 3.4 },
			wall: { w: 9.6, h: 5.4, d: 2.2, nx: 4, ny: 3, nz: 1, base: [.66, .69, .73], accent: [.94, .76, .16], win: 0, rad: 2.4 },
			monolith: { w: 7.8, h: 13.8, d: 7.8, nx: 2, ny: 4, nz: 2, base: [.72, .76, .82], accent: [.24, .76, .92], win: 0, rad: 3.0 },
			silo: { w: 6.8, h: 12.6, d: 6.8, nx: 2, ny: 4, nz: 2, base: [.82, .84, .88], accent: [.94, .44, .18], win: 0, rad: 2.8 },
			tower: { w: 5.6, h: 13.2, d: 5.6, nx: 2, ny: 4, nz: 2, base: [.76, .78, .82], accent: [.92, .32, .24], win: 0, rad: 2.6 },
			arch: { w: 11.4, h: 10.6, d: 4.6, nx: 3, ny: 3, nz: 1, base: [.68, .72, .78], accent: [.92, .68, .2], win: 0, rad: 2.8, empties: [[1, 0, 0], [1, 1, 0]] },
			crates: { w: 5.6, h: 4.2, d: 4.8, nx: 2, ny: 2, nz: 2, base: [.72, .56, .34], accent: [.32, .52, .7], win: 0, rad: 2.2 },
			beacon: { w: 5.0, h: 9.8, d: 5.0, nx: 2, ny: 3, nz: 2, base: [.88, .9, .94], accent: [.95, .42, .18], win: 0, rad: 2.5 },
			ring: { w: 7.2, h: 7.2, d: 7.2, nx: 2, ny: 3, nz: 2, base: [.85, .88, .92], accent: [.95, .28, .24], win: 0, rad: 2.6 }
		};
		function _dgIdx(g, ix, iy, iz) { return (iy * g.nz + iz) * g.nx + ix; }
		function _dgMkGrid(wx, wz, w, h, d, nx, ny, nz, yaw, base, accent, kind, win, empties) {
			let n = nx * ny * nz, cells = new Uint8Array(n), total = n;
			if (empties) for (let k = 0; k < empties.length; k++) {
				let em = empties[k];
				if (em[0] >= 0 && em[0] < nx && em[1] >= 0 && em[1] < ny && em[2] >= 0 && em[2] < nz) {
					cells[(em[1] * nz + em[2]) * nx + em[0]] = 3;
					total--;
				}
			}
			return { wx, wz, w, h, d, nx, ny, nz, yaw: yaw || 0, base: base || [.72, .72, .7], accent: accent || [.52, .52, .5], kind: kind || 'bld', win: !!win, cells, total, alive: total, carved: 0, holes: [], variant: 0 };
		}
		function _dgToLocal(g, wx, wy, wz) {
			let dx = wx - g.wx, dz = wz - g.wz, cy = Math.cos(g.yaw), sy = Math.sin(g.yaw);
			return [dx * cy - dz * sy, Math.max(0.05, Math.min(g.h - 0.05, wy)), dx * sy + dz * cy];
		}
		function _dgCarveLocal(g, lx, ly, lz, rad, minOne = !0) {
			let cw = g.w / g.nx, ch = g.h / g.ny, cd = g.d / g.nz, r2 = Math.max(0.25, rad) ** 2;
			let hits = 0, bestI = -1, bestD2 = 1e18, bestPos = null;
			let newly = [];
			for (let iy = 0; iy < g.ny; iy++) {
				let y0 = iy * ch, y1 = y0 + ch, py = ly < y0 ? y0 : ly > y1 ? y1 : ly, dy = ly - py;
				for (let iz = 0; iz < g.nz; iz++) {
					let z0 = -g.d * .5 + iz * cd, z1 = z0 + cd, pz = lz < z0 ? z0 : lz > z1 ? z1 : lz, dz = lz - pz;
					for (let ix = 0; ix < g.nx; ix++) {
						let idx = _dgIdx(g, ix, iy, iz), st = g.cells[idx];
						if (st === 1 || st === 3) continue;
						let x0 = -g.w * .5 + ix * cw, x1 = x0 + cw, px = lx < x0 ? x0 : lx > x1 ? x1 : lx, dx = lx - px;
						let d2 = dx * dx + dy * dy + dz * dz;
						if (d2 < bestD2) { bestD2 = d2; bestI = idx; bestPos = [x0 + cw * .5, y0 + ch * .5, z0 + cd * .5]; }
						if (d2 <= r2) { g.cells[idx] = 1; newly.push([ix, iy, iz]); hits++; }
					}
				}
			}
			if (hits === 0 && minOne && bestI >= 0) {
				let iy = Math.floor(bestI / (g.nx * g.nz)), rem = bestI - iy * g.nx * g.nz, iz = Math.floor(rem / g.nx), ix = rem - iz * g.nx;
				g.cells[bestI] = 1; newly.push([ix, iy, iz]); hits = 1;
			}
			if (!hits) return 0;
			let dirs = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
			for (let i = 0; i < newly.length; i++) {
				let c = newly[i];
				for (let k = 0; k < 6; k++) {
					let nx = c[0] + dirs[k][0], ny = c[1] + dirs[k][1], nz = c[2] + dirs[k][2];
					if (nx < 0 || ny < 0 || nz < 0 || nx >= g.nx || ny >= g.ny || nz >= g.nz) continue;
					let ni = _dgIdx(g, nx, ny, nz);
					if (g.cells[ni] === 0) g.cells[ni] = 2;
				}
			}
			let alive = 0, carved = 0;
			for (let i = 0; i < g.cells.length; i++) { if (g.cells[i] === 1) carved++; else if (g.cells[i] !== 3) alive++; }
			g.alive = alive; g.carved = carved;
			let hx = bestPos ? bestPos[0] : lx, hy = bestPos ? bestPos[1] : ly, hz = bestPos ? bestPos[2] : lz;
			g.holes.length >= 10 && g.holes.shift();
			g.holes.push([hx, hy, hz]);
			return hits;
		}
		function _dgCellIntact(g, ix, iy, iz) {
			if (ix < 0 || iy < 0 || iz < 0 || ix >= g.nx || iy >= g.ny || iz >= g.nz) return !1;
			let s = g.cells[_dgIdx(g, ix, iy, iz)];
			return s === 0 || s === 2;
		}
		function _dgCellCarved(g, ix, iy, iz) {
			if (ix < 0 || iy < 0 || iz < 0 || ix >= g.nx || iy >= g.ny || iz >= g.nz) return !1;
			return g.cells[_dgIdx(g, ix, iy, iz)] === 1;
		}
		function _dgHasIntactAt(g, lx, ly, lz) {
			if (!g) return !0;
			if (g.alive <= 0) return !1;
			let ix = Math.max(0, Math.min(g.nx - 1, Math.floor((lx + g.w * .5) / (g.w / g.nx))));
			let iy = Math.max(0, Math.min(g.ny - 1, Math.floor(ly / (g.h / g.ny))));
			let iz = Math.max(0, Math.min(g.nz - 1, Math.floor((lz + g.d * .5) / (g.d / g.nz))));
			return _dgCellIntact(g, ix, iy, iz);
		}
		function _dgEmitGrid(b, g, ox, oz, lodB, winFlag) {
			let cw = g.w / g.nx, ch = g.h / g.ny, cd = g.d / g.nz;
			let cy = Math.cos(g.yaw), sy = Math.sin(g.yaw);
			let pt = (lx, ly, lz) => [ox + lx * cy + lz * sy, Math.max(0, ly), oz - lx * sy + lz * cy];
			let darkC = [.13, .1, .09], darkC2 = [.18, .13, .11], slabC = [.5, .46, .42], rustC = [.48, .27, .16], scorchMul = .72;
			let winDark = [.22, .34, .46], winLit = [.95, .84, .54];
			let bc = g.base, ac = g.accent;
			if (g.kind === 'apartment') {
				let pal = [[[.78, .76, .72], [.64, .62, .58]], [[.72, .76, .8], [.58, .62, .68]], [[.82, .74, .66], [.66, .58, .52]]][(g.variant || 0) % 3];
				bc = pal[0]; ac = pal[1];
			}
			let roofC = _isW() ? [.91, .95, .99] : g.kind === 'apartment' ? [.36, .38, .42] : [.46, .48, .52];
			let rubCount = 0;
			const _face = (p0, p1, p2, p3, col, em) => b.quad(p0, p1, p2, p3, col, em);
			const _rebar = (lx, ly, lz, dx, dy, dz) => {
				let cx = lx + dx * .5, cy2 = Math.max(.08, ly + dy * .5), cz = lz + dz * .5;
				let rw = Math.abs(dx) > .01 ? Math.abs(dx) : .14, rh = Math.abs(dy) > .01 ? Math.abs(dy) : .14, rd = Math.abs(dz) > .01 ? Math.abs(dz) : .14;
				let wpos = pt(cx, cy2, cz);
				b.box(wpos[0], wpos[1], wpos[2], rw, rh, rd, rustC, g.yaw);
			};
			// If every single cell was carved out, leave a low charred ruin base anchored on y = 0
			if (g.alive <= 0) {
				let rw = g.w * .94, rd = g.d * .94, rh = Math.min(2.2, Math.max(1.0, g.h * .12));
				b.box(ox, rh * .32, oz, rw, rh * .64, rd, darkC, g.yaw);
				b.box(ox, rh * .62, oz, rw * .78, rh * .48, rd * .74, [.24, .22, .2], g.yaw);
				let p1 = pt(-rw * .28, rh * .72, -rd * .2), p2 = pt(rw * .24, rh * .58, rd * .18);
				b.box(p1[0], Math.max(.45, p1[1]), p1[2], cw * .72, .85, cd * .62, slabC, g.yaw + .36);
				b.box(p2[0], Math.max(.4, p2[1]), p2[2], cw * .58, .72, cd * .55, [.34, .32, .3], g.yaw - .42);
				_rebar(-rw * .22, rh * .75, rd * .1, 0, 1.35, 0);
				_rebar(rw * .18, rh * .65, -rd * .18, 0, 1.15, 0);
				if (lodB) lodB.box(ox, rh * .35, oz, rw * .85, rh * .7, rd * .85, darkC, g.yaw);
				return;
			}
			for (let iy = 0; iy < g.ny; iy++) {
				let y0 = iy * ch, y1 = y0 + ch;
				for (let iz = 0; iz < g.nz; iz++) {
					let z0 = -g.d * .5 + iz * cd, z1 = z0 + cd;
					for (let ix = 0; ix < g.nx; ix++) {
						let idx = _dgIdx(g, ix, iy, iz), st = g.cells[idx];
						if (st === 1 || st === 3) {
							// Persistent rubble resting firmly on the intact floor directly below or ground y = 0
							if (st === 1 && rubCount < 10) {
								let x0 = -g.w * .5 + ix * cw, x1 = x0 + cw, supportY = 0;
								for (let fy = iy - 1; fy >= 0; fy--) {
									if (_dgCellIntact(g, ix, fy, iz)) { supportY = (fy + 1) * ch; break; }
								}
								let cx = (x0 + x1) * .5, cz = (z0 + z1) * .5, rh = Math.max(.55, Math.min(1.65, Math.min(cw, cd) * .28));
								let h1 = ((ix * 7 + iy * 13 + iz * 19) % 5) * .08;
								let rp = pt(cx, supportY + rh * .36, cz);
								b.box(rp[0], rp[1], rp[2], cw * .72, rh * .72, cd * .68, darkC2, g.yaw + h1 - .16);
								let rp2 = pt(cx + (ix % 2 ? .18 : -.18) * cw, supportY + rh * .62, cz + (iz % 2 ? -.16 : .16) * cd);
								b.box(rp2[0], rp2[1], rp2[2], cw * .44, rh * .56, cd * .42, slabC, g.yaw - h1 + .32);
								rubCount++;
							}
							continue;
						}
						let x0 = -g.w * .5 + ix * cw, x1 = x0 + cw;
						let isSc = st === 2, tint = isSc ? [bc[0] * scorchMul, bc[1] * scorchMul * .96, bc[2] * scorchMul * .92] : bc;
						let hasWin = (winFlag || g.win) && !isSc;
						if (lodB) {
							let lp = pt((x0 + x1) * .5, (y0 + y1) * .5, (z0 + z1) * .5);
							lodB.box(lp[0], lp[1], lp[2], cw * 1.01, ch * 1.01, cd * 1.01, tint, g.yaw);
						}
						// -Z face
						if (!_dgCellIntact(g, ix, iy, iz - 1)) {
							let adj = _dgCellCarved(g, ix, iy, iz - 1), fc = adj ? ((ix + iy) % 2 ? darkC : darkC2) : tint;
							_face(pt(x1, y0, z0), pt(x0, y0, z0), pt(x0, y1, z0), pt(x1, y1, z0), fc);
							if (adj) {
								let lip = pt((x0 + x1) * .5, y1 - .18, z0 - .14);
								b.box(lip[0], lip[1], lip[2], cw * .96, .34, .38, slabC, g.yaw);
								if ((ix + iy + iz) % 2 === 0) _rebar(x0 + cw * .32, y1 - .25, z0, 0, -.05, -.85);
								if ((ix * 3 + iy) % 2 === 1) _rebar(x0 + cw * .72, y0 + .28, z0, 0, .1, -.75);
							} else if (hasWin && iz === 0 && cw >= 2.2 && ch >= 3.2) {
								let wy = y0 + ch * .52, lit = (ix + iy + (g.variant || 0)) % 4 === 0;
								_face(pt(x1 - cw * .22, wy - ch * .18, z0 - .09), pt(x0 + cw * .22, wy - ch * .18, z0 - .09), pt(x0 + cw * .22, wy + ch * .2, z0 - .09), pt(x1 - cw * .22, wy + ch * .2, z0 - .09), lit ? winLit : winDark, lit);
							} else if (!adj && g.kind !== 'apartment' && iy === Math.floor(g.ny * .5)) {
								let sp = pt((x0 + x1) * .5, y0 + ch * .5, z0 - .08);
								b.box(sp[0], sp[1], sp[2], cw * .98, Math.min(.75, ch * .26), .16, ac, g.yaw);
							}
						}
						// +Z face
						if (!_dgCellIntact(g, ix, iy, iz + 1)) {
							let adj = _dgCellCarved(g, ix, iy, iz + 1), fc = adj ? ((ix + iy) % 2 ? darkC : darkC2) : tint;
							_face(pt(x0, y0, z1), pt(x1, y0, z1), pt(x1, y1, z1), pt(x0, y1, z1), fc);
							if (adj) {
								let lip = pt((x0 + x1) * .5, y1 - .18, z1 + .14);
								b.box(lip[0], lip[1], lip[2], cw * .96, .34, .38, slabC, g.yaw);
								if ((ix + iy + iz) % 2 === 0) _rebar(x0 + cw * .65, y1 - .22, z1, 0, -.05, .85);
								if ((ix * 3 + iy) % 2 === 0) _rebar(x0 + cw * .28, y0 + .28, z1, 0, .1, .72);
							} else if (hasWin && iz === g.nz - 1 && cw >= 2.2 && ch >= 3.2) {
								let wy = y0 + ch * .52, lit = (ix + iy + (g.variant || 0) + 1) % 4 === 0;
								_face(pt(x0 + cw * .22, wy - ch * .18, z1 + .09), pt(x1 - cw * .22, wy - ch * .18, z1 + .09), pt(x1 - cw * .22, wy + ch * .2, z1 + .09), pt(x0 + cw * .22, wy + ch * .2, z1 + .09), lit ? winLit : winDark, lit);
							} else if (!adj && g.kind !== 'apartment' && iy === Math.floor(g.ny * .5)) {
								let sp = pt((x0 + x1) * .5, y0 + ch * .5, z1 + .08);
								b.box(sp[0], sp[1], sp[2], cw * .98, Math.min(.75, ch * .26), .16, ac, g.yaw);
							}
						}
						// -X face
						if (!_dgCellIntact(g, ix - 1, iy, iz)) {
							let adj = _dgCellCarved(g, ix - 1, iy, iz), fc = adj ? ((iz + iy) % 2 ? darkC : darkC2) : tint;
							_face(pt(x0, y0, z0), pt(x0, y0, z1), pt(x0, y1, z1), pt(x0, y1, z0), fc);
							if (adj) {
								let lip = pt(x0 - .14, y1 - .18, (z0 + z1) * .5);
								b.box(lip[0], lip[1], lip[2], .38, .34, cd * .96, slabC, g.yaw);
								if ((iy + iz) % 2 === 0) _rebar(x0, y1 - .24, z0 + cd * .42, -.85, -.05, 0);
							} else if (hasWin && ix === 0 && cd >= 2.2 && ch >= 3.2) {
								let wy = y0 + ch * .52, lit = (iz + iy) % 3 === 0;
								_face(pt(x0 - .09, wy - ch * .18, z0 + cd * .22), pt(x0 - .09, wy - ch * .18, z1 - cd * .22), pt(x0 - .09, wy + ch * .2, z1 - cd * .22), pt(x0 - .09, wy + ch * .2, z0 + cd * .22), lit ? winLit : winDark, lit);
							} else if (!adj && g.kind !== 'apartment' && iy === Math.floor(g.ny * .5)) {
								let sp = pt(x0 - .08, y0 + ch * .5, (z0 + z1) * .5);
								b.box(sp[0], sp[1], sp[2], .16, Math.min(.75, ch * .26), cd * .98, ac, g.yaw);
							}
						}
						// +X face
						if (!_dgCellIntact(g, ix + 1, iy, iz)) {
							let adj = _dgCellCarved(g, ix + 1, iy, iz), fc = adj ? ((iz + iy) % 2 ? darkC : darkC2) : tint;
							_face(pt(x1, y0, z1), pt(x1, y0, z0), pt(x1, y1, z0), pt(x1, y1, z1), fc);
							if (adj) {
								let lip = pt(x1 + .14, y1 - .18, (z0 + z1) * .5);
								b.box(lip[0], lip[1], lip[2], .38, .34, cd * .96, slabC, g.yaw);
								if ((iy + iz) % 2 === 1) _rebar(x1, y1 - .24, z0 + cd * .58, .85, -.05, 0);
							} else if (hasWin && ix === g.nx - 1 && cd >= 2.2 && ch >= 3.2) {
								let wy = y0 + ch * .52, lit = (iz + iy + 1) % 3 === 0;
								_face(pt(x1 + .09, wy - ch * .18, z1 - cd * .22), pt(x1 + .09, wy - ch * .18, z0 + cd * .22), pt(x1 + .09, wy + ch * .2, z0 + cd * .22), pt(x1 + .09, wy + ch * .2, z1 - cd * .22), lit ? winLit : winDark, lit);
							} else if (!adj && g.kind !== 'apartment' && iy === Math.floor(g.ny * .5)) {
								let sp = pt(x1 + .08, y0 + ch * .5, (z0 + z1) * .5);
								b.box(sp[0], sp[1], sp[2], .16, Math.min(.75, ch * .26), cd * .98, ac, g.yaw);
							}
						}
						// +Y face (roof or exposed broken floor slab!)
						if (!_dgCellIntact(g, ix, iy + 1, iz)) {
							let adj = _dgCellCarved(g, ix, iy + 1, iz);
							_face(pt(x0, y1, z1), pt(x1, y1, z1), pt(x1, y1, z0), pt(x0, y1, z0), adj ? darkC2 : isSc ? [.24, .21, .19] : roofC);
							if (adj) {
								let sl = pt((x0 + x1) * .5, y1 + .08, (z0 + z1) * .5);
								b.box(sl[0], sl[1], sl[2], cw * .92, .16, cd * .92, [.2, .16, .14], g.yaw);
								if ((ix + iz) % 2 === 0) _rebar(x0 + cw * .35, y1 + .05, z0 + cd * .35, 0, .95, 0);
							} else if (iy === g.ny - 1 && !isSc) {
								let rp = pt((x0 + x1) * .5, y1 + .22, (z0 + z1) * .5);
								b.box(rp[0], rp[1], rp[2], cw * 1.04, .44, cd * 1.04, roofC, g.yaw);
							}
						}
						// -Y face (ceiling underside of an overhang / carved lower floor)
						if (iy > 0 && !_dgCellIntact(g, ix, iy - 1, iz)) {
							let adj = _dgCellCarved(g, ix, iy - 1, iz);
							_face(pt(x0, y0, z0), pt(x1, y0, z0), pt(x1, y0, z1), pt(x0, y0, z1), adj ? darkC : slabC);
							if (adj && (ix + iz) % 2 === 0) _rebar(x0 + cw * .5, y0, z0 + cd * .5, 0, -.75, 0);
						}
					}
				}
			}
		}
		function _dgEmitCols(g, ox, oz, out, extra) {
			if (!g || g.alive <= 0) return out;
			let cw = g.w / g.nx, ch = g.h / g.ny, cd = g.d / g.nz;
			let cy = Math.cos(g.yaw), sy = Math.sin(g.yaw), acy = Math.abs(cy), asy = Math.abs(sy);
			for (let iy = 0; iy < g.ny; iy++) {
				let y0 = iy * ch, y1 = y0 + ch;
				for (let iz = 0; iz < g.nz; iz++) {
					let lz = -g.d * .5 + (iz + .5) * cd, runStart = -1;
					for (let ix = 0; ix <= g.nx; ix++) {
						let ok = ix < g.nx && _dgCellIntact(g, ix, iy, iz);
						if (ok && runStart < 0) runStart = ix;
						else if (!ok && runStart >= 0) {
							let runLen = ix - runStart;
							let lx = -g.w * .5 + (runStart + runLen * .5) * cw;
							let lhw = runLen * cw * .5, lhl = cd * .5;
							let cx = ox + lx * cy + lz * sy, cz = oz - lx * sy + lz * cy;
							let hw = acy * lhw + asy * lhl, hl = asy * lhw + acy * lhl;
							let box = { x: cx, z: cz, hw, hl, y0, y1 };
							if (extra) { for (let k in extra) box[k] = extra[k]; }
							out.push(box);
							runStart = -1;
						}
					}
				}
			}
			return out;
		}
		function _dgPropSync(prop) {
			let g = prop.dg?.grid;
			if (!g) return;
			prop.hp = g.alive; prop.maxHp = g.total;
			prop.damaged = g.alive <= 0;
			if (prop.kind === 'apartment' && prop.tiers) {
				for (let iy = 0; iy < prop.tiers.length && iy < g.ny; iy++) {
					let rowAlive = 0, rowTotal = g.nx * g.nz;
					for (let iz = 0; iz < g.nz; iz++) for (let ix = 0; ix < g.nx; ix++) if (_dgCellIntact(g, ix, iy, iz)) rowAlive++;
					let tr = prop.tiers[iy];
					tr.collapsed = rowAlive === 0;
					tr.hp = rowAlive === 0 ? 0 : Math.max(1, Math.ceil((rowAlive / rowTotal) * tr.maxHp));
					tr.collapseT = rowAlive === 0 ? 1 : 0;
				}
			}
		}
		function _dgEnsureProp(prop) {
			if (prop.dg) return prop.dg;
			let sp = _DG_PROP_SPECS[prop.kind];
			if (!sp) return null;
			let g = _dgMkGrid(prop.x, prop.z, sp.w, sp.h, sp.d, sp.nx, sp.ny, sp.nz, prop.yaw || 0, sp.base, sp.accent, prop.kind, sp.win, sp.empties);
			g.variant = prop.variant || 0;
			prop.dg = { grid: g, mesh: null, dirty: !0, defaultRad: sp.rad };
			return prop.dg;
		}
		function _dgFreeProp(prop) {
			if (prop.dg) { if (prop.dg.mesh) e.free(prop.dg.mesh); prop.dg = null; }
		}
		function _dgStoreBld(ck, g) {
			if (!_bldGrids.has(ck) && _bldGrids.size >= _DG_MAX_GRIDS) {
				let fk = _bldGrids.keys().next().value;
				_bldGrids.delete(fk); _deadCols.delete(fk); _partCols.delete(fk);
			}
			_bldGrids.set(ck, g);
		}
		function ne(t, n, r) {
			let _w = _isW(), _cx = t, _cz = n, i = new e.Builder(w, T), a = new e.Builder(w, T), o = new e.Builder(w, T), s = new e.TexBuilder(), c = new e.TexBuilder(), l = new e.TexBuilder(), d = h(C(t, n)), f = t * 320, p = n * 320, g = [], D = [], O = [], k = (e, t) => e >= f && e < f + 320 && t >= p && t < p + 320, _rubble = (e, t, hw, hl) => {
				let st = _partCols.get(_ck(e, t)), lvl = st ? st.stage : 2, fullH = st ? st.h : Math.max(8, Math.min(24, (hw + hl) * .9));
				let keepH = lvl === 1 ? Math.max(4.5, fullH * .54) : Math.max(2.0, fullH * .24);
				let wallC = [.36, .35, .34], darkC = [.14, .12, .11], slabC = [.46, .44, .42], rustC = [.42, .26, .18];
				// Standing jagged partial shell (back & left walls remain standing!)
				i.box(e - hw * .48, keepH * .5, t, hw * .92, keepH, hl * 1.85, wallC);
				i.box(e, keepH * .38, t - hl * .48, hw * 1.85, keepH * .76, hl * .88, [.32, .31, .3]);
				// Scorched exposed interior floor slab
				i.box(e, keepH * .52, t, hw * 1.65, .35, hl * 1.65, darkC);
				if (lvl === 1) {
					// Collapsed tilted concrete upper slab leaning into the destroyed half
					i.box(e + hw * .35, keepH * .58, t + hl * .2, hw * 1.15, .52, hl * 1.25, slabC, .42);
					// Exposed rebar / broken roof frame stubs
					i.box(e - hw * .75, keepH + 1.1, t - hl * .65, .32, 2.2, .32, rustC);
					i.box(e - hw * .18, keepH + .8, t - hl * .72, .28, 1.6, .28, rustC);
					// Lower intact doorway/facade corner
					i.box(e + hw * .55, keepH * .24, t - hl * .55, hw * .68, keepH * .48, hl * .68, [.38, .36, .33]);
				}
				// Heavy smoking rubble mound at collapsed side
				let rh = Math.max(1.6, Math.min(4.8, (hw + hl) * .16));
				i.box(e + hw * .22, rh * .35, t + hl * .24, hw * 1.35, rh * .7, hl * 1.35, [.17, .15, .14]);
				i.box(e + hw * .4, rh * .68, t + hl * .18, hw * .75, rh * .75, hl * .68, [.28, .26, .24], .38);
				i.box(e - hw * .12, rh * .56, t + hl * .42, hw * .65, rh * .6, hl * .62, [.23, .21, .2], -.45);
			}, A = (e, t, n, r, i = 22, a = 0, b = 1, dm = null) => {
				let ck = _ck(e, t);
				if (_deadCols.has(ck)) return;
				let _eg = _bldGrids.get(ck);
				if (_eg) {
					if (_eg.alive > 0) _dgEmitCols(_eg, e - w, t - T, O, { ck, cx: _cx, cz: _cz, br: b, dgMeta: dm });
					return;
				}
				O.push({
					x: e - w,
					z: t - T,
					hw: n,
					hl: r,
					y0: a,
					y1: a + i,
					ck,
					cx: _cx,
					cz: _cz,
					br: b,
					dgMeta: dm
				});
			}, j = (e, t) => {
				i.box(e, 3.6, t, .45, 7.2, .45, [
					.28,
					.32,
					.38
				]), i.box(e, 7.3, t, 1.35, .8, 1.35, [
					1,
					.92,
					.64
				], 0, !0);
			};
			for (let e = 0; e < 8; e++) for (let t = 0; t < 8; t++) {
				let n = f + e * 40, r = p + t * 40;
				for (let e = 0; e < 2; e++) {
					let t = e ? [
						[
							n,
							0,
							r
						],
						[
							n + 40,
							0,
							r + 40
						],
						[
							n + 40,
							0,
							r
						]
					] : [
						[
							n,
							0,
							r
						],
						[
							n,
							0,
							r + 40
						],
						[
							n + 40,
							0,
							r + 40
						]
					], o = (t[0][0] + t[1][0] + t[2][0]) / 3, s = (t[0][2] + t[1][2] + t[2][2]) / 3, c = z(o, s), l = d() * .025, u = Math.sin(o * .0022) * Math.cos(s * .0026), f;
					if (_w) {
						let e = u > .56 ? .025 : 0;
						f = [
							.84 + c * .04 + l + e,
							.89 + c * .03 + l + e,
							.95 + c * .02 + l * .5
						];
					} else if (u > .56) {
						let e = Math.floor((o + s) / 16) % 2 * .035;
						f = [
							.78 + e + l,
							.69 + e + l,
							.3 + l
						];
					} else f = [
						.38 + c * .07 + l,
						.63 + c * .06 + l,
						.29 + c * .02 + l * .5
					];
					i.tri(t[0], t[1], t[2], f), a.tri(t[0], t[1], t[2], f);
				}
			}
			let M = f + 160 - w, P = p + 160 - T;
			Math.hypot(M, P) < 950 && s.quad([
				M - 160,
				.06,
				P + 160
			], [
				M + 160,
				.06,
				P + 160
			], [
				M + 160,
				.06,
				P - 160
			], [
				M - 160,
				.06,
				P - 160
			], 0, 0, 12, 12);
			let I = (e, t, n, r, o, s, l, u, d = !1, f = !1) => {
				for (let p = 0; p < u; p++) {
					let m = s + p * l / u, h = s + (p + 1) * l / u, g = e(m), _ = e(h);
					o === `z` ? (i.quad([
						g - t,
						n,
						m
					], [
						_ - t,
						n,
						h
					], [
						_ + t,
						n,
						h
					], [
						g + t,
						n,
						m
					], r), d && a.quad([
						g - t,
						n,
						m
					], [
						_ - t,
						n,
						h
					], [
						_ + t,
						n,
						h
					], [
						g + t,
						n,
						m
					], r)) : (i.quad([
						m,
						n,
						g + t
					], [
						h,
						n,
						_ + t
					], [
						h,
						n,
						_ - t
					], [
						m,
						n,
						g - t
					], r), d && a.quad([
						m,
						n,
						g + t
					], [
						h,
						n,
						_ + t
					], [
						h,
						n,
						_ - t
					], [
						m,
						n,
						g - t
					], r), f && c.quad([
						m - w,
						n + .04,
						g + t - T
					], [
						h - w,
						n + .04,
						_ + t - T
					], [
						h - w,
						n + .04,
						_ - t - T
					], [
						m - w,
						n + .04,
						g - t - T
					], 0, 0, (h - m) * .08, t * .16));
				}
			};
			for (let e = v(f - 300); e <= v(f + 320 + 300); e++) {
				let t = (t) => u(e, t), n = t(p + 160);
				n < f || n >= f + 320 || (I(t, 39, .32, _w ? [
					.86,
					.91,
					.96
				] : [
					.85,
					.79,
					.54
				], `z`, p, 320, 8), I(t, 28, .58, _w ? [
					.5,
					.76,
					.92
				] : [
					.22,
					.56,
					.92
				], `z`, p, 320, 8, !0), I(t, 12.6, .72, _w ? [
					.68,
					.88,
					.98
				] : [
					.34,
					.68,
					.98
				], `z`, p, 320, 8));
			}
			for (let e = y(p - 250); e <= y(p + 320 + 250); e++) {
				let t = (t) => m(e, t), n = t(f + 160);
				if (n < p || n >= p + 320) continue;
				I(t, 11.7, .86, _w ? [
					.86,
					.9,
					.95
				] : [
					.72,
					.7,
					.64
				], `x`, f, 320, 8), I(t, 8.5, .96, _w ? [
					.35,
					.39,
					.46
				] : [
					.36,
					.38,
					.42
				], `x`, f, 320, 8, !0, !0);
				for (let e = f; e < f + 320; e += 24) {
					let n = t(e), r = t(e + 11);
					i.quad([
						e,
						1.08,
						n + .35
					], [
						e + 11,
						1.08,
						r + .35
					], [
						e + 11,
						1.08,
						r - .35
					], [
						e,
						1.08,
						n - .35
					], [
						.94,
						.92,
						.8
					]);
				}
				let r = v(f + 160), o = u(r, n);
				if (o >= f && o < f + 320) {
					let e = t(o), n = [
						.76,
						.28,
						.22
					], r = [
						.75,
						.77,
						.8
					];
					i.box(o, 6, e, 95.2, 2, 22.1, r), a.box(o, 6, e, 95.2, 2, 22.1, r);
					for (let t of [
						-1,
						0,
						1
					]) i.box(o + t * 28 * 1.2, 3, e, 4, 6, 17, r), A(o + t * 28 * 1.2, e, 2, 8.5, 5.2, 0, 0);
					for (let t of [-10.2, 10.2]) for (let a = 0; a < 10; a++) {
						let s = (n) => [
							o + (n - .5) * 28 * 3,
							7 + Math.sin(n * Math.PI) * 24,
							e + t
						], c = s(a / 10), l = s((a + 1) / 10);
						i.quad([
							c[0],
							c[1] - 1.5,
							c[2]
						], [
							l[0],
							l[1] - 1.5,
							l[2]
						], [
							l[0],
							l[1] + 1.5,
							l[2]
						], [
							c[0],
							c[1] + 1.5,
							c[2]
						], n), a && i.box(c[0], (c[1] + 7) / 2, c[2], .7, c[1] - 7, .7, r);
					}
				}
			}
			let L = (e, t, n) => x(e, t) > 28 + n && Math.abs(t - m(y(t), e)) > 8.5 + n && S(t) > 9 + n, R = (e, t, n, r, a, o) => i.quad([
				e - n / 2,
				a,
				t - r / 2
			], [
				e - n / 2,
				a,
				t + r / 2
			], [
				e + n / 2,
				a,
				t + r / 2
			], [
				e + n / 2,
				a,
				t - r / 2
			], o), ne = (e, t, n, r) => {
				let i = r * .5, a = r * .32;
				o.tri([
					e - n * .7,
					1.15,
					t + n * .7
				], [
					e + i,
					1.15,
					t + a
				], [
					e + n * .7,
					1.15,
					t - n * .7
				], [
					.16,
					.28,
					.15
				]), o.tri([
					e - n * .7,
					1.15,
					t + n * .7
				], [
					e + n * .7,
					1.15,
					t - n * .7
				], [
					e - n * .5,
					1.15,
					t - n * .5
				], [
					.16,
					.28,
					.15
				]);
			}, re = (e, t, n, r, i) => {
				let a = i * .45, s = i * .3, c = [
					e - n / 2,
					1.2,
					t + r / 2
				], l = [
					e + n / 2,
					1.2,
					t - r / 2
				];
				o.quad(c, [
					c[0] + a,
					1.2,
					c[2] + s
				], [
					l[0] + a,
					1.2,
					l[2] + s
				], l, [
					.16,
					.26,
					.16
				]);
			}, ie = (e, t, n, r, o, s, c) => {
				let _ick = _ck(e, t), _ig = _bldGrids.get(_ick), _il = c ? 14 : 6.2;
				let _idm = { w: o, h: _il + (c ? 8 : 4), d: s, nx: o >= 14 ? 3 : 2, ny: c ? 3 : 2, nz: 2, yaw: n, base: c ? [.96, .95, .9] : [.93, .88, .78], accent: c ? [.24, .52, .45] : [.78, .3, .22], kind: 'cottage', win: 1 };
				if (_ig) {
					_dgEmitGrid(i, _ig, e, t, a, !0);
					_ig.alive > 0 && A(e, t, o * .5, s * .5, _idm.h, 0, 1, _idm);
					return;
				}
				if (_deadCols.has(_ick)) {
					_rubble(e, t, o * .45, s * .45);
					return;
				}
				let l = c ? 14 : 6.2, u = Math.cos(n), d = Math.sin(n), f = (n, r, i) => [
					e + n * u + i * d,
					r,
					t - n * d + i * u
				], p = o / 2, m = s / 2, h = l + (c ? 8 : 4.5), g = c ? [
					.96,
					.95,
					.9
				] : [
					.93,
					.88,
					.78
				], _ = _w ? [
					.9,
					.94,
					.98
				] : c ? [
					.24,
					.52,
					.45
				] : r < .62 ? [
					.78,
					.3,
					.22
				] : r < .85 ? [
					.55,
					.33,
					.24
				] : [
					.34,
					.42,
					.56
				];
				i.box(e, l / 2, t, o, l, s, g, n);
				// Foundation plinth band & fascia eaves trim
				i.box(e, .45, t, o + .36, .9, s + .36, [.46, .48, .52], n);
				i.box(e, l - .1, t, o + .44, .32, s + .44, [.38, .3, .22], n);
				a.box(e, l / 2, t, o, l, s, g, n), a.box(e, l + 1.4, t, o * 1.04, 2.8, s * 1.04, _, n);
				i.quad(f(-p - 1.1, l, -m - .35), f(-p - 1.1, l, m + .35), f(0, h, m + .35), f(0, h, -m - .35), _);
				i.quad(f(p + 1.1, l, m + .35), f(p + 1.1, l, -m - .35), f(0, h, -m - .35), f(0, h, m + .35), _);
				i.tri(f(-p, l, m), f(p, l, m), f(0, h, m), [.86, .81, .72]);
				i.tri(f(p, l, -m), f(-p, l, -m), f(0, h, -m), [.86, .81, .72]);
				// Chimney with brick shaft, cap & flue
				if (!c) {
					let cx = e + p * .45 * u - m * .32 * d, cz = t - p * .45 * d - m * .32 * u;
					i.box(cx, h - .2, cz, 1.35, 3.6, 1.35, [.56, .28, .22], n);
					i.box(cx, h + 1.72, cz, 1.65, .28, 1.65, [.38, .36, .34], n);
				}
				// Framed front door, porch steps, columns & canopy overhang
				i.box(e + (m + .14) * d, 1.55, t + (m + .14) * u, 1.95, 3.1, .24, [.92, .92, .9], n);
				i.box(e + (m + .2) * d, 1.55, t + (m + .2) * u, 1.65, 2.85, .18, [.36, .24, .15], n);
				i.box(e + (m + .95) * d, .25, t + (m + .95) * u, 3.0, .5, 1.95, [.7, .68, .64], n);
				i.box(e + (m + .95) * d, 3.3, t + (m + .95) * u, 3.2, .26, 1.85, _, n);
				for (let px of [-1.25, 1.25]) {
					i.cyl(e + px * u + (m + 1.55) * d, .5, t - px * d + (m + 1.55) * u, .11, .11, 2.75, 6, [.86, .84, .8]);
				}
				// Framed windows with sills & cross mullions
				for (let wz of [-s * .22, s * .22]) for (let wx of [-p - .16, p + .16]) {
					let out = wx > 0 ? 1 : -1;
					i.quad(f(wx - out * .02, 1.82, wz - 1.48), f(wx - out * .02, 1.82, wz + 1.48), f(wx - out * .02, 4.58, wz + 1.48), f(wx - out * .02, 4.58, wz - 1.48), [.92, .92, .9]);
					i.quad(f(wx, 2, wz - 1.3), f(wx, 2, wz + 1.3), f(wx, 4.4, wz + 1.3), f(wx, 4.4, wz - 1.3), [.22, .32, .44], !0);
					i.box(e + (wx + out * .14) * u + wz * d, 1.82, t - (wx + out * .14) * d + wz * u, .32, .16, 3.1, [.72, .7, .66], n);
				}
				c && (i.box(e, h + 3, t, 5, 8, 5, [.96, .95, .9]), i.cone(e, h + 7, t, 4.6, 11, 10, [.92, .74, .22])), ne(e, t, o * .8, l + 3);
				let v = Math.abs(d) > .7;
				A(e, t, v ? m : p, v ? p : m, c ? h + 14 : h, 0, 1, _idm);
			}, B = (e, t, n, r, o, s, c, u = !1) => {
				let _bck = _ck(e, t), _bg = _bldGrids.get(_bck);
				let _bnx = Math.max(2, Math.min(5, Math.round(n / 11))), _bny = Math.max(2, Math.min(5, Math.round(o / 5.5))), _bnz = Math.max(2, Math.min(4, Math.round(r / 11)));
				let _bdm = { w: n, h: o, d: r, nx: _bnx, ny: _bny, nz: _bnz, yaw: 0, base: s, accent: [.38, .4, .44], kind: 'bld', win: 1 };
				if (_bg) {
					_dgEmitGrid(i, _bg, e, t, a, !0);
					_bg.alive > 0 && A(e, t, n / 2, r / 2, o, 0, 1, _bdm);
					return;
				}
				if (_deadCols.has(_bck)) {
					_rubble(e, t, n * .46, r * .46);
					return;
				}
				i.box(e, o / 2, t, n, o, r, s);
				// Architectural plinth / base band + cornice overhang + rooftop parapet
				i.box(e, 1.1, t, n + .48, 2.2, r + .48, [Math.max(.18, s[0] - .16), Math.max(.2, s[1] - .16), Math.max(.22, s[2] - .16)]);
				i.box(e, o + .35, t, n + 1.15, .74, r + 1.15, _w ? [.92, .95, .99] : [.46, .48, .53]);
				i.box(e, o + .95, t, n * .92, 1.3, r * .92, _w ? [.9, .94, .98] : [.36, .38, .42]);
				// Elevator/stair bulkhead + louver door + HVAC unit + antenna mast
				i.box(e + n * .2, o + 3.0, t, 4.2, 3.2, 4.2, [.58, .6, .64]);
				i.box(e + n * .2, o + 4.7, t, 4.5, .28, 4.5, [.34, .37, .42]);
				i.box(e + n * .2 - 2.12, o + 2.55, t, .14, 1.85, 1.1, [.22, .25, .3]);
				if (n > 18 && r > 18) {
					i.box(e - n * .22, o + 2.15, t - r * .16, 2.6, 1.25, 2.2, [.5, .54, .6]);
					i.cyl(e - n * .22, o + 2.78, t - r * .16, .68, .68, .22, 10, [.26, .29, .34]);
					i.cyl(e - n * .32, o + 1.6, t + r * .22, .12, .05, 6.2, 6, [.42, .45, .5]);
				}
				a.box(e, o / 2, t, n, o, r, s), u && (i.box(e, 2.1, t + r / 2 + .16, 4.2, 4, .32, [.18, .22, .28]), i.box(e, 1.9, t + r / 2 + .28, 3.2, 3.4, .14, [.34, .58, .74], 0, !0), i.box(e, 4.4, t + r / 2 + 1.8, 6.2, .42, 3.4, [.24, .3, .38]), i.box(e, 4.95, t + r / 2 + .36, 3.8, .65, .2, [.14, .88, .56], 0, !0)), l.quad([
					e - n * .46 - w,
					o + 1.62,
					t + r * .46 - T
				], [
					e + n * .46 - w,
					o + 1.62,
					t + r * .46 - T
				], [
					e + n * .46 - w,
					o + 1.62,
					t - r * .46 - T
				], [
					e - n * .46 - w,
					o + 1.62,
					t - r * .46 - T
				], 0, 0, Math.max(1, n * .08), Math.max(1, r * .08));
				for (let a = u ? 5.8 : 3.2; a < o - 2; a += 4.2) {
					let o = c() < .65, s = [
						.22,
						.34,
						.48
					], l = n / 2 + .15, u = r / 2 + .15;
					for (let c of [-1, 1]) i.quad([
						e - n * .42,
						a,
						t + c * u
					], [
						e + n * .42,
						a,
						t + c * u
					], [
						e + n * .42,
						a + 1.9,
						t + c * u
					], [
						e - n * .42,
						a + 1.9,
						t + c * u
					], s, o), i.quad([
						e + c * l,
						a,
						t - r * .4
					], [
						e + c * l,
						a,
						t + r * .4
					], [
						e + c * l,
						a + 1.9,
						t + r * .4
					], [
						e + c * l,
						a + 1.9,
						t - r * .4
					], s, !o);
				}
				re(e, t, n, r, o), A(e, t, n / 2, r / 2, o + 1.8, 0, 1, _bdm);
			}, ae = (e, t, n, r, a) => {
				for (let o = 0; o < n.length - 1; o++) {
					let [s, c] = n[o], [l, u] = n[o + 1];
					for (let n = 0; n < r; n++) {
						let d = n / r * 6.2832, f = (n + 1) / r * 6.2832, p = (n, r, i) => [
							e + Math.cos(n) * i,
							r,
							t + Math.sin(n) * i
						];
						i.quad(p(f, s, c), p(d, s, c), p(d, l, u), p(f, l, u), a(o));
					}
				}
			}, oe = E.slice();
			for (let e = Math.floor(f / N) - 1; e <= Math.floor((f + 320) / N) + 1; e++) for (let t = Math.floor(p / N) - 1; t <= Math.floor((p + 320) / N) + 1; t++) {
				let n = F(e, t);
				n && oe.push(n);
			}
			for (let e of oe) {
				if (e.x + e.r + 70 < f || e.x - e.r - 70 > f + 320 || e.z + e.r + 70 < p || e.z - e.r - 70 > p + 320) continue;
				let t = h(e.seed);
				if (e.type === `village`) for (let n = 0; n < 34; n++) {
					let r = e.x + (Math.floor(t() * 7) - 3) * (e.r / 3.4) + t() * 9, i = e.z + (Math.floor(t() * 7) - 3) * (e.r / 3.4) + t() * 9;
					k(r, i) && L(r, i, 12) && ie(r, i, t() < .5 ? 0 : 1.5708, t(), n === 0 ? 12 : 9 + t() * 4, n === 0 ? 22 : 12 + t() * 5, n === 0);
				}
				else if (e.type === `city`) for (let n = -3; n <= 3; n++) for (let r = -3; r <= 3; r++) {
					let a = e.x + n * 56, o = e.z + r * 56, s = Math.hypot(n, r);
					if (!(s > 3.6 || !k(a, o) || !L(a, o, 18))) {
						if (R(a, o, 56, 56, .52, _w ? [
							.8,
							.85,
							.91
						] : [
							.58,
							.6,
							.63
						]), n === 0 && r === 0) {
							R(a, o, 46, 46, .8, _w ? [
								.89,
								.93,
								.98
							] : [
								.78,
								.76,
								.7
							]), _deadCols.has(_ck(a, o)) ? _rubble(a, o, 4.2, 4.2) : (i.box(a, 2, o, 8, 4, 8, [
								.7,
								.72,
								.75
							]), i.cone(a, 4, o, 2.5, 34, 6, [
								.86,
								.88,
								.92
							]), A(a, o, 4.1, 4.1, 38));
							for (let [e, t] of [
								[-18, -18],
								[18, -18],
								[-18, 18],
								[18, 18]
							]) j(a + e, o + t);
						} else if (t() < .14) {
							R(a, o, 42, 42, .8, _w ? [
								.86,
								.91,
								.97
							] : [
								.3,
								.62,
								.32
							]);
							for (let e = 0; e < 4; e++) i.cone(a - 12 + e * 8, .8, o + (e % 2 ? 7 : -7), 4, 12, 6, _w ? [
								.18,
								.38,
								.32
							] : [
								.18,
								.48,
								.25
							]), _w && i.cone(a - 12 + e * 8, 6.8, o + (e % 2 ? 7 : -7), 2.3, 6, 6, [
								.92,
								.96,
								1
							]);
						} else B(a, o, 22 + t() * 14, 16 + t() * 12, 14 + t() * 26 + (s < 2 ? t() * 44 : 0), te[t() * te.length | 0], t, n === 0 && r === 1 || n === 1 && r === 0);
					}
				}
				else if (e.type === `school`) k(e.x, e.z) && (R(e.x, e.z, 130, 110, .55, [
					.72,
					.73,
					.7
				]), B(e.x, e.z - 22, 66, 18, 16, [
					.95,
					.86,
					.58
				], t, !0), B(e.x - 24, e.z + 4, 18, 34, 16, [
					.95,
					.86,
					.58
				], t), B(e.x + 24, e.z + 4, 18, 34, 16, [
					.95,
					.86,
					.58
				], t), !_deadCols.has(_ck(e.x, e.z - 22)) && _dgHasIntactAt(_bldGrids.get(_ck(e.x, e.z - 22)), 0, 4.5, 8) && i.box(e.x, 4.5, e.z - 8, 14, 1.2, 8, [
					.22,
					.56,
					.82
				]), i.box(e.x, 7, e.z + 32, .5, 14, .5, [
					.85,
					.88,
					.92
				]), i.box(e.x + 2.2, 12.2, e.z + 32, 4.2, 2.2, .25, [
					.16,
					.48,
					.92
				]), i.box(e.x + 2.2, 10.6, e.z + 32, 4.2, 1.6, .25, [
					.96,
					.84,
					.18
				]), R(e.x, e.z + 32, 44, 24, .72, [
					.28,
					.66,
					.34
				]));
				else if (e.type === `hospital`) {
					if (k(e.x, e.z)) {
						R(e.x, e.z, 135, 115, .55, [
							.75,
							.78,
							.8
						]), B(e.x, e.z - 12, 74, 24, 26, [
							.94,
							.96,
							.98
						], t, !0), B(e.x - 26, e.z + 14, 22, 28, 18, [
							.92,
							.95,
							.98
						], t), !_deadCols.has(_ck(e.x, e.z - 12)) && _dgHasIntactAt(_bldGrids.get(_ck(e.x, e.z - 12)), 0, 22, 11) && (i.box(e.x, 22, e.z + .5, 3.2, 9.5, .8, [
							.9,
							.2,
							.22
						], 0, !0), i.box(e.x, 22, e.z + .5, 9.5, 3.2, .8, [
							.9,
							.2,
							.22
						], 0, !0)), R(e.x + 22, e.z + 26, 40, 34, .72, [
							.38,
							.4,
							.44
						]);
						for (let t = -1; t <= 1; t++) i.box(e.x + 22 + t * 9, .8, e.z + 26, .4, .1, 18, [
							.92,
							.92,
							.88
						]);
					}
				} else if (e.type === `mall`) {
					if (k(e.x, e.z)) {
						R(e.x, e.z, 210, 175, .55, [
							.42,
							.44,
							.48
						]), B(e.x, e.z - 34, 130, 56, 20, [
							.84,
							.88,
							.92
						], t, !0), !_deadCols.has(_ck(e.x, e.z - 34)) && _dgHasIntactAt(_bldGrids.get(_ck(e.x, e.z - 34)), 0, 19, 0) && (i.box(e.x, 21.5, e.z - 34, 72, 2.5, 22, [
							.3,
							.72,
							.92
						], 0, !0), i.box(e.x - 28, 17, e.z - 5, 26, 5, 1.2, [
							.96,
							.58,
							.12
						], 0, !0), i.box(e.x + 28, 17, e.z - 5, 26, 5, 1.2, [
							.18,
							.74,
							.94
						], 0, !0));
						for (let n = 0; n < 2; n++) {
							let r = e.z + 24 + n * 34;
							for (let n = -4; n <= 4; n++) {
								let a = e.x + n * 14;
								if (i.box(a, .65, r, .45, .1, 14, [
									.94,
									.94,
									.86
								]), t() < .65) {
									let e = [
										[
											.82,
											.25,
											.24
										],
										[
											.24,
											.52,
											.84
										],
										[
											.92,
											.78,
											.22
										],
										[
											.88,
											.9,
											.92
										]
									][t() * 4 | 0];
									_deadCols.has(_ck(a + 6.5, r)) ? _rubble(a + 6.5, r, 2.2, 4.1) : (i.box(a + 6.5, 2, r, 4.2, 2.6, 8.2, e), A(a + 6.5, r, 2.1, 4.1, 3.3));
								}
							}
						}
						for (let [t, n] of [
							[-70, 4],
							[0, 4],
							[70, 4]
						]) j(e.x + t, e.z + n);
					}
				} else if (e.type === `factory`) {
					if (k(e.x, e.z)) {
						R(e.x, e.z, 225, 185, .55, [
							.56,
							.55,
							.52
						]), B(e.x - 36, e.z - 22, 86, 48, 22, [
							.62,
							.64,
							.68
						], t, !0), B(e.x + 48, e.z - 30, 56, 36, 18, [
							.58,
							.6,
							.64
						], t);
						for (let t = 0; t < 3; t++) {
							let _sx = e.x + 36 + t * 22, _sz = e.z + 32, _sck = _ck(_sx, _sz), _sg = _bldGrids.get(_sck);
							let _sdm = { w: 17, h: 28, d: 17, nx: 2, ny: 4, nz: 2, yaw: 0, base: [.82, .84, .86], accent: [.65, .68, .72], kind: 'silo', win: 0 };
							_sg ? (_dgEmitGrid(i, _sg, _sx, _sz, a, !1), _sg.alive > 0 && A(_sx, _sz, 8.5, 8.5, 28, 0, 1, _sdm)) : _deadCols.has(_sck) ? _rubble(_sx, _sz, 8, 8) : (i.cyl(_sx, 0, _sz, 8.5, 8.5, 26, 10, [
								.82,
								.84,
								.86
							]), i.cone(_sx, 26, _sz, 9, 4.5, 10, [
								.65,
								.68,
								.72
							]), A(_sx, _sz, 8.8, 8.8, 30.5, 0, 1, _sdm));
						}
						_deadCols.has(_ck(e.x - 75, e.z + 40)) ? _rubble(e.x - 75, e.z + 40, 6, 6) : (ae(e.x - 75, e.z + 40, [
							[0, 6],
							[24, 5],
							[48, 4.2],
							[68, 3.6]
						], 8, (e) => e % 2 ? [
							.92,
							.92,
							.92
						] : [
							.82,
							.26,
							.2
						]), g.push([
							e.x - 75,
							70,
							e.z + 40,
							6
						]), A(e.x - 75, e.z + 40, 6, 6, 68));
					}
				} else if (e.type === `power`) {
					if (k(e.x, e.z)) {
						R(e.x, e.z, 235, 195, .55, [
							.66,
							.66,
							.62
						]);
						for (let [t, n] of [[-70, 30], [-5, 55]]) { let _px = e.x + t, _pz = e.z + n, _pck = _ck(_px, _pz), _pg = _bldGrids.get(_pck), _pdm = { w: 46, h: 62, d: 46, nx: 3, ny: 4, nz: 3, yaw: 0, base: [.86, .87, .85], accent: [.72, .74, .78], kind: 'cooling', win: 0 }; _pg ? (_dgEmitGrid(i, _pg, _px, _pz, a, !1), _pg.alive > 0 && A(_px, _pz, 23, 23, 62, 0, 1, _pdm)) : _deadCols.has(_pck) ? _rubble(_px, _pz, 18, 18) : (ae(_px, _pz, [
							[0, 28],
							[18, 21],
							[36, 17],
							[52, 18],
							[62, 20]
						], 12, (e) => e === 3 ? [
							.8,
							.82,
							.85
						] : [
							.86,
							.87,
							.85
						]), g.push([
							_px,
							64,
							_pz,
							9
						]), ne(_px, _pz, 26, 60), A(_px, _pz, 23, 23, 62, 0, 1, _pdm)); }
						_deadCols.has(_ck(e.x + 75, e.z + 45)) ? _rubble(e.x + 75, e.z + 45, 6, 6) : (ae(e.x + 75, e.z + 45, [
							[0, 6],
							[20, 5.5],
							[40, 5],
							[60, 4.6],
							[80, 4.2],
							[92, 4]
						], 8, (e) => e % 2 ? [
							.95,
							.95,
							.93
						] : [
							.82,
							.25,
							.2
						]), g.push([
							e.x + 75,
							95,
							e.z + 45,
							4
						]), A(e.x + 75, e.z + 45, 6, 6, 92)), B(e.x + 25, e.z - 35, 100, 36, 24, [
							.72,
							.75,
							.8
						], t);
						for (let t = 0; t < 4; t++) {
							let n = e.x - 90 + t * 28, r = e.z - 55;
							_deadCols.has(_ck(n, r)) ? _rubble(n, r, 7, 6) : (i.box(n, 4, r, 14, 8, 12, [
								.45,
								.52,
								.5
							]), i.box(n - 3, 10, r, 2, 4, 2, [
								.8,
								.8,
								.75
							]), i.box(n + 3, 10, r, 2, 4, 2, [
								.8,
								.8,
								.75
							]), A(n, r, 7, 6, 12));
						}
						for (let t of [-105, 105]) for (let n of [-80, 80]) {
							let r = e.x + t, a = e.z + n;
							i.cone(r, 0, a, 6, 32, 4, [
								.5,
								.52,
								.55
							]), i.box(r, 28, a, 16, .8, .8, [
								.45,
								.47,
								.5
							]);
						}
					}
				} else if (e.type === `park`) {
					if (k(e.x, e.z)) {
						R(e.x, e.z, 175, 175, .55, _w ? [
							.86,
							.91,
							.96
						] : [
							.28,
							.62,
							.32
						]), R(e.x, e.z, 175, 14, .72, _w ? [
							.78,
							.83,
							.89
						] : [
							.8,
							.77,
							.68
						]), R(e.x, e.z, 14, 175, .72, _w ? [
							.78,
							.83,
							.89
						] : [
							.8,
							.77,
							.68
						]), _w ? (i.disc(e.x, .95, e.z, 21, 21, 16, [
							.78,
							.88,
							.96
						]), i.disc(e.x, 1.02, e.z, 15, 15, 14, [
							.88,
							.93,
							.98
						]), A(e.x, e.z, 5.8, 5.8, 24, 0, 0)) : (i.cyl(e.x, .7, e.z, 15, 15, 1.4, 14, [
							.82,
							.84,
							.88
						]), i.disc(e.x, 1.9, e.z, 13.5, 13.5, 14, [
							.24,
							.7,
							.96
						], !1), i.cyl(e.x, 1.5, e.z, 3.2, 1.6, 5.5, 8, [
							.88,
							.9,
							.94
						]), A(e.x, e.z, 13.5, 13.5, 3, 0, 0), D.push([
							e.x,
							7.5,
							e.z
						]));
						for (let [t, n] of [
							[-46, -46],
							[46, -46],
							[-46, 46],
							[46, 46],
							[-62, -22],
							[62, 22],
							[-22, 62],
							[22, -62]
						]) {
							let r = e.x + t, a = e.z + n;
							i.box(r, 2, a, 1.6, 4, 1.6, [
								.42,
								.28,
								.18
							]), i.cone(r, 3.6, a, 7.5, 14, 6, _w ? [
								.14,
								.36,
								.28
							] : [
								.2,
								.54,
								.28
							]), _w && i.cone(r, 10.2, a, 4.4, 7.4, 6, [
								.92,
								.96,
								1
							]), ne(r, a, 7, 14);
						}
						for (let [t, n] of [
							[-24, 11],
							[24, -11],
							[-11, -24],
							[11, 24]
						]) i.box(e.x + t, 1.4, e.z + n, 6.5, 1.4, 2.2, [
							.56,
							.34,
							.18
						]);
						for (let [t, n] of [
							[-32, -32],
							[32, -32],
							[-32, 32],
							[32, 32]
						]) j(e.x + t, e.z + n);
					}
				} else if (e.type === `stadium`) {
					if (k(e.x, e.z)) {
						R(e.x, e.z, 210, 165, .55, _w ? [
							.82,
							.87,
							.92
						] : [
							.62,
							.64,
							.66
						]), R(e.x, e.z, 128, 86, .72, _w ? [
							.68,
							.82,
							.76
						] : [
							.22,
							.66,
							.28
						]), R(e.x, e.z, 120, 1.2, .85, [
							.96,
							.96,
							.96
						]), R(e.x, e.z, 1.2, 78, .85, [
							.96,
							.96,
							.96
						]), i.disc(e.x, .86, e.z, 10, 10, 12, [
							.96,
							.96,
							.96
						]), i.disc(e.x, .9, e.z, 8.6, 8.6, 12, _w ? [
							.68,
							.82,
							.76
						] : [
							.22,
							.66,
							.28
						]);
						for (let [_sdx, _sdz, _sw, _sl, _snx, _snz, _sc] of [[0, -54, 142, 20, 6, 1, [.78, .82, .86]], [0, 54, 142, 20, 6, 1, [.78, .82, .86]], [-74, 0, 18, 106, 1, 5, [.72, .76, .82]], [74, 0, 18, 106, 1, 5, [.72, .76, .82]]]) {
							let _sx = e.x + _sdx, _sz = e.z + _sdz, _sck = _ck(_sx, _sz), _sg = _bldGrids.get(_sck);
							let _sdm = { w: _sw, h: 15, d: _sl, nx: _snx, ny: 2, nz: _snz, yaw: 0, base: _sc, accent: _w ? [.92, .96, 1] : [.22, .52, .82], kind: 'stand', win: 0 };
							_sg ? (_dgEmitGrid(i, _sg, _sx, _sz, a, !1), _sg.alive > 0 && A(_sx, _sz, _sw * .5, _sl * .5, 15, 0, 1, _sdm)) : _deadCols.has(_sck) ? _rubble(_sx, _sz, _sw * .46, _sl * .46) : (i.box(_sx, 7, _sz, _sw, 14, _sl, _sc), _sdz !== 0 && i.box(_sx, 14.5, _sz, _sw + 2, 1.5, _sl + 2, _w ? [.92, .96, 1] : [.22, .52, .82]), A(_sx, _sz, _sw * .5, _sl * .5, 15.5, 0, 1, _sdm));
						}
						for (let [t, n] of [
							[-86, -66],
							[86, -66],
							[-86, 66],
							[86, 66]
						]) i.box(e.x + t, 18, e.z + n, 2, 36, 2, [
							.55,
							.58,
							.62
						]), i.box(e.x + t, 36, e.z + n, 8, 4.2, 3, [
							1,
							.97,
							.82
						], 0, !0);
					}
				} else e.type === `lake` && k(e.x, e.z) && (i.disc(e.x, .36, e.z, 92, 72, 18, _w ? [
					.86,
					.91,
					.96
				] : [
					.86,
					.8,
					.56
				]), i.disc(e.x, .62, e.z, 78, 58, 18, _w ? [
					.62,
					.83,
					.95
				] : [
					.16,
					.52,
					.86
				]), i.disc(e.x, .72, e.z, 54, 38, 16, _w ? [
					.78,
					.91,
					.98
				] : [
					.26,
					.66,
					.96
				]), i.box(e.x + 68, 1.4, e.z, 26, .7, 7, [
					.52,
					.35,
					.2
				]), i.box(e.x + 56, .8, e.z - 2.6, .8, 2.2, .8, [
					.36,
					.24,
					.14
				]), i.box(e.x + 56, .8, e.z + 2.6, .8, 2.2, .8, [
					.36,
					.24,
					.14
				]));
			}
			for (let e = b(p) - 1; e <= b(p) + 1; e++) {
				let t = _(e);
				if (t < p || t >= p + 320) continue;
				R(f + 160, t, 320, 14, 1.25, [
					.56,
					.5,
					.44
				]);
				for (let e of [-2.4, 2.4]) R(f + 160, t + e, 320, .8, 1.55, [
					.24,
					.26,
					.3
				]);
				for (let e = f + 4; e < f + 320; e += 8) R(e, t, 1.6, 7.6, 1.4, [
					.36,
					.27,
					.2
				]);
				let n = v(f + 160), r = u(n, t);
				if (r >= f - 30 && r < f + 320 + 30) {
					let e = [
						.34,
						.4,
						.48
					], n = [
						.62,
						.64,
						.68
					];
					i.box(r, 1, t, 86.8, 1.1, 14.5, n);
					for (let e of [-1, 1]) i.box(r + e * 28 * 1.15, .5, t, 4.5, 2.4, 13.5, n);
					for (let n of [-6.8, 6.8]) {
						i.box(r, 11.2, t + n, 81.2, 1, .9, e);
						let a = 81.2 / 6;
						for (let o = 0; o <= 6; o++) {
							let s = r - 40.6 + o * a;
							if (i.box(s, 6.2, t + n, .9, 10.2, .9, e), o < 6) {
								let r = s + a;
								i.quad([
									s,
									1.6,
									t + n
								], [
									r,
									11,
									t + n
								], [
									r,
									10.2,
									t + n
								], [
									s + .8,
									1.6,
									t + n
								], e), i.quad([
									s,
									11,
									t + n
								], [
									r,
									1.6,
									t + n
								], [
									r - .8,
									1.6,
									t + n
								], [
									s,
									10.2,
									t + n
								], e);
							}
						}
					}
					for (let n = -2; n <= 2; n++) i.box(r + n * 16, 11.2, t, .8, .8, 14, e);
				}
			}
			let V = E.filter((e) => e.type === `rail`).map((e) => [e.x, _(b(e.z))]);
			for (let [e, t] of V) if (k(e, t)) {
				R(e, t + 24, 150, 30, .7, [
					.68,
					.67,
					.64
				]), i.box(e, 1.5, t + 11, 130, 3, 6, [
					.8,
					.8,
					.78
				]), B(e, t + 30, 64, 18, 15, [
					.93,
					.82,
					.55
				], d, !0), !_deadCols.has(_ck(e, t + 30)) && _dgHasIntactAt(_bldGrids.get(_ck(e, t + 30)), 0, 14, 0) && (i.box(e, 22, t + 30, 16, 14, 16, [
					.93,
					.82,
					.55
				]), i.cone(e, 29, t + 30, 13, 13, 4, [
					.28,
					.52,
					.46
				], .785));
				for (let n of [
					-48,
					0,
					48
				]) j(e + n, t + 11);
			}
			let H = (e, t) => oe.some((n) => Math.abs(e - n.x) < n.r * 1.15 && Math.abs(t - n.z) < n.r * 1.15) || V.some((n) => Math.abs(e - n[0]) < 110 && Math.abs(t - n[1]) < 60), U = (e, t) => {
				if (!k(e, t) || !L(e, t, 11) || H(e, t)) return;
				let n = d();
				if (n < .68) {
					let h = 10 + d() * 14, o = h * .28, s = d() * .07, ang = d() * 6.28;
					let c0 = _w ? [.12 + s * .4, .3 + s * .7, .26 + s * .4] : [.12 + s * .4, .34 + s, .2 + s * .3];
					let c1 = _w ? [.86, .92, .98] : [c0[0] + .03, c0[1] + .06, c0[2] + .02];
					let c2 = _w ? [.93, .96, 1] : [c0[0] + .06, c0[1] + .1, c0[2] + .03];
					// Tapered round bark trunk with root flare
					i.cyl(e, 0, t, .95, .62, 3.6, 8, [.36, .24, .16]);
					// Multi-tier overlapping pine boughs (8-sided cones with rotated tips)
					i.cone(e, 2.4, t, o * 1.06, h * .46, 8, c0, ang);
					i.cone(e, 2.4 + h * .28, t, o * .84, h * .44, 8, c1, ang + .4);
					i.cone(e, 2.4 + h * .54, t, o * .58, h * .42, 8, c2, ang + .8);
					a.cone(e, 1.5, t, o * .95, h, 5, c0, 0), ne(e, t, o, h);
				} else {
					let h = 8 + d() * 7, o = d() * .08, c = h * .5;
					let s0 = _w ? [.82 + o * .5, .89 + o * .5, .95] : [.2 + o, .46 + o, .18];
					let s1 = _w ? [.9, .95, 1] : [.26 + o, .54 + o, .22];
					// Tapered round trunk + branching base + fuller multi-lobe deciduous crown
					i.cyl(e, 0, t, .86, .52, c + .6, 8, [.38, .26, .17]);
					i.cyl(e, c * .72, t, c * .42, c * .82, c * .42, 8, s0);
					i.cyl(e, c * 1.14, t, c * .82, c * .36, c * .52, 8, s1);
					i.cyl(e + c * .28, c * .92, t - c * .18, c * .46, c * .22, c * .48, 7, s1);
					i.cyl(e - c * .24, c * .88, t + c * .22, c * .42, c * .18, c * .44, 7, s0);
					a.cone(e, c * .6, t, c * .8, c, 5, s0, 0), ne(e, t, c * .7, h);
				}
			}, W = Math.floor(d() * 2.4);
			for (let e = 0; e < W; e++) {
				let e = f + d() * 320, t = p + d() * 320, n = 38 + d() * 88, i = n * n / 95 * r.trees;
				for (let r = 0; r < i; r++) {
					let r = d() * 6.2832, i = Math.sqrt(d()) * n;
					U(e + Math.cos(r) * i, t + Math.sin(r) * i);
				}
			}
			for (let e = 0; e < 85 * r.trees; e++) U(f + d() * 320, p + d() * 320);
			if (!_w) for (let e = 0; e < r.flowers; e++) {
				let e = f + d() * 320, t = p + d() * 320, n = ee[d() * 5 | 0], r = 1 + d() * 1.1, a = d() * 6;
				if (!L(e, t, 2) || H(e, t)) continue;
				let o = (n) => [
					e + Math.cos(a + n * 2.094) * r,
					.4,
					t + Math.sin(a + n * 2.094) * r
				], s = [
					e,
					.4 + r * 1.2,
					t
				];
				i.tri(o(1), o(0), s, n), i.tri(o(2), o(1), s, n), i.tri(o(0), o(2), s, n);
			}
			return {
				m: i.build(),
				lod: a.build(),
				s: o.build(),
				outGround: s.p.length ? s.build() : null,
				outRoad: c.p.length ? c.build() : null,
				outRoof: l.p.length ? l.build() : null,
				x: M,
				z: P,
				smoke: g.map(([e, t, n, r]) => [
					e - w,
					t,
					n - T,
					r
				]),
				fountains: D.map(([e, t, n]) => [
					e - w,
					t,
					n - T
				]),
				cols: O,
				_q: r
			};
		}
		function _rebuildChunk(cx, cz) {
			let key = cx + `,` + cz, old = r.get(key);
			if (!old) return;
			let q = old._q;
			e.free(old.m), e.free(old.lod), e.free(old.s), e.freeTex(old.outGround), e.freeTex(old.outRoad), e.freeTex(old.outRoof);
			r.set(key, ne(cx, cz, q));
		}
		function re() {
			for (let t of r.values()) e.free(t.m), e.free(t.lod), e.free(t.s), e.freeTex(t.outGround), e.freeTex(t.outRoad), e.freeTex(t.outRoof);
			r.clear(), _lcx = 1e9, _lcz = 1e9, _lcr = -1, _lcFull = !1;
		}
		function ie(e, t = []) {
			if (t.length = 0, e.dg && e.dg.grid) {
				return e.dg.grid.alive > 0 ? _dgEmitCols(e.dg.grid, e.x, e.z, t) : t;
			}
			if (e.damaged || e.hp <= 0) return t;
			let n = e.x, r = e.z;
			if (e.kind === `apartment` && e.tiers) {
				let i = Math.abs(Math.sin(e.yaw || 0)) > .7, a = i ? 6.2 : 8.2, o = i ? 8.2 : 6.2;
				for (let i = 0; i < e.tiers.length; i++) e.tiers[i].collapsed || t.push({
					x: n,
					z: r,
					hw: a,
					hl: o,
					y0: i * 5.2,
					y1: (i + 1) * 5.2
				});
				return t;
			}
			if (e.kind === `arch`) return t.push({
				x: n - 4.2,
				z: r,
				hw: 1.4,
				hl: 2.4,
				y0: 0,
				y1: 9
			}, {
				x: n + 4.2,
				z: r,
				hw: 1.4,
				hl: 2.4,
				y0: 0,
				y1: 9
			}, {
				x: n,
				z: r,
				hw: 5.7,
				hl: 2.4,
				y0: 8.5,
				y1: 10.7
			}), t;
			if (e.kind === `wall`) {
				let i = Math.abs(Math.sin(e.yaw || 0)) > .7;
				t.push({
					x: n,
					z: r,
					hw: i ? 1.2 : 4.9,
					hl: i ? 4.9 : 1.2,
					y0: 0,
					y1: 5.4
				});
			} else e.kind === `monolith` ? t.push({
				x: n,
				z: r,
				hw: 4.3,
				hl: 4.3,
				y0: 0,
				y1: 14.1
			}) : e.kind === `silo` ? t.push({
				x: n,
				z: r,
				hw: 3.9,
				hl: 3.9,
				y0: 0,
				y1: 12.8
			}) : e.kind === `tower` ? t.push({
				x: n,
				z: r,
				hw: 3.1,
				hl: 3.1,
				y0: 0,
				y1: 13.4
			}) : e.kind === `crates` ? t.push({
				x: n,
				z: r,
				hw: 2.9,
				hl: 2.4,
				y0: 0,
				y1: 4.2
			}) : e.kind === `barrel` ? t.push({
				x: n,
				z: r,
				hw: 2.7,
				hl: 2.1,
				y0: 0,
				y1: 3.2
			}) : e.kind === `ring` ? t.push({
				x: n,
				z: r,
				hw: 3.7,
				hl: 3.7,
				y0: 0,
				y1: 7.3
			}) : t.push({
				x: n,
				z: r,
				hw: 2.7,
				hl: 2.7,
				y0: 0,
				y1: 10
			});
			return t;
		}
		let B = [];
		function ae(e, t, n, i, a) {
			for (let o of r.values()) {
				if (!o.cols || Math.abs(e - o.x) > 320 * .72 || Math.abs(t - o.z) > 320 * .72) continue;
				let r = o.cols;
				for (let o = 0; o < r.length; o++) {
					let s = r[o];
					if (!(a <= (s.y0 ?? 0) || i >= (s.y1 ?? 22)) && Math.abs(e - s.x) < s.hw + n && Math.abs(t - s.z) < s.hl + n) return s;
				}
			}
			return null;
		}
		function oe(e, t, n = .65, r = 0, i = 2.6) {
			let a = e + w, o = t + T;
			if (x(a, o) < 26.5) return !1;
			for (let n = 0; n < M.length; n++) {
				let r = M[n];
				if (((e - r.x) / (r.rx - 3)) ** 2 + ((t - r.z) / (r.rz - 3)) ** 2 < 1) return !1;
			}
			if (ae(e, t, n, r, i)) return !1;
			for (let a = 0; a < O.length; a++) {
				let o = O[a];
				if (!(o.damaged || Math.abs(e - o.x) > 14 || Math.abs(t - o.z) > 14)) {
					ie(o, B);
					for (let a = 0; a < B.length; a++) {
						let o = B[a];
						if (!(i <= o.y0 || r >= o.y1) && Math.abs(e - o.x) < o.hw + n && Math.abs(t - o.z) < o.hl + n) return !1;
					}
				}
			}
			return !0;
		}
		let V = {
			x: 0,
			y: 0,
			z: 0,
			hit: !1,
			nx: 0,
			ny: 0,
			nz: 0,
			isRoof: !1,
			col: null
		}, _lcx = 1e9, _lcz = 1e9, _lcr = -1, _lcFull = !1, _lcp = [];
		return {
			CH: 320,
			ARENA_POS: a,
			QUAL: i,
			update: function(t, n, i, a) {
				let o = Math.floor((t + w) / 320), s = Math.floor((n + T) / 320), c = i.rad;
				if (r.size === 0 && (_lcFull = !1, _lcx = 1e9), _lcFull && o === _lcx && s === _lcz && c === _lcr) return;
				_lcx = o, _lcz = s, _lcr = c;
				let l = _lcp;
				l.length = 0;
				for (let e = -c; e <= c; e++) for (let t = -c; t <= c; t++) {
					if (e * e + t * t > c * c + 1) continue;
					let n = o + e + `,` + (s + t);
					r.has(n) || l.push([
						e * e + t * t,
						o + e,
						s + t,
						n
					]);
				}
				l.sort((e, t) => e[0] - t[0]);
				let _n = Math.min(a, l.length);
				for (let e = 0; e < _n; e++) {
					let t = l[e];
					r.set(t[3], ne(t[1], t[2], i));
				}
				_lcFull = l.length <= _n;
				for (let [t, n] of r) {
					let i = t.indexOf(`,`), a = +t.slice(0, i), l = +t.slice(i + 1);
					(a - o) ** 2 + (l - s) ** 2 > (c + 1.5) ** 2 && (e.free(n.m), e.free(n.lod), e.free(n.s), e.freeTex(n.outGround), e.freeTex(n.outRoad), e.freeTex(n.outRoof), r.delete(t), _lcFull = !1);
				}
			},
			draw: function(n, s = 360, c = 250) {
				let l = e.cam.eye, u = l[0], d = l[2], f = s * s, p = c * c, h = n && c > 0, g = A.outTex && !A.maxFps && A.quality >= 1;
				for (let t of r.values()) {
					if (!e.boxInFrustum(t.x - 160, -2, t.z - 160, t.x + 160, 110, t.z + 160)) continue;
					let n = t.x - u, r = t.z - d, i = n * n + r * r, a = i < f;
					e.draw(a || !t.lod ? t.m : t.lod), g && a && (t.outRoad && e.drawTex(t.outRoad, `asphalt`, null, [
						1.1,
						1.1,
						1.15
					]), t.outRoof && e.drawTex(t.outRoof, `roof_tile`, null, [
						.95,
						.92,
						.9
					]), t.outGround && i < 211600 && e.drawTex(t.outGround, `grass`, null, [
						.95,
						1,
						.92
					], .24)), h && i < p && e.draw(t.s);
				}
				{
					let r = e.cam, s = r.eye[0], l = r.eye[2], u = A.maxFps ? 3 : Math.min(3, Math.max(0, A.quality)), d = c ?? (i[u] && i[u].shadowDist || 0), f = d * d, p = n && d > 0, h = A.maxFps ? 336400 : 902500, g = A.maxFps ? 562500 : 1102500, v = 0;
					if (o) {
						let n = a.x - s, r = a.z - l;
						n * n + r * r < 1322500 && e.boxInFrustum(a.x - 68, -1, a.z - 58, a.x + 68, 9, a.z + 58) && e.draw(t.arenaPad(), e.modelInto(L, a.x, 0, a.z, 0, 0, 0, 1));
					}
					for (let n = 0; n < k.length; n++) {
						let r = k[n];
						if (r.dead) {
							let i = r.wreckX, o = r.wreckZ, c = i - s, u = o - l;
							if (c * c + u * u > h || !e.sphereInFrustum(i, 2.2, o, 8)) continue;
							let y = r.kind === `bus` ? t.bus(r.colorIdx) : r.kind === `truck` ? t.truck(r.colorIdx) : r.kind === `van` ? t.van(r.colorIdx) : t.car(r.colorIdx);
							e.modelInto(L, i, .45, o, r.wreckYaw, .08, .16, 1), e.draw(y, L, [
								.12,
								.1,
								.09,
								.84
							]);
							continue;
						}
						let i = r.x - w, a = m(r.rk, r.x), o = a + (r.dir > 0 ? 3.2 : -3.2) - T, c = i - s, u = o - l, d = c * c + u * u;
						if (d > h || !e.sphereInFrustum(i, 2.2, o, 8)) continue;
						let g = (m(r.rk, r.x + 4) - a) * .25, _ = r.dir > 0 ? Math.atan2(1, g) : Math.atan2(-1, -g);
						let _vs = r.kind === `bus` || r.kind === `truck` ? 1.24 : 1.48;
						e.modelInto(L, i, 1 * (_vs - .1), o, _, 0, 0, _vs);
						let y = r.kind === `bus` ? t.bus(r.colorIdx) : r.kind === `truck` ? t.truck(r.colorIdx) : r.kind === `van` ? t.van(r.colorIdx) : t.car(r.colorIdx);
						if (e.draw(y, L, r.brakeT > .1 ? [
							1,
							.28,
							.18,
							.16
						] : null), p && d < f) {
							let e = R[v] || (R[v] = {
								mesh: y,
								mat: /* @__PURE__ */ new Float32Array(16),
								y: 1.15
							});
							e.mesh = y, e.mat.set(L), e.y = 1.15, v++;
						}
					}
					for (let n = 0; n < j.length; n++) {
						let r = j[n], i = _(r.tk) - T, a = r.x - w, o = a - s, c = i - l;
						if (o * o + c * c > 196e4) continue;
						let u = a - r.dir * (r.cars - 1) * 7.6;
						if (!e.sphereInFrustum(u, 3.5, i, 44)) continue;
						let d = r.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
						for (let n = 0; n < r.cars; n++) {
							let o = a - r.dir * n * 15.2;
							e.sphereInFrustum(o, 3.5, i, 10) && e.draw(n === 0 ? t.trainLoco() : t.trainCar(), e.modelInto(L, o, 1.5, i, d, 0, 0, 1));
						}
					}
					for (let n = 0; n < O.length; n++) {
						let r = O[n], i = r.x - s, a = r.z - l, o = i * i + a * a;
						if (o > g || !e.sphereInFrustum(r.x, r.kind === `apartment` ? 11 : 6, r.z, r.kind === `apartment` ? 22 : 15)) continue;
						if (r.dg && r.dg.grid) {
							if (r.dg.dirty) {
								if (r.dg.mesh) e.free(r.dg.mesh);
								let _db = new e.Builder();
								_dgEmitGrid(_db, r.dg.grid, 0, 0, null, r.kind === 'apartment');
								r.dg.mesh = _db.build();
								r.dg.dirty = !1;
							}
							let _fl = r.hitFlash > .08 ? [1, .62, .22, r.hitFlash * .45] : r.restoreT > 0 ? [.2, .94, .74, r.restoreT * .38] : null;
							e.modelInto(L, r.x, 0, r.z, r.yaw || 0, 0, 0, 1);
							r.dg.mesh && e.draw(r.dg.mesh, L, _fl);
							if (p && o < f && r.dg.grid.alive > 0 && r.dg.mesh) {
								let _sh = R[v] || (R[v] = { mesh: r.dg.mesh, mat: /* @__PURE__ */ new Float32Array(16), y: .9 });
								_sh.mat.set(L); _sh.mesh = r.dg.mesh; _sh.y = .9; v++;
							}
							!r.arena && o < 115600 && e.draw(t.propPerimeter(), e.modelInto(L, r.x, 0, r.z, 0, 0, 0, 1));
							continue;
						}
						if (r.kind === `apartment` && r.tiers) {
							let n = t.apartmentTier(r.variant || 0), i = t.apartmentRoof(), a = t.apartmentCrack(), s = 0, c = !1;
							for (let t = 0; t < r.tiers.length; t++) {
								let o = r.tiers[t], l = t * 5.2;
								if (o.collapsed) {
									if (c = !0, o.collapseT < .92) {
										let t = o.collapseT * o.collapseT, i = Math.max(.2, l - t * (l + 1.2) - o.fallY), a = t * 1.15 * o.tiltDir, s = Math.max(.24, 1 - t * .62);
										e.modelInto(L, r.x + o.shiftX * t, i, r.z + o.shiftZ * t, r.yaw, a * .55, a, s * .35 + .65), e.draw(n, L, [
											.18,
											.14,
											.12,
											Math.min(.8, .3 + t * .5)
										]);
									}
								} else {
									s = t + 1;
									let c = o.flash > .05 ? Math.sin(o.flash * 30) * .18 * o.flash : 0, u = o.maxHp - o.hp, d = o.tilt + (u >= 1 ? .045 * o.tiltDir : 0);
									e.modelInto(L, r.x + c + o.shiftX, l - (r.restoreT > 0 ? r.restoreT * 3 : 0), r.z + o.shiftZ, r.yaw, d * .4, d, 1);
									let f = null;
									o.flash > .08 ? f = [
										1,
										.58,
										.2,
										o.flash * .58
									] : u >= 1 ? f = [
										.22,
										.18,
										.16,
										.26
									] : r.restoreT > 0 && (f = [
										.2,
										.94,
										.74,
										r.restoreT * .38
									]), e.draw(n, L, f), u >= 1 && e.draw(a, L), t === r.tiers.length - 1 && (e.modelInto(L, r.x + c + o.shiftX, l + 5.2 - (r.restoreT > 0 ? r.restoreT * 3 : 0), r.z + o.shiftZ, r.yaw, d * .4, d, 1), e.draw(i, L, f));
								}
							}
							if (c) {
								let n = Math.min(1.65, .9 + r.tiers.filter((e) => e.collapsed).length * .22);
								e.modelInto(L, r.x, 0, r.z, r.yaw, 0, 0, n), e.draw(t.rubblePile(), L, [
									.32,
									.28,
									.22,
									.35
								]);
							}
							if (p && o < f && s > 0) {
								let t = R[v] || (R[v] = {
									mesh: n,
									mat: /* @__PURE__ */ new Float32Array(16),
									y: .9
								});
								e.modelInto(t.mat, r.x, 0, r.z, r.yaw, 0, 0, 1), t.mesh = n, t.y = .9, v++;
							}
							continue;
						}
						let c = r.maxHp - r.hp, u = r.damaged || r.hp <= 0, d = r.restoreT > 0 ? 1 - r.restoreT * .45 + Math.sin(r.restoreT * Math.PI) * .22 : 1, m = r.restoreT > 0 ? -r.restoreT * 3.8 : 0, h = r.kind === `ring` ? t.propRing() : r.kind === `crates` ? t.propCrates() : r.kind === `wall` ? t.propWall() : r.kind === `barrel` ? t.propBarrel() : r.kind === `tower` ? t.propTower() : r.kind === `monolith` ? t.propMonolith() : r.kind === `silo` ? t.propSilo() : r.kind === `arch` ? t.propArch() : t.propBeacon();
						if (u) {
							if (r.collapseT < .85) {
								let t = r.collapseT * r.collapseT, n = t * .65, i = Math.max(0, .25 - t * .25), a = Math.max(.35, 1 - t * .45);
								e.modelInto(L, r.x, i, r.z, r.yaw, n * .55 * r.collapseDir, n * r.collapseDir, a * .3 + .7), e.draw(h, L, [
									.18,
									.14,
									.12,
									Math.min(.75, .35 + t * .45)
								]);
							}
							let n = Math.min(1, r.collapseT * 1.5);
							e.modelInto(L, r.x, 0, r.z, r.yaw, 0, 0, Math.max(.2, n)), e.draw(t.rubblePile(), L, r.dmgT < 1 ? [
								.32,
								.28,
								.22,
								.45 * (1 - r.dmgT)
							] : null);
						} else {
							let n = c === 1 ? .055 : c >= 2 ? .2 : 0, i = (c >= 2 ? -.45 : 0) + m, a = r.hitFlash > .05 ? Math.sin(r.hitFlash * 28) * .08 * r.hitFlash : 0;
							e.modelInto(L, r.x + a * 2.2, i, r.z, r.yaw, n * .65 + a, n * r.collapseDir, d);
							let s = null;
							if (r.hitFlash > .08 ? s = [
								1,
								.62,
								.22,
								r.hitFlash * .55
							] : c === 1 ? s = [
								.24,
								.2,
								.18,
								.2
							] : c >= 2 ? s = [
								.18,
								.14,
								.12,
								.46
							] : r.restoreT > 0 && (s = [
								.2,
								.94,
								.74,
								r.restoreT * .42
							]), e.draw(h, L, s), c >= 1 && r.kind !== `barrel` && e.draw(t.crackFor(r.kind), L), p && o < f) {
								let e = R[v] || (R[v] = {
									mesh: h,
									mat: /* @__PURE__ */ new Float32Array(16),
									y: .9
								});
								e.mesh = h, e.mat.set(L), e.y = .9, v++;
							}
						}
						!r.arena && o < 115600 && e.draw(t.propPerimeter(), e.modelInto(L, r.x, 0, r.z, 0, 0, 0, 1));
					}
					if (v > 0) {
						e.beginShadows();
						for (let t = 0; t < v; t++) e.shadow(R[t].mesh, R[t].mat, R[t].y);
						e.endShadows();
					}
				}
			},
			clear: re,
			chunks: r,
			setOrigin: I,
			setupExploreWorld: function() {
				I(-628500, -228e3, [
					{
						id: `tree`,
						name: `Новорічна ялинка`,
						type: `park`,
						x: 0,
						z: 0,
						icon: `🎄`
					},
					{
						id: `park`,
						name: `Центральний парк`,
						type: `park`,
						x: 0,
						z: 0,
						icon: `🌳`
					},
					{
						id: `city`,
						name: `Велике місто`,
						type: `city`,
						x: 280,
						z: -330,
						icon: `🏙`
					},
					{
						id: `mall`,
						name: `Торговий центр`,
						type: `mall`,
						x: -240,
						z: -255,
						icon: `🏬`
					},
					{
						id: `school`,
						name: `Школа`,
						type: `school`,
						x: 150,
						z: 210,
						icon: `🏫`
					},
					{
						id: `hospital`,
						name: `Лікарня`,
						type: `hospital`,
						x: -185,
						z: 30,
						icon: `🏥`
					},
					{
						id: `stadium`,
						name: `Стадіон`,
						type: `stadium`,
						x: 340,
						z: 260,
						icon: `🏟`
					},
					{
						id: `lake`,
						name: `Блакитне озеро`,
						type: `lake`,
						x: -360,
						z: 210,
						icon: `🌊`
					},
					{
						id: `village`,
						name: `Тихе село`,
						type: `village`,
						x: -560,
						z: 95,
						icon: `🏡`
					},
					{
						id: `factory`,
						name: `Промзона / Завод`,
						type: `factory`,
						x: 760,
						z: 175,
						icon: `🏭`
					},
					{
						id: `power`,
						name: `Електростанція`,
						type: `power`,
						x: 760,
						z: -340,
						icon: `⚡`
					},
					{
						id: `rail`,
						name: `Залізниця / Вокзал`,
						type: `rail`,
						x: 80,
						z: 500,
						icon: `🚆`
					},
					{
						id: `arena`,
						name: `Арена руйнувань`,
						type: `arena`,
						x: -380,
						z: 460,
						icon: `🧱`
					}
				], !0);
			},
			updateVehicles: function(e, t = 0, n = null) {
				let r = w + t;
				for (let t of k) {
					if (t.dead) {
						t.deadT += e;
						t.deadT >= 20 && (t.dead = !1, t.deadT = 0, t.smokeT = 0);
						continue;
					}
					let i = 1;
					if (n && n.length) {
						let e = t.x - w, r = m(t.rk, t.x) - T;
						for (let a = 0; a < n.length; a++) {
							let o = n[a];
							if (o.y < 38) {
								let n = o.x - e, a = o.z - r;
								if (n * n + a * a < 1764) {
									i = .25, t.brakeT = 1.1;
									break;
								}
							}
						}
					}
					t.brakeT > 0 && (t.brakeT = Math.max(0, t.brakeT - e), i = Math.min(i, .35));
					let a = (t.baseSpeed || t.speed) * i;
					t.speed = f(t.speed, a, Math.min(1, e * 4)), t.x += t.dir * t.speed * e, t.x - r > 1500 && (t.x -= 3e3), t.x - r < -1500 && (t.x += 3e3);
				}
				for (let t of j) t.x += t.dir * t.speed * e, t.x - r > 2e3 && (t.x -= 4e3), t.x - r < -2e3 && (t.x += 4e3);
				for (let t of O) {
					if (t.damaged || t.hp <= 0 ? (t.dmgT = Math.min(1, t.dmgT + e * 2.8), t.collapseT = Math.min(1, t.collapseT + e * 1.45)) : (t.dmgT > 0 && (t.dmgT = Math.max(0, t.dmgT - e * 2.5)), t.collapseT > 0 && (t.collapseT = Math.max(0, t.collapseT - e * 2.5))), t.hitCd > 0 && (t.hitCd = Math.max(0, t.hitCd - e)), t.hitFlash > 0 && (t.hitFlash = Math.max(0, t.hitFlash - e * 3.8)), t.restoreT > 0 && (t.restoreT = Math.max(0, t.restoreT - e * 1.5)), t.tiers) for (let n = 0; n < t.tiers.length; n++) {
						let r = t.tiers[n];
						r.collapsed && r.collapseT < 1 && (r.collapseT = Math.min(1, r.collapseT + e * 1.25)), r.flash > 0 && (r.flash = Math.max(0, r.flash - e * 3.2));
					}
					if (t.pushX || t.pushZ) {
						t.x += t.pushX * e, t.z += t.pushZ * e;
						let n = Math.exp(-e * 6);
						t.pushX *= n, t.pushZ *= n, Math.hypot(t.pushX, t.pushZ) < .05 && (t.pushX = 0, t.pushZ = 0);
					}
				}
			},
			restoreProps: function() {
				let e = 0;
				for (let t = 0; t < O.length; t++) {
					let n = O[t];
					if (n.dg || n.damaged || n.hp < n.maxHp || Math.hypot(n.x - n.ox, n.z - n.oz) > .5) {
						_dgFreeProp(n);
						if (n.damaged = !1, n.hp = n.maxHp, n.dmgT = 0, n.collapseT = 0, n.restoreT = 1, n.hitFlash = 0, n.hitCd = 0, n.debrisSpawned = !1, n.x = n.ox, n.z = n.oz, n.pushX = 0, n.pushZ = 0, n.tiers) for (let e = 0; e < n.tiers.length; e++) {
							let t = n.tiers[e];
							t.hp = t.maxHp, t.collapsed = !1, t.collapseT = 0, t.fallY = 0, t.tilt = 0, t.flash = 0, t.shiftX = 0, t.shiftZ = 0;
						}
						e++;
					}
				}
				for (let t = 0; t < k.length; t++) {
					k[t].hits = 0;
					if (k[t].dead) k[t].dead = !1, k[t].deadT = 0, k[t].smokeT = 0, e++;
				}
				if (_deadCols.size > 0 || _partCols.size > 0 || _bldGrids.size > 0) e += _deadCols.size + _bldGrids.size, _deadCols.clear(), _partCols.clear(), _bldGrids.clear(), re();
				return e;
			},
			destroyCol: function(col, pow = 1, hx, hy, hz) {
				if (!col || !col.br || !col.ck) return !1;
				let dm = col.dgMeta;
				if (dm) {
					let g = _bldGrids.get(col.ck);
					if (!g) {
						let ci = col.ck.indexOf(','), wx = +col.ck.slice(0, ci), wz = +col.ck.slice(ci + 1);
						g = _dgMkGrid(wx, wz, dm.w, dm.h, dm.d, dm.nx, dm.ny, dm.nz, dm.yaw || 0, dm.base, dm.accent, dm.kind, dm.win);
						_dgStoreBld(col.ck, g);
					}
					let hitX = (hx != null ? hx : col.x) + w, hitY = hy != null ? hy : ((col.y0 ?? 0) + (col.y1 ?? 14)) * .5, hitZ = (hz != null ? hz : col.z) + T;
					let loc = _dgToLocal(g, hitX, hitY, hitZ);
					let rad = Math.max(3.6, Math.min(20, (pow >= 2.2 ? 12.5 : pow >= 1.5 ? 8.2 : 5.4)));
					let c = _dgCarveLocal(g, loc[0], loc[1], loc[2], rad, !0);
					if (!c) return !1;
					g.alive <= 0 ? _deadCols.add(col.ck) : _deadCols.delete(col.ck);
					return _rebuildChunk(col.cx, col.cz), !0;
				}
				let cur = _partCols.get(col.ck);
				let nextStage = (cur && cur.stage >= 1) || pow >= 2.1 ? 2 : 1;
				_partCols.set(col.ck, { stage: nextStage, h: Math.max(6, (col.y1 ?? 14) - (col.y0 ?? 0)), hw: col.hw, hl: col.hl });
				_deadCols.add(col.ck);
				return _rebuildChunk(col.cx, col.cz), !0;
			},
			carvePropAt: function(prop, hx, hy, hz, rad) {
				if (!prop || !_DG_PROP_SPECS[prop.kind]) return 0;
				let dg = _dgEnsureProp(prop);
				if (!dg) return 0;
				let g = dg.grid;
				g.wx = prop.x; g.wz = prop.z; g.yaw = prop.yaw || 0;
				let loc = _dgToLocal(g, hx != null ? hx : prop.x, hy != null ? hy : g.h * .5, hz != null ? hz : prop.z);
				let cr = rad != null ? rad : dg.defaultRad;
				let hits = _dgCarveLocal(g, loc[0], loc[1], loc[2], cr, !0);
				if (!hits) return 0;
				dg.dirty = !0;
				_dgPropSync(prop);
				prop.hitFlash = .85; prop.hitCd = .16; prop.dmgT = .05;
				return hits;
			},
			isCutoutProp: function(prop) {
				return !!(prop && _DG_PROP_SPECS[prop.kind]);
			},
			destroyColsAt: function(bx, by, bz, rad) {
				let hit = 0, ch = /* @__PURE__ */ new Set(), seenCk = /* @__PURE__ */ new Set();
				let qLim = 220 + rad;
				for (let o of r.values()) {
					if (!o.cols || Math.abs(bx - o.x) > qLim || Math.abs(bz - o.z) > qLim) continue;
					for (let s of o.cols) {
						if (!s.br || !s.ck || seenCk.has(s.ck)) continue;
						let y0 = s.y0 ?? 0, y1 = s.y1 ?? 22;
						let dx = Math.max(0, Math.abs(bx - s.x) - s.hw), dz = Math.max(0, Math.abs(bz - s.z) - s.hl);
						let dy = by < y0 ? y0 - by : by > y1 ? by - y1 : 0;
						let dist3 = Math.hypot(dx, dy, dz);
						if (dist3 < rad) {
							if (s.dgMeta) {
								seenCk.add(s.ck);
								let dm = s.dgMeta, g = _bldGrids.get(s.ck);
								if (!g) {
									let ci = s.ck.indexOf(','), wx = +s.ck.slice(0, ci), wz = +s.ck.slice(ci + 1);
									g = _dgMkGrid(wx, wz, dm.w, dm.h, dm.d, dm.nx, dm.ny, dm.nz, dm.yaw || 0, dm.base, dm.accent, dm.kind, dm.win);
									_dgStoreBld(s.ck, g);
								}
								let loc = _dgToLocal(g, bx + w, Math.max(0.5, by), bz + T);
								let cr = Math.max(2.6, rad * .62);
								if (_dgCarveLocal(g, loc[0], loc[1], loc[2], cr, !1) > 0) {
									g.alive <= 0 ? _deadCols.add(s.ck) : _deadCols.delete(s.ck);
									ch.add(s.cx + `,` + s.cz); hit++;
								}
							} else if (dist3 < Math.min(rad, 8.5)) {
								seenCk.add(s.ck);
								let cur = _partCols.get(s.ck);
								let stg = (dist3 < 3.6 && rad >= 10) || (cur && cur.stage >= 1) ? 2 : 1;
								if (!cur || cur.stage < stg) {
									_partCols.set(s.ck, { stage: stg, h: Math.max(6, y1 - y0), hw: s.hw, hl: s.hl });
									_deadCols.add(s.ck), ch.add(s.cx + `,` + s.cz), hit++;
								}
							}
						}
					}
				}
				if (ch.size) for (let k of ch) {
					let i = k.indexOf(`,`);
					_rebuildChunk(+k.slice(0, i), +k.slice(i + 1));
				}
				return hit;
			},
			isSafePos: oe,
			resolveWalk: function(e, t, n, r, i = .72, a = 0, o = 2.8) {
				let s = n - e, c = r - t, l = Math.max(1, Math.ceil(Math.hypot(s, c) / .32)), u = e, d = t, f = null, p = s / l, m = c / l;
				for (let e = 0; e < l; e++) {
					let e = u + p;
					oe(e, d, i, a, o) && (u = e);
					let t = d + m;
					oe(u, t, i, a, o) && (d = t);
				}
				for (let e = 0; e < O.length; e++) {
					let t = O[e];
					if (t.damaged || t.kind !== `crates` && t.kind !== `barrel`) continue;
					let n = u - t.x, r = d - t.z;
					if (Math.abs(n) < 4.5 && Math.abs(r) < 4.5) {
						let e = Math.hypot(n, r) || 1;
						t.pushX -= n / e * 9, t.pushZ -= r / e * 9, f = t;
					}
				}
				return {
					x: u,
					z: d,
					pushedProp: f
				};
			},
			resolveFly: function(e, t, n, r, i, a, o = 1.6) {
				let s = r - e, c = i - t, l = a - n, u = Math.max(1, Math.min(12, Math.ceil(Math.hypot(s, c, l) / 2.2))), d = e, f = t, p = n;
				V.hit = !1, V.nx = 0, V.ny = 0, V.nz = 0, V.isRoof = !1, V.col = null;
				let m = s / u, h = c / u, g = l / u;
				for (let e = 0; e < u; e++) {
					let e = d + m, n = f + h, r = p + g, i = ae(e, r, o, n - o * .6, n + o * .8);
					if (i) {
						V.col = i;
						let a = (i.y1 ?? 22) + o * .7;
						if (t >= (i.y1 ?? 22) - 1.2) f = Math.max(n, a), d = e, p = r, V.hit = !0, V.ny = 1, V.isRoof = !0;
						else {
							let t = i.hw + o - Math.abs(d - i.x), n = i.hl + o - Math.abs(p - i.z);
							if (!ae(e, p, o, f - o * .6, f + o * .8)) d = e, V.nz = p >= i.z ? 1 : -1;
							else if (!ae(d, r, o, f - o * .6, f + o * .8)) p = r, V.nx = d >= i.x ? 1 : -1;
							else if (t < n) {
								let e = d >= i.x ? 1 : -1;
								d = i.x + e * (i.hw + o + .15), V.nx = e;
							} else {
								let e = p >= i.z ? 1 : -1;
								p = i.z + e * (i.hl + o + .15), V.nz = e;
							}
							V.hit = !0;
						}
						break;
					}
					d = e, f = n, p = r;
				}
				return V.x = d, V.y = f, V.z = p, V;
			},
			propBoxes: ie,
			propHeight: function(e) {
				return {
					apartment: 21.6,
					monolith: 14.1,
					silo: 12.8,
					tower: 13.4,
					arch: 10.7,
					wall: 5.4,
					beacon: 10,
					ring: 7.3,
					crates: 4.2,
					barrel: 3.2
				}[e] || 8;
			},
			propRadius: function(e) {
				return {
					apartment: 9.8,
					monolith: 5.5,
					silo: 4.8,
					tower: 4.4,
					arch: 6.2,
					wall: 5.4,
					beacon: 4,
					ring: 4.5,
					crates: 3.8,
					barrel: 3.2
				}[e] || 4.5;
			},
			groundType: function(e, t) {
				let n = e + w, r = t + T;
				if (x(n, r) < 27) return `water`;
				for (let n = 0; n < M.length; n++) {
					let r = M[n];
					if (((e - r.x) / r.rx) ** 2 + ((t - r.z) / r.rz) ** 2 < 1) return `water`;
				}
				return ae(e, t, .2, 0, 2.5) ? `building` : `ground`;
			},
			isProtectedZone: () => null,
			get landmarks() {
				return D;
			},
			get props() {
				return O;
			},
			get vehicles() {
				return k;
			},
			get trains() {
				return j;
			},
			roadZ: m,
			railZ: _,
			riverX: u,
			riverK: v,
			roadK: y,
			railK: b,
			get OX() {
				return w;
			},
			get OZ() {
				return T;
			},
			objectCount: () => k.length + j.length * 5 + O.length
		};
}

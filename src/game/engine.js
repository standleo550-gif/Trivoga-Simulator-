/**
 * Main game entry point & runtime orchestrator.
 * Connects modular data, audio, environment, WebGL, meshes, world, character,
 * interiors, game controller, UI sheets, controls, orientation, and the RAF loop.
 */
import { d, f, p, m, g, _ } from "./utils.js";
import { y, x } from "./data/catalog.js";
import { A, j, M, P } from "./data/settings.js";
import { F, I, R } from "./audio.js";
import { te, ne } from "./environment.js";
import { V } from "./data/mapData.js";
import { createThreatsSystem } from "./systems/threats.js";
import { createWebGLEngine } from "./systems/webgl.js";
import { createMeshLibrary } from "./systems/meshes.js";
import { createWorldSystem } from "./systems/world.js";
import { createCharacterSystem } from "./systems/character.js";
import { createInteriorsSystem } from "./systems/interiors.js";
import { createGameController } from "./systems/gameController.js";
import { createSheetsUI } from "./ui/sheets.js";

export function mountGame() {
	{
		let e = M(`st_set`), t = M(`st_stats`);
		e && typeof e == `object` && Object.assign(A, e), t && typeof t == `object` && Object.assign(j, t), e && !e._cleanUiV1 && (A.showLabels = !1, A._cleanUiV1 = !0, P()), e && !e._winterV1 && (A.winter = !0, A.weather = `snow`, A._winterV1 = !0, P()), e && !e._manualSpawnV1 && (A.waves = !1, A._manualSpawnV1 = !0, P()), e && !e._noAutoAirspaceV1 && (A.autoAirspace = !1, A._noAutoAirspaceV1 = !0, P()), e && !e._festiveV1 && (A.craftColor = `festive`, A._festiveV1 = !0, P()), e && !e._ctrlFixV1 && (A.autoStart = !1, A.autoAirspace = !1, A.waves = !1, A.hudLayout && delete A.hudLayout[`#spd`], A._ctrlFixV1 = !0, P()), e && !e._visualOverhaulV1 && (A.winter = !1, A.weather = `clear`, A.craftColor = `default`, A.ambientVolume = 65, A._visualOverhaulV1 = !0, P()), A.ambientVolume = d(Math.round(A.ambientVolume ?? 65), 0, 100), y[A.ttype] || (A.ttype = `komar`), x[A.icpt] || (A.icpt = `p1`), A.droneWaveN = d(Math.round(A.droneWaveN || 10), 8, 15), A.abstractWaveN = d(Math.round(A.abstractWaveN ?? 6), 0, 15), A.camSens = d(Math.round(A.camSens || 100), 40, 220), A.deadzone = d(Math.round(A.deadzone ?? 10), 0, 25);
	}
	let e = g(`#map`), t = g(`#gl`);
	if (!e || !t) return () => {};
	let n = createThreatsSystem(V);
	let r = createWebGLEngine(t);
	let _lodPauseUntil = 0;
	r && r.onContextEvent((e) => {
		let t = g(`#contextLost`);
		t && (t.style.display = e ? `flex` : `none`);
		if (!e) {
			_lodPauseUntil = performance.now() + 2500;
			i?.clearCache?.();
			s?.clearCache?.();
			a?.clear?.();
			c?.on && c.mode === `interior` && s?.id && s.enter(s.id);
		}
		R(e ? `WebGL контекст тимчасово втрачено — відновлення...` : `WebGL відновлено!`);
	});
	let i = r ? createMeshLibrary(r) : null;
	let a = r && i ? createWorldSystem(r, i, V) : null;
	let o = r && i && a ? createCharacterSystem(r, i, a) : null;
	let s = r && i && a ? createInteriorsSystem(r, i, a) : null;
	let c = r && i && a && o && s ? createGameController(r, i, a, o, s, n, V, {
		onPush: () => K.push(),
		onExitGame: () => K.exitGame(),
		onOpenSheet: (e) => K.open(e),
		onInterceptNext: (e, t) => K.intercept(e, t),
		onPauseLod: (ms = 2e3) => { _lodPauseUntil = performance.now() + ms; }
	}) : null;
	let l = [], u = (e, t, n, r) => {
		e && (e.addEventListener(t, n, r), l.push(() => e.removeEventListener(t, n, r)));
	}, C = (e) => e === `drone` ? `Дрон` : e === `fast` ? `Швидкий` : `Апарат`, w = (e, t) => {
		if (!a || !a.landmarks.length) return null;
		let n = a.landmarks[0], r = Math.hypot(n.x - e, n.z - t);
		for (let i = 1; i < a.landmarks.length; i++) {
			let o = a.landmarks[i], s = Math.hypot(o.x - e, o.z - t);
			s < r && (r = s, n = o);
		}
		return {
			...n,
			dist: Math.round(r)
		};
	}, T = () => !!c?.on, E = () => !c?.on, N = g(`#stick`), L = g(`#knob`), z = null, ee = {
		x: 0,
		y: 0
	}, ie = {
		x: 0,
		y: 0
	}, B = {
		x: 0,
		y: 0
	};
	function ae() {
		N && L && (N.classList.remove(`active`), N.style.left = ``, N.style.top = ``, N.style.bottom = ``, L.style.transform = ``);
	}
	let oe = g(`#app`), U = ``;
	function W(e, t) {
		return U === `left` ? [-t, e] : U === `right` ? [t, -e] : [e, t];
	}
	function _localPt(el, cx, cy) {
		let rc = el.getBoundingClientRect(), sx = cx - rc.left, sy = cy - rc.top;
		return U === `left` ? [rc.height - sy, sx] : U === `right` ? [sy, rc.width - sx] : [sx, sy];
	}
	function _syncRotSize() {
		oe && (oe.style.setProperty(`--rot-w`, innerHeight + `px`), oe.style.setProperty(`--rot-h`, innerWidth + `px`));
	}
	function _applyAutoLand() {
		_syncRotSize(), U = ``, oe?.classList.remove(`css-rot-left`, `css-rot-right`), oe?.classList.toggle(`is-land`, innerWidth > innerHeight), se();
	}
	function se() {
		let e = g(`#bOrient`);
		if (!e) return;
		U ? (e.textContent = `⇅ Звичайно`, e.setAttribute(`aria-label`, `Повернути звичайний режим екрана`)) : innerWidth > innerHeight ? (e.textContent = `⛶ Екран`, e.setAttribute(`aria-label`, `Повноекранний режим`)) : (e.textContent = `↻ Альбом`, e.setAttribute(`aria-label`, `Повернути екран горизонтально`));
	}
	function ce(e, t = !1) {
		A.orientMode = e, P(), _syncRotSize(), U = ``, oe?.classList.remove(`css-rot-left`, `css-rot-right`, `is-land`);
		let n = screen.orientation;
		if (e === `auto` || !e) {
			try {
				window.AndroidBridge?.setOrientation?.(`landscape`);
				n?.unlock?.();
			} catch {}
			_applyAutoLand(), setTimeout(() => {
				_syncRotSize(), K.fit(), E() && K.drawMap();
			}, 100), t && R(`Орієнтація: авто`);
			return;
		}
		if (e === `left` || e === `right`) try { window.AndroidBridge?.setOrientation?.(e); } catch {}
		if (e === `css-left` || e === `css-right`) {
			_syncRotSize(), U = e === `css-left` ? `left` : `right`, oe?.classList.add(e === `css-left` ? `css-rot-left` : `css-rot-right`, `is-land`), se(), setTimeout(() => {
				_syncRotSize(), K.fit(), E() && K.drawMap();
			}, 80), t && R(e === `css-left` ? `Екран повернуто вліво` : `Екран повернуто вправо`);
			return;
		}
		let r = e === `left` ? `landscape-secondary` : `landscape-primary`, i = () => {
			n?.lock ? n.lock(r).catch(() => n.lock(`landscape`)).then(() => {
				_syncRotSize(), oe?.classList.add(`is-land`), t && R(`Горизонтальний режим увімкнено`);
			}).catch(() => {
				_syncRotSize(), U = e === `left` ? `left` : `right`, oe?.classList.add(e === `left` ? `css-rot-left` : `css-rot-right`, `is-land`), t && R(e === `left` ? `Повернуто вліво (CSS-режим)` : `Повернуто вправо (CSS-режим)`);
			}).finally(() => {
				se(), setTimeout(() => {
					_syncRotSize(), K.fit(), E() && K.drawMap();
				}, 120);
			}) : (_syncRotSize(), U = e === `left` ? `left` : `right`, oe?.classList.add(e === `left` ? `css-rot-left` : `css-rot-right`, `is-land`), se(), setTimeout(() => {
				_syncRotSize(), K.fit(), E() && K.drawMap();
			}, 80), t && R(`Повернуто горизонтально`));
		};
		!document.fullscreenElement && document.documentElement.requestFullscreen ? document.documentElement.requestFullscreen().then(i).catch(i) : i();
	}
	function G(e, t) {
		let [n, r] = W(e - ee.x, t - ee.y), i = Math.hypot(n, r), a = Math.min(i, 48), o = Math.atan2(r, n), s = i > .01 ? Math.cos(o) * a / 48 : 0, c = i > .01 ? Math.sin(o) * a / 48 : 0, l = Math.hypot(s, c), u = d(A.deadzone / 100, 0, .35);
		if (l < u) ie.x = 0, ie.y = 0;
		else {
			let e = ((l - u) / (1 - u)) ** 1.3;
			ie.x = s / l * e, ie.y = c / l * e;
		}
		L && (L.style.transform = `translate3d(${(s * 42).toFixed(1)}px,${(c * 42).toFixed(1)}px,0)`);
	}
	let K = createSheetsUI({
		e, n, r, i, a, s, c, C, w, se, ce, ae,
		onResetLod: () => { Se = 0; Ce = 0; }
	});
	window.handleAndroidBack = () => {
		let _mm = g(`#mpModal`);
		if (_mm && _mm.style.display === `flex`) return (_mm.style.display = `none`, !0);
		let _qm = g(`#questModal`);
		if (_qm && _qm.style.display === `flex`) return (_qm.style.display = `none`, !0);
		let e = g(`#benchModal`);
		return e && e.style.display === `flex` ? (e.style.display = `none`, !0) : K.sheetName ? (K.close(), !0) : c?.photoMode ? (c.togglePhoto(!1), !0) : c?.on && c.mode === `interior` ? (c.exitInterior(), !0) : c?.on ? (K.exitGame(), !0) : !1;
	}, window.applySafeInsets = (e, t, n, r) => {
		let i = document.documentElement.style;
		i.setProperty(`--sat`, e + `px`), i.setProperty(`--sar`, t + `px`), i.setProperty(`--sab`, n + `px`), i.setProperty(`--sal`, r + `px`);
	}, window.onScreenshotSaved = (e, t) => {
		R(e ? `📸 Скріншот збережено в галерею!` : t || `Помилка збереження`);
	};
	let le = (e) => {
		e.stopPropagation();
	};
	_(`#game button, #menu button, #sheet, #mini, #benchModal`).forEach((e) => {
		u(e, `pointerdown`, le);
	});
	{
		let t = /* @__PURE__ */ new Map(), n = 0, r = !1, i = 0;
		u(e, `pointerdown`, (a) => {
			if (!E()) return;
			F.init(), e.setPointerCapture?.(a.pointerId);
			let o = e.getBoundingClientRect();
			t.size || (n = 0, r = !1);
			let s = a.clientX - o.left, c = a.clientY - o.top, l = U === `left` ? [o.height - c, s] : U === `right` ? [c, o.width - s] : [s, c];
			t.set(a.pointerId, l), t.size > 1 && (r = !0, i = 0);
		}), u(e, `pointermove`, (a) => {
			let o = t.get(a.pointerId);
			if (!o) return;
			let s = e.getBoundingClientRect(), c = a.clientX - s.left, l = a.clientY - s.top, u = U === `left` ? [s.height - l, c] : U === `right` ? [l, s.width - c] : [c, l], f = u[0] - o[0], p = u[1] - o[1];
			if (t.set(a.pointerId, u), n += Math.abs(f) + Math.abs(p), t.size === 1 && !r) {
				let e = Math.cos(-K.view.rot), t = Math.sin(-K.view.rot), n = f * e - p * t, r = f * t + p * e;
				K.view.x = d(K.view.x - n / K.view.z, 0, V.W), K.view.y = d(K.view.y - r / K.view.z, 0, V.H);
			} else if (t.size >= 2) {
				let [e, n] = [...t.values()], r = Math.hypot(e[0] - n[0], e[1] - n[1]);
				i > 1 && K.zoom(r / i, (e[0] + n[0]) / 2, (e[1] + n[1]) / 2), i = r;
			}
		});
		let a = (e) => {
			let a = t.get(e.pointerId);
			a && (t.delete(e.pointerId), i = 0, !t.size && !r && n < 12 && e.type === `pointerup` && K.tap(a[0], a[1]));
		};
		u(e, `pointerup`, a), u(e, `pointercancel`, a), u(e, `lostpointercapture`, a), u(e, `wheel`, (t) => {
			t.preventDefault();
			let [wx, wy] = _localPt(e, t.clientX, t.clientY);
			K.zoom(t.deltaY < 0 ? 1.12 : .89, wx, wy);
		}, { passive: !1 });
	}
	u(N, `pointerdown`, (e) => {
		if (!T() || c?.photoMode) return;
		e.preventDefault(), e.stopPropagation(), z = e.pointerId;
		try { N?.setPointerCapture?.(e.pointerId); } catch {}
		F.init();
		let t = N.getBoundingClientRect();
		ee = {
			x: t.left + t.width / 2,
			y: t.top + t.height / 2
		}, N?.classList.add(`active`), G(e.clientX, e.clientY);
	}), u(N, `pointermove`, (e) => {
		e.pointerId === z && (e.preventDefault(), G(e.clientX, e.clientY));
	});
	let ue = (e) => {
		e.pointerId === z && (z = null, ie.x = 0, ie.y = 0, ae());
	};
	u(N, `pointerup`, ue), u(N, `pointercancel`, ue), u(N, `lostpointercapture`, ue);
	let de = /* @__PURE__ */ new Map(), fe = {
		x: 0,
		y: 0,
		t: 0,
		moved: !1
	}, q = {
		yaw: 0,
		pitch: 0
	}, pe = 0;
	let applyCamDrag = (dx, dy) => {
		if (!c) return;
		let i = A.camSens / 100 * .0056, a = -dx * i, o = dy * i;
		let isAirFpv = (c.mode === `drone` || c.mode === `intercept`) && c.camMode === 1;
		c.mode === `free` ? (c.freePos.yaw += a, c.freePos.pitch = d(c.freePos.pitch - o, -1.25, .9), q.yaw = 0, q.pitch = 0)
			: c.mode === `turret` ? (c.camYaw += a, c.camPitch = d(c.camPitch - o, -.08, 1.25), q.yaw = 0, q.pitch = 0)
			: isAirFpv ? (c.camYaw += a, c.camPitch = d(c.camPitch - o, -1.05, 1.15), q.yaw = 0, q.pitch = 0)
			: c.mode === `character` && c.charCamMode === 1 ? (c.camYaw += a, c.camPitch = d(c.camPitch - o, -.85, 1.25), q.yaw = 0, q.pitch = 0)
			: (c.camYaw += a, c.camPitch = d(c.camPitch + o, -.35, 1.2), q.yaw = 0, q.pitch = 0);
	};
	let _camZone = g(`#camTouchZone`);
	if (_camZone) {
		let _czId = null, _czX = 0, _czY = 0;
		u(_camZone, `pointerdown`, (e) => {
			if (!T() || !c || (c.photoMode && !c.isPhotoFree?.())) return;
			e.preventDefault(), e.stopPropagation();
			c.cancelCamCenter?.();
			F.init();
			_czId = e.pointerId, _czX = e.clientX, _czY = e.clientY;
			_camZone.classList.add(`active`);
			try { _camZone.setPointerCapture(e.pointerId); } catch {}
		}), u(_camZone, `pointermove`, (e) => {
			if (_czId !== e.pointerId || !T() || !c) return;
			e.preventDefault(), e.stopPropagation();
			let [dx, dy] = W(e.clientX - _czX, e.clientY - _czY);
			_czX = e.clientX, _czY = e.clientY;
			applyCamDrag(dx, dy);
		});
		let _czEnd = (e) => {
			if (_czId !== e.pointerId) return;
			e.stopPropagation(), _czId = null, _camZone.classList.remove(`active`);
		};
		u(_camZone, `pointerup`, _czEnd), u(_camZone, `pointercancel`, _czEnd), u(_camZone, `lostpointercapture`, _czEnd);
	}
	u(t, `pointerdown`, (e) => {
		if (!T() || !c) return;
		c.cancelCamCenter?.();
		F.init();
		try { t.setPointerCapture?.(e.pointerId); } catch {}
		let n = c.mode !== `observer` && !c.photoMode;
		let _appEl = oe || t, [_lx, _ly] = _localPt(_appEl, e.clientX, e.clientY), _lw = U ? _appEl.clientWidth : innerWidth, _lh = U ? _appEl.clientHeight : innerHeight;
		if (A.floatingStick && n && z === null && _lx < _lw * .40 && _ly > 72 && _ly < _lh - 82) z = e.pointerId, ee = {
			x: e.clientX,
			y: e.clientY
		}, N && (N.classList.add(`active`), N.style.left = `${_lx - (N.offsetWidth || 92) / 2}px`, N.style.top = `${_ly - (N.offsetHeight || 92) / 2}px`, N.style.bottom = `auto`), G(e.clientX, e.clientY);
		else if (de.set(e.pointerId, {
			x: e.clientX,
			y: e.clientY
		}), de.size === 1) fe = {
			x: e.clientX,
			y: e.clientY,
			t: performance.now(),
			moved: !1
		}, q.yaw = 0, q.pitch = 0;
		else if (de.size === 2) {
			let e = [...de.values()];
			pe = Math.hypot(e[0].x - e[1].x, e[0].y - e[1].y);
		}
	}), u(t, `pointermove`, (e) => {
		if (!T() || !c) return;
		if (e.pointerId === z) {
			G(e.clientX, e.clientY);
			return;
		}
		let t = de.get(e.pointerId);
		if (!t) return;
		if (de.size >= 2) {
			de.set(e.pointerId, {
				x: e.clientX,
				y: e.clientY
			});
			let t = [...de.values()], n = Math.hypot(t[0].x - t[1].x, t[0].y - t[1].y);
			if (pe > 1) {
				let e = c.mode === `interior` ? 3.8 : 8;
				c.camDist = d(c.camDist * (pe / Math.max(10, n)), e, 260);
			}
			pe = n, fe.moved = !0;
			return;
		}
		let [n, r] = W(e.clientX - t.x, e.clientY - t.y);
		t.x = e.clientX, t.y = e.clientY, Math.hypot(e.clientX - fe.x, e.clientY - fe.y) > 9 && (fe.moved = !0);
		applyCamDrag(n, r);
	});
	let me = (e) => {
		if (e.pointerId === z) z = null, ie.x = 0, ie.y = 0, ae();
		else if (de.has(e.pointerId) && (de.delete(e.pointerId), de.size === 0 && !fe.moved && performance.now() - fe.t < 260 && c)) {
			if (K.sheetName) {
				K.close();
				return;
			}
			c.mode === `intercept` ? c.tapTarget(e.clientX, e.clientY) : c.pickPropAt(e.clientX, e.clientY);
		}
	};
	u(t, `pointerup`, me), u(t, `pointercancel`, me), u(t, `lostpointercapture`, me), u(t, `wheel`, (e) => {
		if (!T() || !c) return;
		e.preventDefault();
		let t = c.mode === `interior` ? 3.8 : 8;
		c.camDist = d(c.camDist * (e.deltaY > 0 ? 1.12 : .89), t, 260);
	}, { passive: !1 });
	let he = (e, t) => {
		if (!e) return;
		let pid = null;
		u(e, `pointerdown`, (n) => {
			n.preventDefault(), n.stopPropagation(), pid = n.pointerId;
			try { e.setPointerCapture?.(n.pointerId); } catch {}
			c && (c.freeUp = t);
		});
		let n = (ev) => {
			if (pid !== null && ev?.pointerId !== void 0 && ev.pointerId !== pid) return;
			pid = null, c && c.freeUp === t && (c.freeUp = 0);
		};
		u(e, `pointerup`, n), u(e, `pointercancel`, n), u(e, `lostpointercapture`, n);
	};
	he(g(`#elevUp`), 1), he(g(`#elevDn`), -1);
	let ge = g(`#fireBtn`);
	if (ge) {
		let _fid = null, _fx = 0, _fy = 0;
		u(ge, `pointerdown`, (e) => {
			e.preventDefault(), e.stopPropagation(), _fid = e.pointerId, _fx = e.clientX, _fy = e.clientY, ge.setPointerCapture?.(e.pointerId), ge.classList.add(`firing`), F.init(), c?.setTurretFire(!0);
		}), u(ge, `pointermove`, (e) => {
			if (_fid !== e.pointerId || !c || c.mode !== `turret`) return;
			e.preventDefault(), e.stopPropagation();
			let [n, r] = W(e.clientX - _fx, e.clientY - _fy);
			_fx = e.clientX, _fy = e.clientY;
			let i = A.camSens / 100 * .0052;
			c.camYaw -= n * i, c.camPitch = d(c.camPitch - r * i, -.08, 1.25);
		});
		let e = (t) => {
			if (_fid !== null && t?.pointerId !== void 0 && t.pointerId !== _fid) return;
			_fid = null, ge.classList.remove(`firing`), c?.setTurretFire(!1);
		};
		u(ge, `pointerup`, e), u(ge, `pointercancel`, e), u(ge, `lostpointercapture`, e);
	}
	let _e = /* @__PURE__ */ new Set();
	u(window, `keydown`, (e) => {
		if (document.activeElement?.tagName !== `INPUT` && c?.on) {
			if (_e.add(e.code), e.code === `Space` && (c.mode === `intercept` ? !e.repeat && (e.preventDefault(), c.setAuto(!g(`#auto`)?.classList.contains(`on`))) : c.mode === `drone` ? !e.repeat && (e.preventDefault(), c.diveDrone()) : c.mode === `turret` && (e.preventDefault(), c.setTurretFire(!0), ge?.classList.add(`firing`))), !e.repeat && e.code === `KeyF`) {
				if (c.mode === `intercept`) c.setBoost(!g(`#boost`)?.classList.contains(`on`));
				else if (c.mode === `interior`) c.toggleDoor() || c.exitInterior();
				else if (c.mode === `character` && s && o) {
					let e = s.nearbyEntrance(o.x, o.z);
					e && c.enterInterior(e.id);
				}
			}
			!e.repeat && (e.code === `KeyE` && c.mode === `intercept` && c.detonate(), e.code === `KeyG` && (c.mode === `drone` ? c.dropFlares() : c.mode === `character` && c.toggleCharScan()), e.code === `KeyT` && c.mode === `character` && c.toggleCharAuto(), e.code === `KeyB` && c.mode !== `intercept` && c.mode !== `interior` && c.demoBlast(), e.code === `BracketLeft` && c.mode === `drone` && c.cycleDrone(-1), e.code === `BracketRight` && c.mode === `drone` && c.cycleDrone(1), e.code === `KeyM` && c.mode === `drone` && c.toggleWpPick(), e.code === `KeyO` && c.mode !== `intercept` && c.returnToOverview(), e.code === `KeyV` && (c.mode === `drone` ? c.cycleDroneCam() : c.mode === `character` ? c.cycleCharCam() : c.mode === `interior` && c.toggleInteriorCam()), e.code === `KeyR` && c.mode !== `interior` && c.restoreDecorations(), e.code === `KeyP` && c.togglePhoto(), e.code === `KeyL` && c.mode === `turret` && c.toggleSearchlight(), e.code === `KeyN` && c.mode === `turret` && c.toggleThermal(), e.code === `Escape` && window.handleAndroidBack?.(), e.code === `Tab` && c.mode === `intercept` && (e.preventDefault(), c.next()));
		}
	}), u(window, `keyup`, (e) => {
		let t = e.code;
		_e.delete(t), t === `Space` && c?.mode === `turret` && (c.setTurretFire(!1), ge?.classList.remove(`firing`)), c?.mode === `free` && (t === `KeyE` || t === `KeyQ`) && (c.freeUp = +!!_e.has(`KeyE`) + (_e.has(`KeyQ`) ? -1 : 0));
	}), u(g(`#zin`), `click`, () => K.zoom(1.35)), u(g(`#zout`), `click`, () => K.zoom(.74)), u(g(`#zfit`), `click`, () => K.fit()), u(g(`#zrotL`), `click`, () => K.rotateMap(-.32)), u(g(`#zrotR`), `click`, () => K.rotateMap(.32)), u(g(`#bLaunch`), `click`, () => {
		F.init(), K.launch();
	}), u(g(`#bWave`), `click`, () => {
		F.init(), n.customWave(A.droneWaveN, A.abstractWaveN), K.close();
	}), u(g(`#bEnter3D`), `click`, () => {
		F.init();
		let rm = g(`#roleModal`);
		rm ? rm.style.display = `flex` : c?.enterWorld(`character`);
	}), u(g(`#roleCancel`), `click`, () => {
		let rm = g(`#roleModal`);
		rm && (rm.style.display = `none`);
	}), u(g(`#carCancel`), `click`, () => {
		let cm = g(`#carModal`);
		cm && (cm.style.display = `none`);
	}), _(`#roleModal [data-role]`).forEach((el) => u(el, `click`, () => {
		F.init();
		let rm = g(`#roleModal`);
		rm && (rm.style.display = `none`), c?.selectRole(el.dataset.role || `civilian`);
	})), _(`#carModal [data-car]`).forEach((el) => u(el, `click`, () => {
		F.init();
		let cm = g(`#carModal`);
		cm && (cm.style.display = `none`), c?.spawnCar(el.dataset.car || `sedan`);
	})), u(g(`#pistolBtn`), `click`, () => {
		F.init(), c?.togglePistol();
	}), u(g(`#weaponSwitchBtn`), `click`, () => {
		F.init();
		if (A.samUnlocked || (j.turretDown || 0) >= 50) window.__openQuestModal && window.__openQuestModal();
		else c?.switchCharWeapon();
	}), (() => {
		const openQ = () => {
			F.init(), c?.setCharFire(!1);
			let td = j.turretDown || 0, unlocked = A.samUnlocked || td >= 50;
			let pct = Math.min(100, Math.round((td / 50) * 100));
			let bar = g(`#qBarFill`), st = g(`#qStatus`), sp = g(`#qSpawnSam`), ps = g(`#qPickSam`);
			bar && (bar.style.width = pct + `%`, bar.classList.toggle(`done`, unlocked));
			st && (st.textContent = unlocked ? `✅ ВИКОНАНО! Збито з турелі: ${td} / 50` : `Збито з турелі: ${td} / 50 (падіння не рахується)`);
			sp && (sp.style.display = unlocked ? `` : `none`);
			ps && (ps.textContent = unlocked ? `🛡️ ПВО (ракетна)` : `🔒 ПВО (${td}/50)`, ps.classList.toggle(`locked`, !unlocked));
			let qm = g(`#questModal`); qm && (qm.style.display = `flex`);
		};
		window.__openQuestModal = openQ;
		const closeQ = () => { let qm = g(`#questModal`); qm && (qm.style.display = `none`); };
		u(g(`#questBtn`), `click`, openQ);
		u(g(`#questClose`), `click`, closeQ);
		u(g(`#qSpawnSam`), `click`, () => { closeQ(); c?.mode !== `character` && c?.enterWorld(`character`); c?.spawnCar(`sam`); });
		u(g(`#qPickRifle`), `click`, () => { closeQ(); c?.mode !== `character` && c?.enterWorld(`character`); c?.setCharWeapon(`rifle`); });
		u(g(`#qPickBazooka`), `click`, () => { closeQ(); c?.mode !== `character` && c?.enterWorld(`character`); c?.setCharWeapon(`bazooka`); });
		u(g(`#qPickTurret`), `click`, () => { closeQ(); c?.enterWorld(`turret`); });
		u(g(`#qPickSam`), `click`, () => { closeQ(); c?.mode !== `character` && c?.enterWorld(`character`); c?.spawnCar(`sam`); });
	})(), (() => {
		const mp = window.__mp = window.__mp || { signedIn: !1, userId: ``, displayName: ``, roomId: ``, room: null, players: [], error: ``, lastSync: 0, lastSig: `` };
		const esc = (v) => String(v || ``).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
		const modeIcon = (m, cm) => m === `turret` ? `🚙 Турель` : m === `drone` ? `🛸 Дрон` : m === `intercept` ? `🎯 Перехопл.` : cm ? `🚗 Авто` : `🪖 Пішки`;
		const syncBtn = () => {
			let b = g(`#mpBtn`);
			if (!b) return;
			b.classList.toggle(`in-room`, !!mp.roomId);
			b.textContent = mp.roomId ? `🌐 ${mp.roomId} (${mp.players.length || 1})` : `🌐 Онлайн`;
		};
		const renderMp = () => {
			syncBtn();
			let body = g(`#mpBody`);
			if (!body) return;
			let errHtml = mp.error ? `<div class="mp-err">${esc(mp.error)}</div>` : ``;
			if (!window.AndroidBridge || !window.AndroidBridge.mpGetState) {
				body.innerHTML = `<div class="mp-note">Онлайн-мультиплеєр працює в Android-додатку «Симулятор тривог».</div>`;
				return;
			}
			if (!mp.signedIn) {
				body.innerHTML = `${errHtml}<div class="mp-note">Увійдіть через Google, щоб грати разом із друзями в одній кімнаті та бачити одне одного на карті!</div><button id="mpGoogleBtn" class="wide mp-primary">🔐 Увійти через Google</button>`;
				u(g(`#mpGoogleBtn`), `click`, () => { mp.error = ``; window.AndroidBridge.mpRequestSignIn(); });
				return;
			}
			if (!mp.roomId) {
				body.innerHTML = `${errHtml}<div class="mp-user"><span>👤 ${esc(mp.displayName || `Гравець`)}</span><button id="mpSignOutBtn" class="mp-mini-btn">Вийти</button></div><div class="mp-sec">Створити нову кімнату</div><div class="mp-row"><input id="mpRoomName" class="mp-in" maxlength="32" placeholder="Назва (напр. Київ ППО)" value="Загін ППО"><button id="mpCreateBtn" class="mp-primary">➕ Створити</button></div><div class="mp-sec">Приєднатися за кодом</div><div class="mp-row"><input id="mpJoinCode" class="mp-in mp-code-in" maxlength="8" placeholder="Код (A7K4P9)"><button id="mpJoinBtn" class="mp-green">🚪 Увійти</button></div>`;
				u(g(`#mpSignOutBtn`), `click`, () => { mp.error = ``; window.AndroidBridge.mpSignOut(); });
				u(g(`#mpCreateBtn`), `click`, () => { mp.error = ``; let nm = g(`#mpRoomName`)?.value || `Загін ППО`; window.AndroidBridge.mpCreateRoom(nm); });
				u(g(`#mpJoinBtn`), `click`, () => { mp.error = ``; let cd = (g(`#mpJoinCode`)?.value || ``).trim().toUpperCase(); window.AndroidBridge.mpJoinRoom(cd); });
				return;
			}
			let rm = mp.room || {};
			let rows = (mp.players || []).map((pl) => `<div class="mp-pl"><span>${pl.userId === rm.hostUid ? `👑 ` : ``}${esc(pl.displayName)} ${pl.userId === mp.userId ? `<small>(ви)</small>` : ``}</span><span>${modeIcon(pl.mode, pl.carModel)} · 🎯 ${pl.down || 0}</span></div>`).join(``) || `<div class="mp-note">Очікуємо гравців...</div>`;
			body.innerHTML = `${errHtml}<div class="mp-code-box"><div><small>КОД КІМНАТИ</small><div class="mp-code">${esc(mp.roomId)}</div></div><button id="mpCopyBtn" class="mp-primary">📋 Копіювати</button></div><div class="mp-stats">Спільний рахунок: <b>${rm.sharedScore || 0}</b> · Підбито: <b>${rm.sharedDown || 0}</b> · Гравців: <b>${(rm.memberUids || []).length || mp.players.length}/${rm.maxPlayers || 4}</b></div><div class="mp-list">${rows}</div><button id="mpLeaveBtn" class="wide mp-danger">🚪 Вийти з кімнати</button>`;
			u(g(`#mpCopyBtn`), `click`, () => { try { navigator.clipboard?.writeText(mp.roomId); R(`Код скопійовано: ${mp.roomId}`); } catch { R(`Код кімнати: ${mp.roomId}`); } });
			u(g(`#mpLeaveBtn`), `click`, () => { mp.error = ``; window.AndroidBridge.mpLeaveRoom(); });
		};
		window.__onMpEvent = (evt, data) => {
			if (evt === `error`) { mp.error = data?.message || `Помилка мультиплеєру`; R(mp.error); renderMp(); return; }
			if (evt === `game_event`) {
				if (data?.eventType === `spawn`) c?.launchWorldThreat(data.targetType || `shahed`, data);
				else if (data?.eventType === `hit`) c?.mpHitRemote(data);
				return;
			}
			mp.error = ``;
			if (data && typeof data === `object`) {
				mp.signedIn = !!data.signedIn;
				mp.userId = data.userId || ``;
				mp.displayName = data.displayName || ``;
				mp.roomId = data.roomId || ``;
				mp.room = data.room || null;
				mp.players = Array.isArray(data.players) ? data.players : [];
			}
			if (evt === `room_joined`) R(`🌐 Ви у кімнаті ${mp.roomId}! Поділіться кодом із друзями`);
			if (evt === `room_left`) R(`Ви вийшли з онлайн-кімнати`);
			renderMp();
		};
		const openMp = () => {
			F.init(), c?.setCharFire(!1);
			if (window.AndroidBridge?.mpGetState) {
				try { window.__onMpEvent(`auth`, JSON.parse(window.AndroidBridge.mpGetState())); } catch {}
			}
			renderMp();
			let m = g(`#mpModal`); m && (m.style.display = `flex`);
		};
		const closeMp = () => { let m = g(`#mpModal`); m && (m.style.display = `none`); };
		u(g(`#mpBtn`), `click`, openMp);
		u(g(`#mpClose`), `click`, closeMp);
		setInterval(() => {
			if (!mp.roomId || !mp.signedIn || !window.AndroidBridge?.mpSyncPlayer || !c?.on) return;
			let now = Date.now();
			if (now - mp.lastSync < 600) return;
			let ps = c.getLocalPose();
			let sig = `${Math.round(ps.x)},${Math.round(ps.y)},${Math.round(ps.z)},${(ps.yaw || 0).toFixed(1)},${ps.mode},${ps.carModel},${j.score},${j.down}`;
			if (sig === mp.lastSig && now - mp.lastSync < 4000) return;
			mp.lastSync = now, mp.lastSig = sig;
			window.AndroidBridge.mpSyncPlayer(ps.x || 0, ps.y || 0, ps.z || 0, ps.yaw || 0, ps.mode || `character`, ps.carModel || ``, j.score || 0, j.down || 0);
		}, 650);
		syncBtn();
	})(), u(g(`#quickIcptBtn`), `click`, () => {
		F.init(), K.open(`icpt`);
	}), (() => {
		for (let [id, key] of [[`#carLeft`, `l`], [`#carRight`, `r`], [`#carGas`, `g`], [`#carBrake`, `b`]]) {
			let el = g(id); if (!el) continue;
			let pid = null;
			let dn = (ev) => { ev.preventDefault(); ev.stopPropagation(); pid = ev.pointerId; el.classList.add(`act`); try { el.setPointerCapture(ev.pointerId); } catch {} c?.setPedal(key, !0); };
			let up = (ev) => { if (pid !== null && ev?.pointerId !== void 0 && ev.pointerId !== pid) return; ev.stopPropagation(); pid = null; el.classList.remove(`act`); c?.setPedal(key, !1); };
			u(el, `pointerdown`, dn), u(el, `pointerup`, up), u(el, `pointercancel`, up), u(el, `lostpointercapture`, up);
		}
	})(), (() => {
		const IDS = [`#stick`, `#fireBtn`, `#carSteer`, `#carPedals`, `#spd`, `#mini`, `#questBtn`, `#mpBtn`, `.action-col`, `#topRightBar`];
		let editing = !1, selEl = null;
		const applyLayout = () => {
			let L = A.hudLayout || {};
			for (let sel of IDS) {
				let el = g(sel); if (!el) continue;
				let cfg = L[sel];
				if (cfg && (cfg.x || cfg.y || (cfg.s && cfg.s !== 1))) el.style.transform = `translate(${cfg.x || 0}px,${cfg.y || 0}px) scale(${cfg.s || 1})`;
				else el.style.transform = ``;
			}
		};
		applyLayout();
		let drag = null;
		const setEditing = (on) => {
			editing = on, g(`#game`)?.classList.toggle(`hud-editing`, on);
			let bar = g(`#hudEditBar`); bar && (bar.style.display = on ? `flex` : `none`);
			IDS.forEach((sel) => {
				let el = g(sel); if (!el) return;
				el.classList.toggle(`hud-draggable`, on);
				if (on) { el.dataset.prevDisp = el.style.display; if (el.style.display === `none`) el.style.display = sel === `#carSteer` || sel === `#carPedals` || sel === `#fireBtn` ? `flex` : ``; }
				else { el.classList.remove(`hud-sel`); if (el.dataset.prevDisp !== undefined) { el.style.display = el.dataset.prevDisp; delete el.dataset.prevDisp; } }
			});
			on || (c?.syncControls(), P(), R(`Збережено розташування кнопок!`));
		};
		window.__openHudEditor = () => setEditing(!0);
		u(g(`#hudEditBtn`), `click`, () => { F.init(), setEditing(!editing); });
		u(g(`#hudDone`), `click`, () => { F.click(), setEditing(!1); });
		u(g(`#hudReset`), `click`, () => { F.click(), A.hudLayout = {}, applyLayout(), P(), R(`Кнопки скинуто до стандарту`); });
		u(g(`#hudScaleDn`), `click`, () => { if (!selEl) return; let key = selEl.dataset.hudSel, cfg = (A.hudLayout ||= {})[key] ||= { x: 0, y: 0, s: 1 }; cfg.s = Math.max(.6, Math.round((cfg.s - .1) * 10) / 10); applyLayout(); });
		u(g(`#hudScaleUp`), `click`, () => { if (!selEl) return; let key = selEl.dataset.hudSel, cfg = (A.hudLayout ||= {})[key] ||= { x: 0, y: 0, s: 1 }; cfg.s = Math.min(1.6, Math.round((cfg.s + .1) * 10) / 10); applyLayout(); });
		for (let sel of IDS) {
			let el = g(sel); if (!el) continue;
			el.dataset.hudSel = sel;
			u(el, `pointerdown`, (ev) => {
				if (!editing) return;
				ev.preventDefault(); ev.stopPropagation();
				IDS.forEach((s2) => g(s2)?.classList.remove(`hud-sel`));
				el.classList.add(`hud-sel`); selEl = el;
				let cfg = (A.hudLayout ||= {})[sel] ||= { x: 0, y: 0, s: 1 };
				drag = { el, sel, sx: ev.clientX, sy: ev.clientY, bx: cfg.x || 0, by: cfg.y || 0 };
				try { el.setPointerCapture(ev.pointerId); } catch {}
			}, !0);
			u(el, `pointermove`, (ev) => {
				if (!editing || !drag || drag.el !== el) return;
				ev.preventDefault(); ev.stopPropagation();
				let cfg = A.hudLayout[drag.sel];
				cfg.x = Math.round(drag.bx + (ev.clientX - drag.sx));
				cfg.y = Math.round(drag.by + (ev.clientY - drag.sy));
				applyLayout();
			}, !0);
			let endD = () => { drag = null; };
			u(el, `pointerup`, endD, !0), u(el, `pointercancel`, endD, !0);
		}
	})(), (() => { let sb = g(`#charShootBtn`); if (!sb) return; let pid = null; let dn = (ev) => { ev.preventDefault(); ev.stopPropagation(); F.init(); pid = ev.pointerId; sb.classList.add(`act`); try { sb.setPointerCapture(ev.pointerId); } catch {} c?.setCharFire(!0); }; let up = (ev) => { if (pid !== null && ev.pointerId !== pid) return; ev.stopPropagation(); pid = null; sb.classList.remove(`act`); c?.setCharFire(!1); }; u(sb, `pointerdown`, dn), u(sb, `pointerup`, up), u(sb, `pointercancel`, up), u(sb, `lostpointercapture`, up); })(), u(g(`#carSpawnBtn`), `click`, () => {
		F.init(), c?.setCharFire(!1);
		let td = j.turretDown || 0, unlocked = A.samUnlocked || td >= 50, sub = g(`#carSamSub`), btn = g(`#carSamBtn`);
		sub && (sub.textContent = unlocked ? `✅ Ракетне ПВО (перезарядка 10с)` : `🔒 50 шахедів з турелі (${td}/50)`);
		btn && btn.classList.toggle(`locked`, !unlocked);
		let cm = g(`#carModal`);
		cm && (cm.style.display = `flex`);
	}), u(g(`#carUseBtn`), `click`, () => {
		F.init(), c?.toggleCarUse();
	}), u(g(`#carBoomBtn`), `click`, () => {
		F.init(), c?.explodeActiveCar();
	}), u(g(`#bTurret`), `click`, () => {
		F.init(), c?.enterWorld(`turret`);
	}), u(g(`#bIcpt`), `click`, () => {
		F.init(), K.open(`icpt`);
	}), u(g(`#nextTurret`), `click`, () => {
		F.init(), c?.cycleTurretSlot();
	}), u(g(`#spawnThreatBtn`), `click`, () => {
		F.init(), c?.launchWorldThreat(y[A.ttype] ? A.ttype : `shahed`);
	}), u(g(`#searchlightBtn`), `click`, () => {
		F.init(), c?.toggleSearchlight();
	}), u(g(`#thermalBtn`), `click`, () => {
		F.init(), c?.toggleThermal();
	}), u(g(`#aiTurretBtn`), `click`, () => {
		F.init(), c?.toggleAiTurrets();
	}), u(g(`#bOrient`), `click`, () => {
		F.init();
		U ? ce(`auto`, !0) : innerWidth > innerHeight ? window.AndroidBridge?.toggleFullscreen ? (K._fs = !K._fs, window.AndroidBridge.toggleFullscreen(K._fs)) : document.fullscreenElement ? document.exitFullscreen().catch(() => {}) : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(() => R(`Повний екран недоступний`)) : ce(`right`, !0);
	}), _(`[data-tab]`).forEach((e) => {
		u(e, `click`, () => {
			let t = e.dataset.tab;
			t && (K.sheetName === t ? K.close() : K.open(t));
		});
	}), u(g(`#auto`), `click`, () => {
		c && (c.setAuto(!g(`#auto`)?.classList.contains(`on`)), I(25));
	}), u(g(`#exit`), `click`, () => K.exitGame()), u(g(`#boost`), `click`, () => {
		c && (c.setBoost(!g(`#boost`)?.classList.contains(`on`)), I(25));
	}), u(g(`#boom`), `click`, () => c?.detonate()), (() => {
		let _spdBox = g(`#spd`), _spdR = g(`#spdR`), _spdTrack = g(`#spdTrack`);
		if (!_spdBox || !_spdR || !_spdTrack) return;
		let _dragId = null;
		let _applyAt = (cx, cy) => {
			if (!c) return;
			let h = _spdTrack.clientHeight || 1;
			let [, ly] = _localPt(_spdTrack, cx, cy);
			let frac = d(1 - ly / h, 0, 1);
			let pct = Math.round(frac * 20) * 5;
			c.setSpeedPct(pct);
		};
		u(_spdR, `input`, (e) => {
			if (!c) return;
			let maxS = Math.max(1, Number(_spdR.max) || 1);
			let pct = Math.round(d(Number(e.target.value) / maxS, 0, 1) * 20) * 5;
			c.setSpeedPct(pct);
		}), u(_spdBox, `pointerdown`, (e) => {
			if (e.button && e.button !== 0) return;
			e.preventDefault(), e.stopPropagation(), _dragId = e.pointerId;
			try {
				_spdBox.setPointerCapture(e.pointerId);
			} catch {}
			_spdBox.classList.add(`dragging`), _applyAt(e.clientX, e.clientY);
		}), u(_spdBox, `pointermove`, (e) => {
			_dragId === e.pointerId && (e.preventDefault(), e.stopPropagation(), _applyAt(e.clientX, e.clientY));
		});
		let _end = (e) => {
			_dragId === e.pointerId && (e.stopPropagation(), _dragId = null, _spdBox.classList.remove(`dragging`));
		};
		u(_spdBox, `pointerup`, _end), u(_spdBox, `pointercancel`, _end), u(_spdBox, `lostpointercapture`, _end);
	})(), (() => {
		let _sb = g(`#camSensBtn`), _sp = g(`#camSensPop`), _sr = g(`#camSensRange`), _sv = g(`#camSensVal`);
		if (!_sb || !_sp || !_sr) return;
		let _sync = () => {
			let v = d(Math.round((A.camSens || 100) / 5) * 5, 40, 220);
			_sr.value = String(v), _sv && (_sv.textContent = `${v}%`);
		};
		_sync();
		u(_sb, `click`, (e) => {
			e.stopPropagation(), F.init(), _sync();
			let open = _sp.style.display === `flex`;
			_sp.style.display = open ? `none` : `flex`;
		}), u(_sp, `pointerdown`, (e) => e.stopPropagation()), u(_sr, `input`, (e) => {
			let v = d(Math.round(Number(e.target.value) / 5) * 5, 40, 220);
			A.camSens = v, _sv && (_sv.textContent = `${v}%`), P();
		});
	})(), u(g(`#charCamBtn`), `click`, () => {
		F.init(), c?.cycleCharCam();
	}), u(g(`#charAutoBtn`), `click`, () => {
		F.init(), c?.toggleCharAuto();
	}), u(g(`#scanTargetsBtn`), `click`, () => {
		F.init(), c?.toggleCharScan();
	}), u(g(`#evasionBtn`), `click`, () => {
		F.init(), c?.toggleEvasion();
	}), u(g(`#flareBtn`), `click`, () => {
		F.init(), c?.dropFlares();
	}), u(g(`#droneDive`), `click`, () => c?.diveDrone()), u(g(`#droneReset`), `click`, () => c?.resetDrone(!0)), u(g(`#cam`), `click`, () => {
		c && (c.mode === `drone` ? c.cycleDroneCam() : c.mode === `interior` ? c.toggleInteriorCam() : c.cycleInterceptCam());
	}), u(g(`#camCenterBtn`), `click`, () => {
		F.init(), c?.centerCamera();
	}), u(g(`#overviewCam`), `click`, () => c?.returnToOverview()), u(g(`#doorBtn`), `click`, () => {
		c?.toggleDoor();
	}), u(g(`#enterDoor`), `click`, () => {
		if (c && s) {
			if (c.mode === `interior`) c.exitInterior();
			else if (c.mode === `character` && o) {
				let e = s.nearbyEntrance(o.x, o.z);
				e && c.enterInterior(e.id);
			}
		}
	}), u(g(`#nextT`), `click`, () => c?.next()), u(g(`#modeSwitch`), `click`, () => c?.cycleMode()), u(g(`#cin`), `click`, () => {
		c && (c.camDist = d(c.camDist * .78, c.mode === `interior` ? 3.8 : 8, 260));
	}), u(g(`#cout`), `click`, () => {
		c && (c.camDist = d(c.camDist * 1.28, c.mode === `interior` ? 3.8 : 8, 260));
	}), u(g(`#crotL`), `click`, () => {
		c && (c.mode === `free` ? c.freePos.yaw += .35 : c.camYaw += .4);
	}), u(g(`#crotR`), `click`, () => {
		c && (c.mode === `free` ? c.freePos.yaw -= .35 : c.camYaw -= .4);
	}), u(g(`#demoBlast`), `click`, () => c?.demoBlast()), u(g(`#restoreBtn`), `click`, () => c?.restoreDecorations()), u(g(`#photoBtn`), `click`, () => c?.togglePhoto(!0)), u(g(`#shutterBtn`), `click`, () => c?.capturePhoto()), u(g(`#photoExit`), `click`, () => c?.togglePhoto(!1)), u(g(`#photoFreeBtn`), `click`, () => c?.togglePhotoFree()), _(`[data-ppreset]`).forEach((b) => u(b, `click`, () => { F.click(), c?.setPhotoPreset(+b.dataset.ppreset); })), u(g(`#npcTalkBtn`), `click`, () => {
		let tgt = c?.getTalkTarget?.(), dm = g(`#dialogModal`), dt = g(`#dlgTitle`), dr = g(`#dlgReply`), dg = g(`#dlgOpts`);
		if (!dm || !dt || !dr || !dg || !tgt) return;
		F.click();
		let isTcc = tgt.type === `tcc`;
		dt.textContent = isTcc ? `🚐 ${tgt.name}` : `💬 ${tgt.name}`;
		dr.textContent = isTcc ? `«Добрий день! Гарна погода, сніжок іде! З Новим роком!»` : `«Привіт! Як тобі новорічне місто?»`;
		dg.textContent = ``;
		let opts = isTcc ? [
			[`😄 А у вас точно все по документах?`, `«У нас тут тільки мандарини, кава і святковий настрій! Гарної поїздки!»`],
			[`🎄 З Новим роком вас!`, `«І вас зі святами! Бажаємо рівних доріг і побільше FPS!»`],
			[`🚗 Покатаєтесь поруч?`, `«Звісно! Їдемо слідом з мигалками для гарного настрою в TikTok!»`],
			[`☕ Пригостите кавою?`, `«Тримайте віртуальне лате і теплий привіт від команди!»`]
		] : [
			[`🎄 З наступаючим!`, `«Дякую! Бачу, ялинка на площі та святкові літальні прикраси просто супер!»`],
			[`🏠 Куди можна зайти?`, `«Можна зайти у квартири багатоповерхівок, лікарню, школу, завод та ТРЦ — там повні 3D-інтер’єри!»`],
			[`🚐 Що це за білий бус?`, `«Та це місцевий жартівливий бус ТЦК — просто катається і бажає всім гарних свят!»`]
		];
		opts.forEach(([q, a]) => {
			let btn = document.createElement(`button`);
			btn.className = `dlg-btn`;
			btn.textContent = q;
			btn.onclick = () => {
				F.chime(), dr.textContent = a;
				if (isTcc && q.includes(`Покатаєтесь`) && tgt.obj) tgt.obj.tccAi = !0;
			};
			dg.appendChild(btn);
		});
		dm.style.display = `flex`;
	}), u(g(`#dlgClose`), `click`, () => {
		let dm = g(`#dialogModal`);
		dm && (dm.style.display = `none`), F.click();
	}), u(g(`#mini`), `click`, (e) => {
		let [mx, my] = _localPt(e.currentTarget, e.clientX, e.clientY);
		c?.handleMiniTap(mx, my);
	}), u(g(`#objCount`), `click`, () => K.open(`info`)), u(g(`#benchClose`), `click`, () => {
		let e = g(`#benchModal`);
		e && (e.style.display = `none`);
	}), u(window, `popstate`, () => {
		window.handleAndroidBack?.();
	}), u(window, `resize`, () => {
		let _was = oe?.classList.contains(`is-land`);
		_syncRotSize(), (A.orientMode === `auto` || !A.orientMode) && _applyAutoLand(), _was !== oe?.classList.contains(`is-land`) && K.fit(), E() && K.drawMap();
	}), u(window, `orientationchange`, () => {
		setTimeout(() => {
			_syncRotSize(), (A.orientMode === `auto` || !A.orientMode) && _applyAutoLand(), K.fit(), E() && K.drawMap();
		}, 120);
	}), u(document, `visibilitychange`, () => {
		if (document.hidden) z = null, ie.x = 0, ie.y = 0, B.x = 0, B.y = 0, de.clear(), _e.clear(), ae(), c?.setTurretFire(!1), c?.setCharFire?.(!1), [`g`, `b`, `l`, `r`].forEach((k) => c?.setPedal?.(k, !1)), ge?.classList.remove(`firing`), c && (c.freeUp = 0), F.setRain(!1), F.setWind(0), F.ctx && F.ctx.suspend().catch(() => {});
		else ve = performance.now(), xe = ve, be = ve, ye = 0, _lodPauseUntil = ve + 1500, F.ctx && F.ctx.resume().catch(() => {});
	});
	let ve = performance.now(), ye = 0, be = ve, xe = 0, Se = 0, Ce = 0, we = 0, Te = !1;
	function Ee(e) {
		if (Te) return;
		if (we = requestAnimationFrame(Ee), T() && A.fpsCap > 0) {
			let t = 1e3 / A.fpsCap, n = e - xe;
			if (n < t - 1.5) return;
			xe = e - n % t;
		}
		let t = Math.min(.05, Math.max(.001, (e - ve) / 1e3));
		if (ve = e, T() && c && !c.benchActive) {
			let e = 0, n = 0;
			(_e.has(`KeyA`) || _e.has(`ArrowLeft`)) && --e, (_e.has(`KeyD`) || _e.has(`ArrowRight`)) && (e += 1), (_e.has(`KeyW`) || _e.has(`ArrowUp`)) && --n, (_e.has(`KeyS`) || _e.has(`ArrowDown`)) && (n += 1);
			let r = e || ie.x, i = n || ie.y, a = 1 - Math.exp(-t * 14);
			if (B.x = f(B.x, r, a), B.y = f(B.y, i, a), c.stick.x = Math.abs(B.x) < .005 ? 0 : B.x, c.stick.y = Math.abs(B.y) < .005 ? 0 : B.y, c.mode === `free` && (_e.has(`KeyE`) ? c.freeUp = 1 : _e.has(`KeyQ`) && (c.freeUp = -1)), de.size === 0 && (Math.abs(q.yaw) > 2e-4 || Math.abs(q.pitch) > 2e-4)) {
				c.mode === `free` ? (c.freePos.yaw += q.yaw, c.freePos.pitch = d(c.freePos.pitch - q.pitch, -1.25, .9)) : c.mode === `turret` ? (c.camYaw += q.yaw, c.camPitch = d(c.camPitch - q.pitch, -.08, 1.25)) : c.mode === `character` && c.charCamMode === 1 ? (c.camYaw += q.yaw, c.camPitch = d(c.camPitch - q.pitch, -.85, 1.25)) : (c.camYaw += q.yaw, c.camPitch = d(c.camPitch + q.pitch, -.45, 1.05));
				let e = Math.exp(-t * 9);
				q.yaw *= e, q.pitch *= e;
			}
		}
		n.update(t, () => K.region, (e, t) => K.impacts.push({
			x: e,
			y: t,
			t: 0
		}), () => !!c?.on);
		for (let e of K.impacts) e.t += t;
		if (K.impacts = K.impacts.filter((e) => e.t < 2), c?.on) r?.isContextLost() || (c.update(t), c.render());
		else if (A.tod === `auto` && (te.min += t * A.mapSpeed / 60), e - K.drawT > 50) {
			K.drawT = e, K.drawMap();
			let t = g(`#score`);
			t && (t.textContent = `★ ${j.score} · Активних: ${n.list.length} · ${te.text()}`);
		}
		if (ye++, e - be > 1e3) {
			let _dtSec = Math.max(.5, (e - be) / 1e3), _instFps = ye / _dtSec;
			if (A.autoLod && !A.maxFps && c?.on && !c.benchActive && e > _lodPauseUntil) {
				let _tgt = Math.min(60, A.fpsCap > 0 ? A.fpsCap : 60);
				_instFps < _tgt * .68 ? (Se++, Ce = 0, Se >= 2 && c.autoLodLevel < 3 && (c.autoLodLevel++, Se = 0)) : _instFps < _tgt * .85 ? (Se++, Ce = 0, Se >= 3 && c.autoLodLevel < 3 && (c.autoLodLevel++, Se = 0)) : _instFps >= _tgt * .95 ? (Ce++, Se = 0, Ce >= 4 && c.autoLodLevel > 0 && (c.autoLodLevel--, Ce = 0)) : (Se = 0, Ce = 0);
			} else if ((!A.autoLod || A.maxFps) && c) c.autoLodLevel = 0, Se = 0, Ce = 0;
			let t = g(`#fps`);
			if (t) {
				let e = c?.on ? c.getDrawCalls() : 0, n = c?.autoLodLevel ? ` · LOD${c.autoLodLevel}` : A.maxFps ? ` · MAX` : ``;
				t.textContent = A.fps && c?.on && !c.photoMode ? `${Math.round(_instFps)} FPS · DC ${e}${n}` : ``;
			}
			ye = 0, be = e;
		}
	}
	return A.orientMode && A.orientMode !== `auto` ? ce(A.orientMode, !1) : _applyAutoLand(), K.fit(), K.hint(), we = requestAnimationFrame(Ee), () => {
		Te = !0, cancelAnimationFrame(we), c?.stop(), l.forEach((e) => e()), window.handleAndroidBack = void 0;
	};
}


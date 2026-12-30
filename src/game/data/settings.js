/**
 * Game settings, stats, and persistence helpers (localStorage + AndroidBridge).
 * k = default settings, A = active mutable settings, j = stats,
 * M = loadPref, N = savePref, P = saveAll.
 */
var k = {
	sound: !0,
	volume: 70,
	ambientVolume: 65,
	vibro: !0,
	quality: 1,
	maxFps: !1,
	autoLod: !0,
	fpsCap: 60,
	cullFace: !0,
	outTex: !0,
	debris3d: !0,
	shadows: !0,
	sens: 100,
	camSens: 100,
	deadzone: 10,
	floatingStick: !0,
	invert: !1,
	autoStart: !1,
	aiTurrets: !0,
	fps: !0,
	waves: !1,
	autoAirspace: !1,
	tod: `auto`,
	customHour: 10.5,
	weather: `clear`,
	winter: !1,
	fog: 22,
	clouds: 35,
	storm: !1,
	mapSpeed: 20,
	icpt: `p1`,
	ttype: `shahed`,
	craftColor: `default`,
	droneWaveN: 10,
	abstractWaveN: 6,
	outfit: `scout`,
	charProp: !0,
	charSpeed: 100,
	showLabels: !1,
	orientMode: `auto`,
	_cleanUiV1: !0,
	_winterV1: !0,
	_manualSpawnV1: !0,
	_noAutoAirspaceV1: !0,
	_festiveV1: !0,
	_ctrlFixV1: !0,
	hudLayout: {},
	samUnlocked: !1,
	drawDist: 100,
	texQual: 1,
	fxQual: 1,
	shadowQual: 2,
	_proV2: !0,
	_visualOverhaulV1: !0
}, A = Object.assign({}, k), j = {
	score: 0,
	down: 0,
	missed: 0,
	launched: 0,
	restored: 0,
	photos: 0
};
function M(e) {
	try {
		let t = window.AndroidBridge?.loadPref?.(e) ?? null;
		if (t) return JSON.parse(t);
	} catch {}
	try {
		return JSON.parse(localStorage.getItem(e) || `null`);
	} catch {
		return null;
	}
}
function N(e, t) {
	let n = JSON.stringify(t);
	try {
		localStorage.setItem(e, n);
	} catch {}
	try {
		window.AndroidBridge?.savePref?.(e, n);
	} catch {}
}
function P() {
	N(`st_set`, A), N(`st_stats`, j);
}
export { k, A, j, M, N, P };

/**
 * Shared math, PRNG, geometry, and DOM helper utilities.
 * d = clamp, f = lerp, p = rand, m = angDiff, h = mulberry32 PRNG, g = $, _ = $$.
 */
export var d = (e, t, n) => e < t ? t : e > n ? n : e, f = (e, t, n) => e + (t - e) * n, p = (e, t) => e + Math.random() * (t - e), m = (e, t) => Math.atan2(Math.sin(e - t), Math.cos(e - t));
export var hasPusher = (e) => e === `komar` || typeof e === `string` && e.startsWith(`shahed`) && e !== `shahed_fast`;
export var segPtDistSq = (ax, ay, az, bx, by, bz, px, py, pz) => {
	let dx = bx - ax, dy = by - ay, dz = bz - az, l2 = dx * dx + dy * dy + dz * dz;
	if (l2 < 1e-6) {
		let ex = px - ax, ey = py - ay, ez = pz - az;
		return ex * ex + ey * ey + ez * ez;
	}
	let t = d(((px - ax) * dx + (py - ay) * dy + (pz - az) * dz) / l2, 0, 1), cx = ax + dx * t - px, cy = ay + dy * t - py, cz = az + dz * t - pz;
	return cx * cx + cy * cy + cz * cz;
};
export function h(e) {
	return () => {
		e = e + 0x6d2b79f5 | 0;
		let t = Math.imul(e ^ e >>> 15, 1 | e);
		return (((t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t) ^ t >>> 14) >>> 0) / 4294967296;
	};
}
export var g = (e) => document.querySelector(e), _ = (e) => document.querySelectorAll(e);

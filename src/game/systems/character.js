/**
 * 3D player character controller, animation state, and mesh drawing.
 */
import { d, f, p, m, hasPusher, segPtDistSq, h, g, _ } from "../utils.js";
import { v, y, b, x, S, D, O } from "../data/catalog.js";
import { k, A, j, M, N, P } from "../data/settings.js";
import { F, I, R } from "../audio.js";
import { z, ee, te, ne } from "../environment.js";
import { V, H } from "../data/mapData.js";

export function createCharacterSystem(e, t, n) {
		let r = /* @__PURE__ */ new Float32Array(16), i = /* @__PURE__ */ new Float32Array(16), a = /* @__PURE__ */ new Float32Array(16), o = /* @__PURE__ */ new Float32Array(16), s = /* @__PURE__ */ new Float32Array(16);
		return {
			x: 0,
			y: 0,
			z: 22,
			yaw: 0,
			walkT: 0,
			moving: !1,
			speed: 0,
			reset() {
				this.x = 0, this.y = 0, this.z = 22, this.yaw = 0, this.walkT = 0, this.moving = !1, this.speed = 0;
			},
			teleport(e, t) {
				for (let [r, i] of [
					[0, 38],
					[38, 0],
					[0, -38],
					[-38, 0],
					[52, 52],
					[-52, 52],
					[0, 72],
					[72, 0]
				]) if (n.isSafePos(e + r, t + i)) return this.x = e + r, this.z = t + i, this.yaw = Math.atan2(-r, -i), !0;
				return this.x = e, this.z = t + 45, !1;
			},
			update(e, t, r) {
				let i = Math.min(1, Math.hypot(t.x, t.y));
				this.moving = i > .06;
				let a = 12 * (A.charSpeed / 100);
				if (this.moving) {
					let o = r + Math.atan2(-t.x, -t.y);
					this.yaw += m(o, this.yaw) * Math.min(1, e * 11);
					let s = i * a;
					this.speed = f(this.speed, s, Math.min(1, e * 11));
					let c = this.x + Math.sin(this.yaw) * this.speed * e, l = this.z + Math.cos(this.yaw) * this.speed * e, u = n.resolveWalk(this.x, this.z, c, l, .78, 0, 3);
					this.x = u.x, this.z = u.z, this.walkT += e * (4.8 + this.speed * .45);
				} else this.speed = f(this.speed, 0, Math.min(1, e * 12)), this.walkT += e * 1.6;
			},
			draw(n) {
				let c = t.characterParts(A.outfit), l = this.moving ? d(this.speed / 8, .15, .72) : 0, u = Math.sin(this.walkT) * l, f = this.moving ? Math.abs(Math.cos(this.walkT)) * .08 : Math.sin(this.walkT) * .025, p = e.modelInto(r, this.x, this.y + (1.35 + f) * 1.65, this.z, this.yaw, 0, 0, 1.65);
				e.mulInto(p, e.modelInto(i, 0, 0, 0, 0, this.moving ? .06 : 0, 0, 1), a), e.draw(c.torso, a), e.mulInto(p, e.modelInto(i, 0, .48, 0, Math.sin(this.walkT * .5) * (this.moving ? .06 : .03), 0, 0, 1), a), e.draw(c.head, a), e.mulInto(p, e.modelInto(i, -.48, .36, 0, 0, -u * .85, .06, 1), a), e.draw(c.arm, a);
				let m = A.charProp ? -.35 - u * .25 : u * .85;
				e.mulInto(p, e.modelInto(i, .48, .36, 0, 0, m, -.06, 1), o), e.draw(c.arm, o), A.charProp && (e.mulInto(o, e.modelInto(i, -.08, -.45, .28, -.15, .22, 0, 1.05), s), e.draw(window.__charWeapon === `bazooka` ? c.propBazooka : c.propBlaster, s)), e.mulInto(p, e.modelInto(i, -.18, -.44, 0, 0, u, 0, 1), a), e.draw(c.leg, a), e.mulInto(p, e.modelInto(i, .18, -.44, 0, 0, -u, 0, 1), a), e.draw(c.leg, a), n && (e.beginShadows(), e.shadow(c.torso, p, 1), e.shadow(c.arm, o, 1), e.endShadows());
			}
		};
}

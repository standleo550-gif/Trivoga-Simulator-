/**
 * Raw WebGL renderer, custom GLSL shaders, procedural canvas textures,
 * geometry Builder/TexBuilder, planar shadows, sky/clouds/stars/lightning, particles, and lines.
 */
import { d, f, p, m, hasPusher, segPtDistSq, h, g, _ } from "../utils.js";
import { v, y, b, x, S, D, O } from "../data/catalog.js";
import { k, A as _cfg, j, M, N, P } from "../data/settings.js";
import { F, I, R } from "../audio.js";
import { z, ee, te, ne } from "../environment.js";
import { V, H } from "../data/mapData.js";

export function createWebGLEngine(e) {
		let t = e.getContext(`webgl`, {
			antialias: !0,
			powerPreference: `high-performance`,
			alpha: !1,
			preserveDrawingBuffer: !1
		});
		if (!t) return null;
		let n = t, r = !1, i = null;
		function a(e, t) {
			let r = n.createProgram(), shs = [];
			for (let [i, a] of [[n.VERTEX_SHADER, e], [n.FRAGMENT_SHADER, t]]) {
				let e = n.createShader(i);
				if (n.shaderSource(e, a), n.compileShader(e), !n.getShaderParameter(e, n.COMPILE_STATUS)) {
					let err = n.getShaderInfoLog(e) || `Shader compile error`;
					n.deleteShader(e);
					throw Error(err);
				}
				n.attachShader(r, e), shs.push(e);
			}
			if (n.linkProgram(r), !n.getProgramParameter(r, n.LINK_STATUS)) {
				let err = n.getProgramInfoLog(r) || `Program link error`;
				for (let s of shs) n.deleteShader(s);
				n.deleteProgram(r);
				throw Error(err);
			}
			for (let s of shs) n.detachShader(r, s), n.deleteShader(s);
			let i = {}, a = {}, o = n.getProgramParameter(r, n.ACTIVE_UNIFORMS);
			for (let e = 0; e < o; e++) {
				let t = n.getActiveUniform(r, e);
				t && (i[t.name] = n.getUniformLocation(r, t.name));
			}
			let s = n.getProgramParameter(r, n.ACTIVE_ATTRIBUTES);
			for (let e = 0; e < s; e++) {
				let t = n.getActiveAttrib(r, e);
				t && (a[t.name] = n.getAttribLocation(r, t.name));
			}
			return {
				p: r,
				u: i,
				a
			};
		}
		let o, s, c, l, u;
		function _compileAllPrograms() {
			o = a(`attribute vec3 aP; attribute vec3 aC; attribute vec3 aN;
     uniform mat4 uVP, uM;
     uniform vec3 uEye;
     uniform vec2 uFog;
     varying vec3 vWP, vLP, vN, vC, vToEye;
     varying float vF, vEm;
     void main() {
       vec4 w = uM * vec4(aP, 1.0);
       gl_Position = uVP * w;
       vWP = w.xyz;
       vLP = aP;
       vC = aC;
       vToEye = uEye - w.xyz;
       if (dot(aN, aN) < 0.08) {
         vN = vec3(0.0, 1.0, 0.0);
         vEm = 1.0;
       } else {
         vN = mat3(uM) * aN;
         vEm = 0.0;
       }
       vF = smoothstep(uFog.x, uFog.y, length(vToEye));
     }`, `precision mediump float;
     varying vec3 vWP, vLP, vN, vC, vToEye;
     varying float vF, vEm;
     uniform vec3 uSun, uSunC, uAmb, uFogC, uBlastPos;
     uniform float uNight, uLightning, uBlastPow, uUseLights, uAlpha;
     uniform vec3 uPtPos[4], uPtCol[4];
     uniform float uPtRad[4];
     uniform vec4 uFlat;
     float _h3(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
     float _n3(vec3 p) {
       vec3 i = floor(p), f = fract(p);
       f = f * f * (3.0 - 2.0 * f);
       float a = mix(_h3(i), _h3(i + vec3(1.0,0.0,0.0)), f.x);
       float b = mix(_h3(i + vec3(0.0,1.0,0.0)), _h3(i + vec3(1.0,1.0,0.0)), f.x);
       float c = mix(_h3(i + vec3(0.0,0.0,1.0)), _h3(i + vec3(1.0,0.0,1.0)), f.x);
       float d = mix(_h3(i + vec3(0.0,1.0,1.0)), _h3(i + vec3(1.0,1.0,1.0)), f.x);
       return mix(mix(a, b, f.y), mix(c, d, f.y), f.z);
     }
     void main() {
       if (uFlat.a > 0.96) {
         gl_FragColor = vec4(clamp(mix(uFlat.rgb, uFogC, vF), 0.0, 1.0), clamp(uAlpha, 0.0, 1.0));
         return;
       }
       vec3 col;
       if (vEm > 0.5) {
         vec3 emDay = vC * max(uAmb * 0.85 + uSunC * 0.52, vec3(0.62));
         vec3 emNight = mix(vC * 1.24, vec3(1.0, 0.88, 0.56), 0.20);
         vec3 c = clamp(mix(emDay, emNight, uNight), 0.0, 1.0);
         col = mix(c, max(uFlat.rgb, vC * 0.65), uFlat.a * 0.35);
       } else {
         float dist = length(vToEye);
         vec3 vv = dist > 0.0001 ? (vToEye / dist) : vec3(0.0, 1.0, 0.0);
         float nl = length(vN);
         vec3 nn = nl > 0.0001 ? (vN / nl) : vec3(0.0, 1.0, 0.0);
         // Distance-faded procedural micro-grain & bump (zero extra draw calls / VRAM)
         float detailFade = 1.0 - smoothstep(45.0, 240.0, dist);
         float gr = 0.0;
         if (detailFade > 0.02) {
           vec3 sp = vLP * 2.15;
           gr = (_n3(sp) - 0.5) * 0.075 * detailFade;
           float gx = (_n3(sp + vec3(0.28, 0.0, 0.0)) - _n3(sp - vec3(0.28, 0.0, 0.0)));
           float gy = (_n3(sp + vec3(0.0, 0.28, 0.0)) - _n3(sp - vec3(0.0, 0.28, 0.0)));
           nn = normalize(nn + vec3(gx, gy, -gx * 0.4) * (0.14 * detailFade));
         }
         vec3 albedo = vC;
         if (uFlat.a > 0.001) {
           float baseLum = dot(vC, vec3(0.299, 0.587, 0.114));
           float detail = clamp(0.65 + (baseLum - 0.35) * 0.72, 0.48, 1.28);
           vec3 tintedAlbedo = clamp(uFlat.rgb * detail, 0.0, 1.0);
           albedo = mix(vC, tintedAlbedo, uFlat.a);
         }
         albedo = clamp(albedo * (1.0 + gr), 0.0, 1.0);
         float sunDot = dot(nn, uSun);
         float diff = max(sunDot, 0.0);
         float wrapDiff = max(sunDot * 0.7 + 0.3, 0.0) * 0.16;
         float backFill = max(-sunDot, 0.0) * 0.14;
         // Infer metallic/glossiness from albedo contrast (dark/colored paints & glass glint more)
         float lum = dot(albedo, vec3(0.299, 0.587, 0.114));
         float maxC = max(albedo.r, max(albedo.g, albedo.b));
         float minC = min(albedo.r, min(albedo.g, albedo.b));
         float sat = maxC - minC;
         float gloss = clamp((1.0 - lum * 0.75) * 0.48 + sat * 0.42, 0.12, 0.85);
         vec3 hVec = normalize(uSun + vv);
         float specPow = mix(14.0, 46.0, gloss);
         float spec = pow(max(dot(nn, hVec), 0.0), specPow) * gloss * (0.45 + 0.35 * (1.0 - uNight)) * step(0.0, sunDot);
         float rim = pow(clamp(1.0 - abs(dot(nn, vv)), 0.0, 1.0), 2.8);
         vec3 extra = vec3(uLightning * 0.58);
         if (uBlastPow > 0.01) {
           vec3 bd = uBlastPos - vWP;
           float bl = length(bd);
           float att = clamp(1.0 - bl / 260.0, 0.0, 1.0);
           float bdiff = max(dot(nn, bd / max(bl, 0.001)), 0.25);
           extra += vec3(1.0, 0.62, 0.22) * (att * att * uBlastPow * bdiff * 1.5);
         }
         if (uUseLights > 0.5) {
           for (int i = 0; i < 4; i++) {
             float rad = uPtRad[i];
             if (rad > 0.01) {
               vec3 ld = uPtPos[i] - vWP;
               float ll = length(ld);
               float att = clamp(1.0 - ll / rad, 0.0, 1.0);
               float ldiff = max(dot(nn, ld / max(ll, 0.001)), 0.32);
               extra += uPtCol[i] * (att * att * ldiff);
             }
           }
         }
         // Sky/ground hemisphere ambient bounce
         vec3 groundBounce = uAmb * vec3(0.56, 0.52, 0.48);
         vec3 skyBounce = uAmb * vec3(1.08, 1.12, 1.2);
         vec3 hemi = mix(groundBounce, skyBounce, nn.y * 0.5 + 0.5);
         vec3 light = hemi + uSunC * (diff * 0.96 + wrapDiff + backFill) + extra;
         float flatLum = dot(uFlat.rgb, vec3(0.299, 0.587, 0.114));
         vec3 rimTint = mix(uFogC * 0.9 + vec3(0.18), vec3(0.22, 0.28, 0.38), step(0.68, flatLum) * uFlat.a * (1.0 - uNight));
         col = albedo * light + uSunC * spec + rimTint * (rim * (0.14 + 0.14 * uNight));
       }
       gl_FragColor = vec4(clamp(mix(col, uFogC, vF), 0.0, 1.0), clamp(uAlpha, 0.0, 1.0));
     }`), s = a(`attribute vec3 aP; attribute vec2 aUV; attribute vec3 aN;
     uniform mat4 uVP, uM;
     uniform vec3 uEye;
     uniform vec2 uFog;
     varying vec2 vUV; varying vec3 vWP, vN, vToEye; varying float vF;
     void main() {
       vec4 w = uM * vec4(aP, 1.0);
       gl_Position = uVP * w;
       vWP = w.xyz;
       vN = mat3(uM) * aN;
       vUV = aUV;
       vToEye = uEye - w.xyz;
       vF = smoothstep(uFog.x, uFog.y, length(vToEye));
     }`, `precision mediump float;
     varying vec2 vUV; varying vec3 vWP, vN, vToEye; varying float vF;
     uniform sampler2D uTex;
     uniform vec3 uSun, uSunC, uAmb, uTint, uFogC;
     uniform float uAlpha, uUseLights, uTexStep;
     uniform vec3 uPtPos[4], uPtCol[4];
     uniform float uPtRad[4];
     void main() {
       vec4 tc = texture2D(uTex, vUV);
       float dist = length(vToEye);
       vec3 vv = dist > 0.0001 ? (vToEye / dist) : vec3(0.0, 1.0, 0.0);
       float tl = length(vN);
       vec3 nn = tl > 0.0001 ? (vN / tl) : vec3(0.0, 1.0, 0.0);
       // Fast 3-tap finite-difference pseudo-normal bump from texture luminance
       float bFade = 1.0 - smoothstep(28.0, 185.0, dist);
       if (bFade > 0.02) {
         float st = max(uTexStep, 0.0039);
         vec3 lw = vec3(0.299, 0.587, 0.114);
         float c0 = dot(tc.rgb, lw);
         float cx = dot(texture2D(uTex, vUV + vec2(st, 0.0)).rgb, lw) - c0;
         float cy = dot(texture2D(uTex, vUV + vec2(0.0, st)).rgb, lw) - c0;
         vec3 bVec = abs(nn.y) > 0.7 ? vec3(-cx, 0.0, -cy) : vec3(-cx, -cy, cx * 0.4);
         nn = normalize(nn + bVec * (2.6 * bFade));
       }
       float sunDot = dot(nn, uSun);
       float diff = max(sunDot, 0.0);
       float backFill = max(-sunDot, 0.0) * 0.14;
       vec3 hVec = normalize(uSun + vv);
       float lum = dot(tc.rgb, vec3(0.299, 0.587, 0.114));
       float spec = pow(max(dot(nn, hVec), 0.0), 22.0) * (0.06 + lum * 0.14) * step(0.0, sunDot);
       vec3 extra = vec3(0.0);
       if (uUseLights > 0.5) {
         for (int i = 0; i < 4; i++) {
           float rad = uPtRad[i];
           if (rad > 0.01) {
             vec3 ld = uPtPos[i] - vWP;
             float ll = length(ld);
             float att = clamp(1.0 - ll / rad, 0.0, 1.0);
             float ldiff = max(dot(nn, ld / max(ll, 0.001)), 0.3);
             extra += uPtCol[i] * (att * att * ldiff);
           }
         }
       }
       vec3 hemi = mix(uAmb * vec3(0.58, 0.54, 0.5), uAmb * vec3(1.08, 1.1, 1.16), nn.y * 0.5 + 0.5);
       vec3 col = clamp(tc.rgb * uTint * (hemi + uSunC * (diff * 0.96 + backFill) + extra) + uSunC * spec, 0.0, 1.0);
       gl_FragColor = vec4(clamp(mix(col, uFogC, vF), 0.0, 1.0), clamp(tc.a * uAlpha, 0.0, 1.0));
     }`), c = a(`attribute vec2 aP; varying vec2 vP;
     void main() { vP = aP; gl_Position = vec4(aP, 0.9999, 1.0); }`, `precision mediump float;
     varying vec2 vP;
     uniform vec3 uF, uR, uU, uTop, uHor, uCloud, uSun;
     uniform float uNight, uT, uCloudAmt, uLightning, uSimpleSky;
     float h(vec2 p) { return fract(sin(dot(p, vec2(12.99, 78.23))) * 43758.5453); }
     float n(vec2 p) {
       vec2 i = floor(p), f = fract(p);
       f = f * f * (3.0 - 2.0 * f);
       return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y);
     }
     float fbm(vec2 p) {
       float v = 0.0, a = 0.52;
       mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
       for (int i = 0; i < 4; i++) {
         v += a * n(p);
         p = rot * p * 2.08 + vec2(13.7, 7.3);
         a *= 0.48;
       }
       return v;
     }
     void main() {
       vec3 d = normalize(uF + uR * vP.x + uU * vP.y);
       float y = max(d.y, 0.0);
       // Rayleigh-style zenith-to-horizon gradient + subtle warm band near horizon
       vec3 c = mix(uHor, uTop, pow(y, 0.46));
       float sunDot = max(dot(d, uSun), 0.0);
       float horBand = exp(-y * 5.2) * pow(sunDot, 2.2) * (1.0 - uNight * 0.85);
       c += mix(vec3(1.0, 0.84, 0.62), uHor, 0.3) * horBand * 0.28;
       if (uNight < 0.72) {
         c += vec3(1.0, 0.96, 0.84) * (pow(sunDot, 420.0) * 1.45 + pow(sunDot, 26.0) * 0.28 + pow(sunDot, 5.0) * 0.09) * (1.0 - uNight);
       } else {
         c += vec3(0.9, 0.94, 1.0) * (pow(sunDot, 520.0) * 1.15 + pow(sunDot, 28.0) * 0.14);
       }
       if (d.y > -0.02) {
         if (uSimpleSky < 0.5 && uNight > 0.35 && uCloudAmt < 0.8) {
           vec2 sp = d.xz / (max(d.y, 0.04) + 0.28) * 185.0;
           vec2 cell = floor(sp);
           float st = h(cell);
           float tw = 0.65 + 0.35 * sin(uT * (1.2 + st * 3.0) + st * 50.0);
           vec2 uv = fract(sp) - 0.5;
           float dotS = smoothstep(0.32, 0.04, length(uv));
           float vis = smoothstep(0.992, 0.998, st) * dotS * tw * smoothstep(0.03, 0.3, d.y) * uNight * (1.0 - uCloudAmt * 0.88);
           c += mix(vec3(0.78, 0.86, 1.0), vec3(1.0, 0.94, 0.82), fract(st * 17.3)) * vis * 1.2;
         }
         if (d.y > 0.0 && uCloudAmt > 0.02) {
           float invY = 1.0 / (d.y + 0.18);
           vec2 p = d.xz * invY * 1.55 + vec2(uT * 0.009, uT * 0.0025);
           if (uSimpleSky > 0.5) {
             float k = n(p) * 0.65 + n(p * 2.2) * 0.35;
             float th = mix(0.76, 0.22, clamp(uCloudAmt, 0.0, 1.0));
             c = mix(c, uCloud, smoothstep(th - 0.14, th + 0.18, k) * smoothstep(0.0, 0.14, d.y) * (0.45 + 0.5 * uCloudAmt));
           } else {
             // High wispy cirrus layer
             vec2 pc = d.xz * (1.0 / (d.y + 0.3)) * 2.1 + vec2(uT * 0.004, -uT * 0.002);
             float cir = smoothstep(0.56, 0.86, n(pc * vec2(1.0, 2.4)) * 0.65 + n(pc * 3.1) * 0.35) * smoothstep(0.02, 0.2, d.y) * (1.0 - uCloudAmt * 0.35);
             c = mix(c, mix(uCloud, vec3(0.95, 0.97, 1.0), 0.35 * (1.0 - uNight)), cir * 0.24);
             // Main volumetric cumulus with self-shadowing + sunlit silver lining
             float k = fbm(p);
             float th = mix(0.72, 0.24, clamp(uCloudAmt, 0.0, 1.0));
             float dens = smoothstep(th - 0.13, th + 0.20, k) * smoothstep(0.0, 0.15, d.y);
             float kSun = fbm(p + uSun.xz * 0.16);
             float shade = clamp((k - kSun) * 2.4 + 0.56, 0.18, 1.0);
             vec3 cDark = uCloud * mix(vec3(0.54, 0.6, 0.72), vec3(0.32, 0.36, 0.48), uNight);
             vec3 cLit = uCloud * 1.12 + vec3(1.0, 0.92, 0.78) * pow(sunDot, 5.0) * 0.32 * (1.0 - uNight);
             vec3 cloudCol = mix(cDark, cLit, shade);
             float alpha = dens * (0.58 + 0.4 * uCloudAmt);
             c = mix(c, clamp(cloudCol, 0.0, 1.0), alpha);
           }
         }
       }
       // Soft aerial horizon mist below eye level
       if (d.y < 0.0) {
         c = mix(uHor, uHor * vec3(0.68, 0.72, 0.76), clamp(-d.y * 3.5, 0.0, 1.0));
       }
       c += vec3(0.75, 0.82, 1.0) * uLightning * 0.65;
       gl_FragColor = vec4(c, 1.0);
     }`), l = a(`attribute vec3 aP; attribute vec2 aUV; attribute vec4 aC;
     uniform mat4 uVP;
     varying vec2 vU; varying vec4 vC;
     void main() { vU = aUV; vC = aC; gl_Position = uVP * vec4(aP, 1.0); }`, `precision mediump float;
     varying vec2 vU; varying vec4 vC;
     void main() {
       float d = length(vU);
       if (d > 1.0) discard;
       gl_FragColor = vec4(vC.rgb, vC.a * (1.0 - smoothstep(0.5, 1.0, d)));
     }`), u = a(`attribute vec3 aP; attribute vec4 aC;
     uniform mat4 uVP;
     varying vec4 vC;
     void main() { vC = aC; gl_Position = uVP * vec4(aP, 1.0); }`, `precision mediump float;
     varying vec4 vC;
     void main() { gl_FragColor = vC; }`);
		}
		_compileAllPrograms();
		class d {
			constructor(e = 0, t = 0) {
				this.p = [], this.c = [], this.n = [], this.ox = e, this.oz = t;
			}
			tri(e, t, n, r, i) {
				let ux = t[0] - e[0], uy = t[1] - e[1], uz = t[2] - e[2], vx = n[0] - e[0], vy = n[1] - e[1], vz = n[2] - e[2];
				let a = uy * vz - uz * vy, o = uz * vx - ux * vz, s = ux * vy - uy * vx;
				let f = Math.hypot(a, o, s);
				if (!isFinite(f) || f < 1e-7) return;
				if (i) a = 0, o = 0, s = 0;
				else a /= f, o /= f, s /= f;
				let cr = Math.max(0, Math.min(255, Math.round((r[0] || 0) * 255)));
				let cg = Math.max(0, Math.min(255, Math.round((r[1] || 0) * 255)));
				let cb = Math.max(0, Math.min(255, Math.round((r[2] || 0) * 255)));
				let nx = Math.max(-127, Math.min(127, Math.round(a * 127)));
				let ny = Math.max(-127, Math.min(127, Math.round(o * 127)));
				let nz = Math.max(-127, Math.min(127, Math.round(s * 127)));
				for (let p of [e, t, n]) {
					if (!isFinite(p[0]) || !isFinite(p[1]) || !isFinite(p[2])) return;
				}
				for (let p of [e, t, n]) this.p.push(p[0] - this.ox, p[1], p[2] - this.oz), this.c.push(cr, cg, cb), this.n.push(nx, ny, nz);
			}
			quad(e, t, n, r, i, a) {
				this.tri(e, t, n, i, a), this.tri(e, n, r, i, a);
			}
			box(e, t, n, r, i, a, o, s = 0, c = !1) {
				let l = Math.cos(s), u = Math.sin(s), d = (o, s, c) => {
					let d = o * r / 2, f = c * a / 2;
					return [
						e + d * l + f * u,
						t + s * i / 2,
						n - d * u + f * l
					];
				}, f = [
					d(-1, -1, -1),
					d(1, -1, -1),
					d(1, 1, -1),
					d(-1, 1, -1),
					d(-1, -1, 1),
					d(1, -1, 1),
					d(1, 1, 1),
					d(-1, 1, 1)
				];
				for (let e of [
					[
						1,
						0,
						3,
						2
					],
					[
						4,
						5,
						6,
						7
					],
					[
						0,
						4,
						7,
						3
					],
					[
						5,
						1,
						2,
						6
					],
					[
						3,
						7,
						6,
						2
					],
					[
						0,
						1,
						5,
						4
					]
				]) this.quad(f[e[0]], f[e[1]], f[e[2]], f[e[3]], o, c);
			}
			cone(e, t, n, r, i, a, o, s = 0, em = !1) {
				let c = [e, t + i, n], tau = Math.PI * 2;
				for (let k = 0; k < a; k++) {
					let l = s + k / a * tau, u = s + (k + 1) / a * tau;
					let p0 = [e + Math.cos(u) * r, t, n + Math.sin(u) * r];
					let p1 = [e + Math.cos(l) * r, t, n + Math.sin(l) * r];
					let ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
					let vx = c[0] - p0[0], vy = c[1] - p0[1], vz = c[2] - p0[2];
					let nx = uy * vz - uz * vy, nz = ux * vy - uy * vx;
					let ma = (l + u) * .5;
					if (nx * Math.cos(ma) + nz * Math.sin(ma) < 0) this.tri(p1, p0, c, o, em);
					else this.tri(p0, p1, c, o, em);
				}
			}
			disc(e, t, n, r, i, a, o, s = !1) {
				let tau = Math.PI * 2;
				for (let c = 0; c < a; c++) {
					let l = c / a * tau, u = (c + 1) / a * tau;
					this.tri([e, t, n], [e + Math.cos(u) * r, t, n + Math.sin(u) * i], [e + Math.cos(l) * r, t, n + Math.sin(l) * i], o, s);
				}
			}
			cyl(e, t, n, r, i, a, o, s, c = !1) {
				let tau = Math.PI * 2;
				for (let l = 0; l < o; l++) {
					let u = l / o * tau, d = (l + 1) / o * tau;
					let f = [e + Math.cos(u) * r, t, n + Math.sin(u) * r];
					let p = [e + Math.cos(d) * r, t, n + Math.sin(d) * r];
					let m = [e + Math.cos(d) * i, t + a, n + Math.sin(d) * i];
					let h = [e + Math.cos(u) * i, t + a, n + Math.sin(u) * i];
					let ux = f[0] - p[0], uy = f[1] - p[1], uz = f[2] - p[2];
					let vx = h[0] - p[0], vy = h[1] - p[1], vz = h[2] - p[2];
					let nx = uy * vz - uz * vy, nz = ux * vy - uy * vx;
					let ma = (u + d) * .5;
					if (nx * Math.cos(ma) + nz * Math.sin(ma) < 0) this.quad(f, p, m, h, s, c);
					else this.quad(p, f, h, m, s, c);
				}
			}
			lathe(e, t, n, r = 0, i = 0, em = !1) {
				let tau = Math.PI * 2;
				let pt = (p, k) => {
					let ang = (k % t) / t * tau;
					return [r + Math.cos(ang) * p[1], i + Math.sin(ang) * p[1], p[0]];
				};
				for (let s = 0; s < e.length - 1; s++) {
					let pA = e[s], pB = e[s + 1];
					if (pA[1] <= 1e-5 && pB[1] <= 1e-5) continue;
					for (let k = 0; k < t; k++) {
						let a0 = pt(pA, k), a1 = pt(pA, k + 1), b1 = pt(pB, k + 1), b0 = pt(pB, k);
						let mx = (a0[0] + a1[0] + b1[0] + b0[0]) * .25 - r;
						let my = (a0[1] + a1[1] + b1[1] + b0[1]) * .25 - i;
						let qx = a1[0] - a0[0], qy = a1[1] - a0[1], qz = a1[2] - a0[2];
						let wx = b1[0] - a0[0], wy = b1[1] - a0[1], wz = b1[2] - a0[2];
						let nx = qy * wz - qz * wy, ny = qz * wx - qx * wz;
						if (Math.hypot(nx, ny, qx * wy - qy * wx) < 1e-7) {
							qx = b1[0] - a0[0]; qy = b1[1] - a0[1]; qz = b1[2] - a0[2];
							wx = b0[0] - a0[0]; wy = b0[1] - a0[1]; wz = b0[2] - a0[2];
							nx = qy * wz - qz * wy; ny = qz * wx - qx * wz;
						}
						if (nx * mx + ny * my < 0) this.quad(a0, b0, b1, a1, n, em);
						else this.quad(a0, a1, b1, b0, n, em);
					}
				}
			}
			slab(e, t, n, r = 1, em = !1) {
				if (!e || e.length < 3) return;
				let i = e.map((p) => { let q = p.slice(); return q[r] += t / 2, q; });
				let a = e.map((p) => { let q = p.slice(); return q[r] -= t / 2, q; });
				let cx = 0, cy = 0, cz = 0;
				for (let p of e) cx += p[0], cy += p[1], cz += p[2];
				cx /= e.length, cy /= e.length, cz /= e.length;
				let sgn = 0;
				for (let k = 1; k < e.length - 1; k++) {
					let ux = e[k][0] - e[0][0], uy = e[k][1] - e[0][1], uz = e[k][2] - e[0][2];
					let vx = e[k + 1][0] - e[0][0], vy = e[k + 1][1] - e[0][1], vz = e[k + 1][2] - e[0][2];
					let cN = r === 0 ? (uy * vz - uz * vy) : r === 1 ? (uz * vx - ux * vz) : (ux * vy - uy * vx);
					sgn += cN;
				}
				let flipCap = sgn < 0;
				for (let k = 1; k < e.length - 1; k++) {
					if (flipCap) this.tri(i[0], i[k + 1], i[k], n, em), this.tri(a[0], a[k], a[k + 1], n, em);
					else this.tri(i[0], i[k], i[k + 1], n, em), this.tri(a[0], a[k + 1], a[k], n, em);
				}
				for (let k = 0; k < e.length; k++) {
					let m = (k + 1) % e.length;
					let p0 = i[k], p1 = i[m], p2 = a[m], p3 = a[k];
					let ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
					let vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
					let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
					let mx = (p0[0] + p1[0]) * .5 - cx, my = (p0[1] + p1[1]) * .5 - cy, mz = (p0[2] + p1[2]) * .5 - cz;
					if (nx * mx + ny * my + nz * mz < 0) this.quad(p0, p3, p2, p1, n, em);
					else this.quad(p0, p1, p2, p3, n, em);
				}
			}
			build() {
				let e = (e) => {
					let t = n.createBuffer();
					return n.bindBuffer(n.ARRAY_BUFFER, t), n.bufferData(n.ARRAY_BUFFER, e, n.STATIC_DRAW), t;
				};
				return {
					p: e(new Float32Array(this.p)),
					c: e(new Uint8Array(this.c)),
					n: e(new Int8Array(this.n)),
					count: this.p.length / 3
				};
			}
		}
		let f = (e) => {
			!r && e && (e.p && n.deleteBuffer(e.p), e.c && n.deleteBuffer(e.c), e.n && n.deleteBuffer(e.n));
		}, p = (e) => {
			!r && e && (e.p && n.deleteBuffer(e.p), e.uv && n.deleteBuffer(e.uv), e.n && n.deleteBuffer(e.n));
		};
		class m {
			constructor() {
				this.p = [], this.uv = [], this.n = [];
			}
			quad(e, t, n, r, i, a, o, s) {
				let c = t[0] - e[0], l = t[1] - e[1], u = t[2] - e[2], d = n[0] - e[0], f = n[1] - e[1], p = n[2] - e[2], m = l * p - u * f, h = u * d - c * p, g = c * f - l * d, _ = Math.hypot(m, h, g);
				if (!isFinite(_) || _ < 1e-7) return;
				m = Math.max(-127, Math.min(127, Math.round(m / _ * 127)));
				h = Math.max(-127, Math.min(127, Math.round(h / _ * 127)));
				g = Math.max(-127, Math.min(127, Math.round(g / _ * 127)));
				for (let [c, l, u] of [
					[
						e,
						i,
						a
					],
					[
						t,
						o,
						a
					],
					[
						n,
						o,
						s
					],
					[
						e,
						i,
						a
					],
					[
						n,
						o,
						s
					],
					[
						r,
						i,
						s
					]
				]) this.p.push(c[0], c[1], c[2]), this.uv.push(l, u), this.n.push(m, h, g);
			}
			box(e, t, n, r, i, a, o = .25, s = .25) {
				let c = e - r / 2, l = e + r / 2, u = t - i / 2, d = t + i / 2, f = n - a / 2, p = n + a / 2;
				this.quad([
					l,
					u,
					f
				], [
					c,
					u,
					f
				], [
					c,
					d,
					f
				], [
					l,
					d,
					f
				], 0, 0, r * o, i * s), this.quad([
					c,
					u,
					p
				], [
					l,
					u,
					p
				], [
					l,
					d,
					p
				], [
					c,
					d,
					p
				], 0, 0, r * o, i * s), this.quad([
					c,
					u,
					f
				], [
					c,
					u,
					p
				], [
					c,
					d,
					p
				], [
					c,
					d,
					f
				], 0, 0, a * o, i * s), this.quad([
					l,
					u,
					p
				], [
					l,
					u,
					f
				], [
					l,
					d,
					f
				], [
					l,
					d,
					p
				], 0, 0, a * o, i * s), this.quad([
					c,
					d,
					p
				], [
					l,
					d,
					p
				], [
					l,
					d,
					f
				], [
					c,
					d,
					f
				], 0, 0, r * o, a * s), this.quad([
					c,
					u,
					f
				], [
					l,
					u,
					f
				], [
					l,
					u,
					p
				], [
					c,
					u,
					p
				], 0, 0, r * o, a * s);
			}
			build() {
				let e = (e) => {
					let t = n.createBuffer();
					return n.bindBuffer(n.ARRAY_BUFFER, t), n.bufferData(n.ARRAY_BUFFER, e, n.STATIC_DRAW), t;
				};
				return {
					p: e(new Float32Array(this.p)),
					uv: e(new Float32Array(this.uv)),
					n: e(new Int8Array(this.n)),
					count: this.p.length / 3
				};
			}
		}
		let h = {}, g = (e, t) => {
			let n = /* @__PURE__ */ new Float32Array(16);
			for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) n[r * 4 + i] = e[i] * t[r * 4] + e[4 + i] * t[r * 4 + 1] + e[8 + i] * t[r * 4 + 2] + e[12 + i] * t[r * 4 + 3];
			return n;
		}, _ = new Float32Array([
			1,
			0,
			0,
			0,
			0,
			1,
			0,
			0,
			0,
			0,
			1,
			0,
			0,
			0,
			0,
			1
		]), v = /* @__PURE__ */ new Float32Array(16), y = /* @__PURE__ */ new Float32Array(16), b = /* @__PURE__ */ new Float32Array(3), x = /* @__PURE__ */ new Float32Array(3), S = /* @__PURE__ */ new Float32Array(16), C = /* @__PURE__ */ new Float32Array(16), w = /* @__PURE__ */ new Float32Array(16), T = /* @__PURE__ */ new Float32Array(24), E = {
			eye: [
				0,
				0,
				0
			],
			f: [
				0,
				0,
				1
			],
			r: [
				1,
				0,
				0
			],
			u: [
				0,
				1,
				0
			],
			t: .6,
			asp: 1,
			vp: w
		};
		function D(e, t, n) {
			for (let r = 0; r < 4; r++) {
				let i = r * 4, a = t[i], o = t[i + 1], s = t[i + 2], c = t[i + 3];
				for (let t = 0; t < 4; t++) n[i + t] = e[t] * a + e[4 + t] * o + e[8 + t] * s + e[12 + t] * c;
			}
			return n;
		}
		let O = (e, t) => {
			let n = Math.max(.25, e[1]), r = -e[0] / n, i = -e[2] / n;
			return v[0] = 1, v[1] = 0, v[2] = 0, v[3] = 0, v[4] = r, v[5] = 0, v[6] = i, v[7] = 0, v[8] = 0, v[9] = 0, v[10] = 1, v[11] = 0, v[12] = -r * t, v[13] = t, v[14] = -i * t, v[15] = 1, v;
		}, k = E, A = 0, j = 0, M = null, N = 0, P = !1, F = null, I = 0, L = [
			0,
			-9999,
			0
		], R = 0, z = /* @__PURE__ */ new Float32Array(12), ee = /* @__PURE__ */ new Float32Array(12), te = /* @__PURE__ */ new Float32Array(4), ne = 0, re = 0, ie = null, B = !0, ae = 0;
		function oe(e) {
			ie !== e && (n.useProgram(e), ie = e, F = null, lastTexMesh = null);
		}
		let V, H, U, W, se, ce, G, lastTex = null, lastTexMesh = null, texDirty = !0, _projOut = {
			x: 0,
			y: 0,
			w: 0,
			side: 0
		};
		function _initSharedGL() {
			V = n.getUniformLocation(o.p, `uPtPos[0]`), H = n.getUniformLocation(o.p, `uPtCol[0]`), U = n.getUniformLocation(o.p, `uPtRad[0]`), W = n.getUniformLocation(s.p, `uPtPos[0]`), se = n.getUniformLocation(s.p, `uPtCol[0]`), ce = n.getUniformLocation(s.p, `uPtRad[0]`), G = n.createBuffer();
			n.bindBuffer(n.ARRAY_BUFFER, G), n.bufferData(n.ARRAY_BUFFER, new Float32Array([
				-1,
				-1,
				3,
				-1,
				-1,
				3
			]), n.STATIC_DRAW);
		}
		_initSharedGL();
		function K(e) {
			let t = 0;
			for (let r = 0; r < e.length; r++) {
				let i = e[r], a = i[0];
				if (a < 0) continue;
				let o = 1 << a;
				t |= o, n.bindBuffer(n.ARRAY_BUFFER, i[1]), I & o || n.enableVertexAttribArray(a), n.vertexAttribPointer(a, i[2], i[3], i[4], i[5], i[6]);
			}
			let r = I & ~t;
			if (r) for (let e = 0; e < 4; e++) r & 1 << e && n.disableVertexAttribArray(e);
			I = t;
		}
		function le() {
			if (!M || r) return;
			n.disable(n.CULL_FACE), n.depthMask(!1), n.depthFunc(n.LEQUAL), oe(c.p);
			let e = c.u, t = k.t, i = t * k.asp;
			b[0] = k.r[0] * i, b[1] = k.r[1] * i, b[2] = k.r[2] * i, x[0] = k.u[0] * t, x[1] = k.u[1] * t, x[2] = k.u[2] * t, n.uniform3fv(e.uF, k.f), n.uniform3fv(e.uR, b), n.uniform3fv(e.uU, x), n.uniform3fv(e.uTop, M.top), n.uniform3fv(e.uHor, M.fog), n.uniform3fv(e.uCloud, M.cloud), n.uniform3fv(e.uSun, M.sun), n.uniform1f(e.uNight, M.night), n.uniform1f(e.uT, N), n.uniform1f(e.uCloudAmt, M.cloudAmt ?? .35), n.uniform1f(e.uLightning, M.lightning ?? 0), n.uniform1f(e.uSimpleSky, re), K([[
				c.a.aP,
				G,
				2,
				n.FLOAT,
				!1,
				0,
				0
			]]), n.drawArrays(n.TRIANGLES, 0, 3), ae++, n.depthFunc(n.LESS), n.depthMask(!0), B && !P && n.enable(n.CULL_FACE);
		}
		function ue(e, t = null, i = null, a = !1) {
			if (!e || !e.count || r) return;
			oe(o.p);
			let s = B && !P && a;
			s && n.disable(n.CULL_FACE), n.uniformMatrix4fv(o.u.uM, !1, t || _), i && n.uniform4f(o.u.uFlat, i[0], i[1], i[2], i[3]), F !== e && (F = e, K([
				[
					o.a.aP,
					e.p,
					3,
					n.FLOAT,
					!1,
					0,
					0
				],
				[
					o.a.aC,
					e.c,
					3,
					n.UNSIGNED_BYTE,
					!0,
					0,
					0
				],
				[
					o.a.aN,
					e.n,
					3,
					n.BYTE,
					!0,
					0,
					0
				]
			])), n.drawArrays(n.TRIANGLES, 0, e.count), ae++, i && n.uniform4f(o.u.uFlat, 0, 0, 0, 0), s && n.enable(n.CULL_FACE);
		}
		function de() {
			P || r || (P = !0, oe(o.p), n.disable(n.CULL_FACE), n.enable(n.BLEND), n.blendFunc(n.SRC_ALPHA, n.ONE_MINUS_SRC_ALPHA), n.depthMask(!1), n.uniform4f(o.u.uFlat, .03, .07, .05, 1), n.uniform1f(o.u.uAlpha, .3));
		}
		function fe() {
			P && (P = !1, oe(o.p), n.uniform4f(o.u.uFlat, 0, 0, 0, 0), n.uniform1f(o.u.uAlpha, 1), n.depthMask(!0), n.disable(n.BLEND), B && n.enable(n.CULL_FACE));
		}
		let q = /* @__PURE__ */ new Float32Array(41040), pe, me = [
			-1,
			1,
			1,
			-1,
			1,
			-1
		], he = [
			-1,
			-1,
			1,
			-1,
			1,
			1
		], ge = /* @__PURE__ */ new Float32Array(9520), _e;
		function _initDynamicBuffers() {
			pe = n.createBuffer(), n.bindBuffer(n.ARRAY_BUFFER, pe), n.bufferData(n.ARRAY_BUFFER, q.byteLength, n.DYNAMIC_DRAW);
			_e = n.createBuffer(), n.bindBuffer(n.ARRAY_BUFFER, _e), n.bufferData(n.ARRAY_BUFFER, ge.byteLength, n.DYNAMIC_DRAW);
		}
		_initDynamicBuffers();
		e.addEventListener(`webglcontextlost`, (e) => {
			e.preventDefault(), r = !0, i?.(!0);
		}, !1), e.addEventListener(`webglcontextrestored`, () => {
			try {
				r = !1, ie = null, F = null, I = 0, h = {}, lastTex = null, lastTexMesh = null, texDirty = !0, A = 0, j = 0, _compileAllPrograms(), _initSharedGL(), _initDynamicBuffers(), i?.(!1);
			} catch (err) {
				r = !0, console.error(`WebGL restore failed:`, err);
			}
		}, !1);
		return {
			cv: e,
			gl: n,
			Builder: d,
			TexBuilder: m,
			free: f,
			freeTex: p,
			resetTextures() {
				for (let k of Object.keys(h)) { try { n.deleteTexture(h[k]); } catch {} delete h[k]; }
				lastTex = null;
			},
			model: function(e, t, n, r = 0, i = 0, a = 0, o = 1) {
				let s = Math.cos(r), c = Math.sin(r), l = Math.cos(-i), u = Math.sin(-i), d = Math.cos(a), f = Math.sin(a);
				return new Float32Array([
					(s * d + c * u * f) * o,
					l * f * o,
					(-c * d + s * u * f) * o,
					0,
					(-s * f + c * u * d) * o,
					l * d * o,
					(c * f + s * u * d) * o,
					0,
					c * l * o,
					-u * o,
					s * l * o,
					0,
					e,
					t,
					n,
					1
				]);
			},
			modelInto: function(e, t, n, r, i = 0, a = 0, o = 0, s = 1) {
				let c = Math.cos(i), l = Math.sin(i), u = Math.cos(-a), d = Math.sin(-a), f = Math.cos(o), p = Math.sin(o);
				return e[0] = (c * f + l * d * p) * s, e[1] = u * p * s, e[2] = (-l * f + c * d * p) * s, e[3] = 0, e[4] = (-c * p + l * d * f) * s, e[5] = u * f * s, e[6] = (l * p + c * d * f) * s, e[7] = 0, e[8] = l * u * s, e[9] = -d * s, e[10] = c * u * s, e[11] = 0, e[12] = t, e[13] = n, e[14] = r, e[15] = 1, e;
			},
			mul: g,
			mulInto: D,
			camera: function(t, n, r, i = 1.5, a = 5500) {
				let o = n[0] - t[0], s = n[1] - t[1], c = n[2] - t[2], l = Math.hypot(o, s, c) || 1;
				o /= l, s /= l, c /= l;
				let u = -c, d = 0, f = o, p = Math.hypot(u, d, f) || 1;
				u /= p, d /= p, f /= p;
				let m = d * c - f * s, h = f * o - u * c, g = u * s - d * o, _ = e.width / (e.height || 1), v = Math.tan(r / 2);
				return S[0] = u, S[1] = m, S[2] = -o, S[3] = 0, S[4] = d, S[5] = h, S[6] = -s, S[7] = 0, S[8] = f, S[9] = g, S[10] = -c, S[11] = 0, S[12] = -(u * t[0] + d * t[1] + f * t[2]), S[13] = -(m * t[0] + h * t[1] + g * t[2]), S[14] = o * t[0] + s * t[1] + c * t[2], S[15] = 1, C[0] = 1 / (v * _), C[1] = 0, C[2] = 0, C[3] = 0, C[4] = 0, C[5] = 1 / v, C[6] = 0, C[7] = 0, C[8] = 0, C[9] = 0, C[10] = (a + i) / (i - a), C[11] = -1, C[12] = 0, C[13] = 0, C[14] = 2 * a * i / (i - a), C[15] = 0, D(C, S, w), function(e) {
					let t = (e, t, n, r, i) => {
						let a = 1 / (Math.hypot(t, n, r) || 1), o = e * 4;
						T[o] = t * a, T[o + 1] = n * a, T[o + 2] = r * a, T[o + 3] = i * a;
					};
					t(0, e[3] + e[0], e[7] + e[4], e[11] + e[8], e[15] + e[12]), t(1, e[3] - e[0], e[7] - e[4], e[11] - e[8], e[15] - e[12]), t(2, e[3] + e[1], e[7] + e[5], e[11] + e[9], e[15] + e[13]), t(3, e[3] - e[1], e[7] - e[5], e[11] - e[9], e[15] - e[13]), t(4, e[3] + e[2], e[7] + e[6], e[11] + e[10], e[15] + e[14]), t(5, e[3] - e[2], e[7] - e[6], e[11] - e[10], e[15] - e[14]);
				}(w), E.eye[0] = t[0], E.eye[1] = t[1], E.eye[2] = t[2], E.f[0] = o, E.f[1] = s, E.f[2] = c, E.r[0] = u, E.r[1] = d, E.r[2] = f, E.u[0] = m, E.u[1] = h, E.u[2] = g, E.t = v, E.asp = _, k = E;
			},
			project: function(t) {
				let n = k.vp, r = n[0] * t[0] + n[4] * t[1] + n[8] * t[2] + n[12], i = n[1] * t[0] + n[5] * t[1] + n[9] * t[2] + n[13], a = n[3] * t[0] + n[7] * t[1] + n[11] * t[2] + n[15], aw = Math.abs(a) < 1e-4 ? a < 0 ? -1e-4 : 1e-4 : a;
				return _projOut.x = (r / aw * .5 + .5) * e.clientWidth, _projOut.y = (.5 - i / aw * .5) * e.clientHeight, _projOut.w = a, _projOut.side = r, _projOut;
			},
			sphereInFrustum: function(e, t, n, r) {
				let i = T;
				for (let a = 0; a < 24; a += 4) if (i[a] * e + i[a + 1] * t + i[a + 2] * n + i[a + 3] < -r) return !1;
				return !0;
			},
			boxInFrustum: function(e, t, n, r, i, a) {
				let o = T;
				for (let s = 0; s < 24; s += 4) {
					let c = o[s], l = o[s + 1], u = o[s + 2], d = o[s + 3], f = c >= 0 ? r : e, p = l >= 0 ? i : t, m = u >= 0 ? a : n;
					if (c * f + l * p + u * m + d < 0) return !1;
				}
				return !0;
			},
			resize: function(t) {
				let r = Math.min(window.devicePixelRatio || 1, t), i = Math.max(1, Math.round(e.clientWidth * r)), a = Math.max(1, Math.round(e.clientHeight * r));
				(e.width !== i || e.height !== a) && (e.width = i, e.height = a, A = 0), (A !== i || j !== a) && (n.viewport(0, 0, i, a), A = i, j = a);
			},
			begin: function(e, t, i = !1) {
				if (r) return;
				M = e, N = t, P = !1, F = null, lastTex = null, lastTexMesh = null, texDirty = !0, n.depthMask(!0), n.depthFunc(n.LESS), n.clearColor(e.fog[0], e.fog[1], e.fog[2], 1), n.clear(n.COLOR_BUFFER_BIT | n.DEPTH_BUFFER_BIT), n.disable(n.BLEND), B ? (n.enable(n.CULL_FACE), n.cullFace(n.BACK)) : n.disable(n.CULL_FACE), i || (n.disable(n.DEPTH_TEST), le()), n.enable(n.DEPTH_TEST), oe(o.p);
				let a = o.u;
				n.uniformMatrix4fv(a.uVP, !1, k.vp), n.uniform3fv(a.uSun, e.sun), n.uniform3fv(a.uSunC, e.sunC), n.uniform3fv(a.uAmb, e.amb), n.uniform3fv(a.uEye, k.eye), n.uniform3fv(a.uFogC, e.fog), n.uniform2f(a.uFog, e.near, e.far), n.uniform1f(a.uNight, e.night), n.uniform1f(a.uLightning, e.lightning ?? 0), n.uniform3fv(a.uBlastPos, L), n.uniform1f(a.uBlastPow, R), n.uniform1f(a.uUseLights, ne), ne && (V && n.uniform3fv(V, z), H && n.uniform3fv(H, ee), U && n.uniform1fv(U, te)), n.uniform4f(a.uFlat, 0, 0, 0, 0), n.uniform1f(a.uAlpha, 1);
			},
			drawSky: le,
			draw: ue,
			drawTex: function(e, t, i = null, a = [
				1,
				1,
				1
			], o = 1) {
				if (!e || !e.count || !M || r) return;
				oe(s.p);
				let c = s.u;
				let _tq = _cfg.texQual ?? 1, _tSz = _tq === 0 ? 128 : _tq === 2 ? 512 : 256;
				texDirty && (texDirty = !1, n.uniformMatrix4fv(c.uVP, !1, k.vp), n.uniform3fv(c.uSun, M.sun), n.uniform3fv(c.uSunC, M.sunC), n.uniform3fv(c.uAmb, M.amb), n.uniform3fv(c.uEye, k.eye), n.uniform3fv(c.uFogC, M.fog), n.uniform2f(c.uFog, M.near, M.far), n.uniform1f(c.uUseLights, ne), n.uniform1f(c.uTexStep, 1 / _tSz), ne && (W && n.uniform3fv(W, z), se && n.uniform3fv(se, ee), ce && n.uniform1fv(ce, te))), n.uniformMatrix4fv(c.uM, !1, i || _), n.uniform3f(c.uTint, a[0], a[1], a[2]), n.uniform1f(c.uAlpha, o);
				let _tx = function(e) {
					if (h[e]) return h[e];
					let S = _tSz, t = document.createElement(`canvas`);
					t.width = t.height = S;
					let r = t.getContext(`2d`);
					S !== 256 && r.scale(S / 256, S / 256);
					S = 256;
					let _h = (x, y) => { let v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
					if (e === `tile_med`) {
						r.fillStyle = `#e6eef3`, r.fillRect(0, 0, S, S);
						for (let y = 0; y < S; y += 64) for (let x = 0; x < S; x += 64) {
							let alt = ((x + y) / 64) % 2;
							r.fillStyle = alt ? `#dbe6ee` : `#f0f7fa`, r.fillRect(x + 2, y + 2, 60, 60);
							for (let i = 0; i < 6; i++) { r.fillStyle = `rgba(140,168,188,0.08)`, r.fillRect(x + 6 + _h(x + i, y) * 48, y + 6 + _h(y, x + i) * 48, 8, 3); }
							r.fillStyle = `rgba(255,255,255,0.52)`, r.fillRect(x + 2, y + 2, 60, 2), r.fillRect(x + 2, y + 2, 2, 60);
							r.fillStyle = `rgba(110,138,158,0.22)`, r.fillRect(x + 2, y + 60, 60, 2), r.fillRect(x + 60, y + 2, 2, 60);
						}
						r.strokeStyle = `#aebfd0`, r.lineWidth = 3;
						for (let k = 0; k <= S; k += 64) r.beginPath(), r.moveTo(k, 0), r.lineTo(k, S), r.stroke(), r.beginPath(), r.moveTo(0, k), r.lineTo(S, k), r.stroke();
					} else if (e === `wood`) {
						r.fillStyle = `#8c603a`, r.fillRect(0, 0, S, S);
						for (let y = 0; y < S; y += 32) {
							let d = ((y / 32) % 2 ? 12 : -10) + Math.round((_h(y, 1) - .5) * 14);
							r.fillStyle = `rgb(${152 + d},${106 + Math.round(d * .75)},${64 + Math.round(d * .55)})`, r.fillRect(0, y, S, 30);
							for (let g = 1; g < 30; g += 2.5) {
								r.fillStyle = `rgba(54,30,12,${0.05 + _h(y, g) * 0.12})`;
								r.fillRect(0, y + g, S, 1.5);
							}
							// Subtle wood knots
							let kx = 32 + _h(y, 7) * 190, ky = y + 10 + _h(y, 9) * 12;
							r.fillStyle = `rgba(48,26,10,0.24)`, r.beginPath(), r.ellipse(kx, ky, 9, 4, 0, 0, Math.PI * 2), r.fill();
							r.fillStyle = `rgba(42,22,8,0.44)`, r.fillRect(0, y + 30, S, 2);
							let j = (y * 3 + 48) % S;
							r.fillRect(j, y, 2, 32);
							r.fillStyle = `rgba(255,228,192,0.16)`, r.fillRect(0, y, S, 2);
						}
					} else if (e === `court`) {
						r.fillStyle = `#c9944e`, r.fillRect(0, 0, S, S);
						for (let y = 0; y < S; y += 32) {
							r.fillStyle = (y / 32) % 2 ? `#bc8642` : `#d39f59`, r.fillRect(0, y, S, 30);
							for (let g = 3; g < 28; g += 6) r.fillStyle = `rgba(76,44,16,0.08)`, r.fillRect(0, y + g, S, 1.5);
							r.fillStyle = `rgba(80,48,18,0.2)`, r.fillRect(0, y + 30, S, 2);
						}
						r.strokeStyle = `rgba(255,255,255,0.76)`, r.lineWidth = 5, r.strokeRect(8, 8, S - 16, S - 16);
						r.beginPath(), r.moveTo(0, S / 2), r.lineTo(S, S / 2), r.stroke();
					} else if (e === `concrete`) {
						r.fillStyle = `#858d96`, r.fillRect(0, 0, S, S);
						for (let i = 0; i < 2000; i++) {
							let v = 104 + Math.floor(_h(i, 2) * 52);
							r.fillStyle = `rgba(${v},${v + 2},${v + 5},${0.16 + _h(i, 5) * 0.22})`;
							r.fillRect(Math.floor(_h(i, 3) * S), Math.floor(_h(i, 4) * S), i % 3 ? 3 : 5, i % 4 ? 2 : 4);
						}
						// Panel weathering streaks & joints
						r.fillStyle = `rgba(48,54,62,0.12)`;
						for (let x = 16; x < S; x += 64) r.fillRect(x, 0, 12, S);
						r.strokeStyle = `rgba(42,48,56,0.48)`, r.lineWidth = 3;
						r.strokeRect(1, 1, 126, 126), r.strokeRect(129, 1, 126, 126), r.strokeRect(1, 129, 126, 126), r.strokeRect(129, 129, 126, 126);
						r.strokeStyle = `rgba(240,244,248,0.22)`, r.lineWidth = 1.5;
						r.beginPath(), r.moveTo(0, 128), r.lineTo(S, 128), r.moveTo(128, 0), r.lineTo(128, S), r.stroke();
						// Small hairline crack
						r.strokeStyle = `rgba(38,42,48,0.34)`, r.lineWidth = 1.2, r.beginPath(), r.moveTo(52, 64), r.lineTo(68, 79), r.lineTo(62, 98), r.lineTo(74, 114), r.stroke();
					} else if (e === `mall_tile`) {
						r.fillStyle = `#f1ede4`, r.fillRect(0, 0, S, S);
						for (let y = 0; y < S; y += 64) for (let x = 0; x < S; x += 64) {
							let alt = ((x + y) / 64) % 2;
							r.fillStyle = alt ? `#cbd3de` : `#f3efe7`, r.fillRect(x, y, 64, 64);
							// Subtle marble veining
							r.strokeStyle = alt ? `rgba(255,255,255,0.22)` : `rgba(140,148,158,0.14)`, r.lineWidth = 2;
							r.beginPath(), r.moveTo(x + 8, y + 14), r.quadraticCurveTo(x + 32, y + 36, x + 56, y + 22), r.stroke();
							r.fillStyle = `rgba(255,255,255,0.36)`, r.fillRect(x + 2, y + 2, 60, 3);
						}
						r.strokeStyle = `rgba(105,115,128,0.42)`, r.lineWidth = 2;
						for (let k = 0; k <= S; k += 64) r.beginPath(), r.moveTo(k, 0), r.lineTo(k, S), r.stroke(), r.beginPath(), r.moveTo(0, k), r.lineTo(S, k), r.stroke();
					} else if (e === `wall_plaster`) {
						r.fillStyle = `#e2e7ee`, r.fillRect(0, 0, S, S);
						for (let i = 0; i < 1100; i++) {
							let v = 204 + Math.floor(_h(i, 7) * 34);
							r.fillStyle = `rgba(${v},${v + 2},${v + 5},0.3)`;
							r.fillRect(Math.floor(_h(i, 8) * S), Math.floor(_h(i, 9) * S), 7 + (i % 6), 4 + (i % 4));
						}
					} else if (e === `ceiling`) {
						r.fillStyle = `#eef2f6`, r.fillRect(0, 0, S, S);
						for (let i = 0; i < 320; i++) r.fillStyle = `rgba(160,172,186,0.12)`, r.fillRect(_h(i, 3) * S, _h(i, 5) * S, 4, 4);
						r.strokeStyle = `#b8c4d2`, r.lineWidth = 3;
						for (let k = 0; k <= S; k += 64) r.beginPath(), r.moveTo(k, 0), r.lineTo(k, S), r.stroke(), r.beginPath(), r.moveTo(0, k), r.lineTo(S, k), r.stroke();
					} else if (e === `hazard`) {
						r.fillStyle = `#eab308`, r.fillRect(0, 0, S, S), r.fillStyle = `#202834`;
						for (let x = -S; x < S * 2; x += 64) r.beginPath(), r.moveTo(x, 0), r.lineTo(x + 32, 0), r.lineTo(x - 224, S), r.lineTo(x - 256, S), r.closePath(), r.fill();
						for (let i = 0; i < 450; i++) r.fillStyle = `rgba(0,0,0,${_h(i, 2) * 0.08})`, r.fillRect(_h(i, 4) * S, _h(i, 6) * S, 4, 2);
					} else if (e === `board`) {
						r.fillStyle = `#1d4a33`, r.fillRect(0, 0, S, S);
						for (let i = 0; i < 400; i++) r.fillStyle = `rgba(255,255,255,0.035)`, r.fillRect(_h(i, 1) * S, _h(i, 2) * S, 20, 4);
						r.strokeStyle = `rgba(238,246,238,0.78)`, r.lineWidth = 3.5;
						r.strokeRect(20, 36, 72, 72);
						r.beginPath(), r.arc(164, 84, 36, 0, Math.PI * 2), r.stroke();
						r.beginPath(), r.moveTo(28, 172), r.lineTo(216, 172), r.moveTo(40, 204), r.lineTo(172, 204), r.stroke();
						r.beginPath(), r.moveTo(116, 44), r.lineTo(84, 132), r.lineTo(148, 132), r.closePath(), r.stroke();
					} else if (e === `brick`) {
						r.fillStyle = `#b5bac0`, r.fillRect(0, 0, S, S);
						for (let row = 0; row < 8; row++) {
							let y = row * 32, off = (row % 2) * 32;
							for (let x = -32; x < S + 32; x += 64) {
								let d = Math.round((_h(x + 64, row) - .5) * 28);
								r.fillStyle = `rgb(${164 + d},${94 + Math.round(d * .58)},${76 + Math.round(d * .46)})`;
								r.fillRect(x + off + 2, y + 2, 60, 28);
								for (let p = 0; p < 12; p++) {
									r.fillStyle = p % 2 ? `rgba(255,210,180,0.09)` : `rgba(38,18,12,0.12)`;
									r.fillRect(x + off + 4 + _h(x + p, row) * 52, y + 4 + _h(row, p + x) * 22, 6, 3);
								}
								r.fillStyle = `rgba(255,220,196,0.2)`, r.fillRect(x + off + 2, y + 2, 60, 3);
								r.fillStyle = `rgba(32,14,10,0.26)`, r.fillRect(x + off + 2, y + 27, 60, 3);
							}
						}
					} else if (e === `asphalt`) {
						r.fillStyle = `#31373f`, r.fillRect(0, 0, S, S);
						for (let i = 0; i < 4200; i++) {
							let v = 38 + Math.floor(_h(i, 11) * 44);
							r.fillStyle = `rgba(${v},${v + 2},${v + 6},${0.28 + _h(i, 14) * 0.3})`;
							r.fillRect(Math.floor(_h(i, 12) * S), Math.floor(_h(i, 13) * S), i % 6 ? 2 : 3, i % 4 ? 1 : 2);
						}
						// Subtle tire wear & tar seams
						r.fillStyle = `rgba(18,22,28,0.22)`, r.fillRect(0, 56, S, 24), r.fillRect(0, 176, S, 24);
						r.fillStyle = `rgba(255,255,255,0.04)`, r.fillRect(0, 0, S, 3), r.fillRect(0, 128, S, 3);
						r.strokeStyle = `rgba(16,18,22,0.42)`, r.lineWidth = 1.5, r.beginPath(), r.moveTo(28, 0), r.lineTo(36, 48), r.lineTo(24, 96), r.stroke();
					} else if (e === `grass`) {
						r.fillStyle = `#3f6b34`, r.fillRect(0, 0, S, S);
						// Broad natural soil/meadow color patches
						for (let i = 0; i < 18; i++) {
							r.fillStyle = i % 2 ? `rgba(74,122,52,0.22)` : `rgba(52,88,40,0.24)`;
							r.beginPath(), r.arc(_h(i, 31) * S, _h(i, 37) * S, 26 + _h(i, 41) * 28, 0, Math.PI * 2), r.fill();
						}
						for (let i = 0; i < 3200; i++) {
							let v = Math.floor(_h(i, 21) * 38);
							r.fillStyle = i % 5 === 0 ? `rgba(${46 + v},${84 + v},${36 + v},0.48)` : i % 2 === 0 ? `rgba(${78 + v},${128 + v},${52 + v},0.4)` : `rgba(${114 + v},${156 + v},${70 + v},0.28)`;
							r.fillRect(Math.floor(_h(i, 22) * S), Math.floor(_h(i, 23) * S), 1.5 + (i % 2), 4 + (i % 6));
						}
					} else if (e === `roof_tile`) {
						r.fillStyle = `#522621`, r.fillRect(0, 0, S, S);
						for (let y = 0; y < S; y += 32) {
							let off = ((y / 32) % 2) * 16;
							for (let x = -32; x < S + 32; x += 32) {
								let d = Math.round((_h(x + 64, y) - .5) * 24);
								r.fillStyle = `rgb(${138 + d},${64 + Math.round(d * .5)},${52 + Math.round(d * .4)})`;
								r.fillRect(x + off + 1.5, y + 2, 29, 28);
								r.fillStyle = `rgba(255,220,192,0.22)`, r.fillRect(x + off + 2, y + 2, 28, 3);
								r.fillStyle = `rgba(24,10,8,0.34)`, r.fillRect(x + off + 2, y + 26, 28, 4);
								r.fillStyle = `rgba(40,18,14,0.18)`, r.fillRect(x + off + 14, y + 4, 2, 22);
							}
						}
					} else if (e === `facade_win`) {
						r.fillStyle = `#c2cad4`, r.fillRect(0, 0, S, S);
						for (let y = 0; y < S; y += 64) {
							r.fillStyle = `rgba(62,74,90,0.28)`, r.fillRect(0, y + 57, S, 7);
							r.fillStyle = `rgba(255,255,255,0.34)`, r.fillRect(0, y, S, 2);
							for (let x = 0; x < S; x += 64) {
								let hVal = _h(x + 11, y + 17), lit = hVal > 0.72;
								r.fillStyle = `#3e4c5c`, r.fillRect(x + 9, y + 9, 46, 42);
								r.fillStyle = lit ? `#e6d298` : (hVal < 0.35 ? `#2a445d` : `#375776`);
								r.fillRect(x + 12, y + 12, 40, 36);
								// Subtle sky reflection diagonal & interior curtains
								r.fillStyle = `rgba(218,240,255,${lit ? 0.14 : 0.28})`;
								r.beginPath(), r.moveTo(x + 13, y + 13), r.lineTo(x + 32, y + 13), r.lineTo(x + 18, y + 47), r.lineTo(x + 13, y + 47), r.closePath(), r.fill();
								if (!lit && hVal > 0.5) { r.fillStyle = `rgba(200,192,178,0.26)`, r.fillRect(x + 13, y + 13, 9, 34), r.fillRect(x + 42, y + 13, 9, 34); }
								r.fillStyle = `#3e4c5c`, r.fillRect(x + 31, y + 12, 2.5, 36), r.fillRect(x + 12, y + 29, 40, 2.5);
								r.fillStyle = `rgba(230,236,242,0.55)`, r.fillRect(x + 8, y + 51, 48, 3);
							}
						}
					} else r.fillStyle = `#cbd5e1`, r.fillRect(0, 0, S, S);
					let i = n.createTexture();
					n.bindTexture(n.TEXTURE_2D, i);
					n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !1);
					n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL, !1);
					n.texImage2D(n.TEXTURE_2D, 0, n.RGBA, n.RGBA, n.UNSIGNED_BYTE, t);
					n.texParameteri(n.TEXTURE_2D, n.TEXTURE_WRAP_S, n.REPEAT);
					n.texParameteri(n.TEXTURE_2D, n.TEXTURE_WRAP_T, n.REPEAT);
					n.texParameteri(n.TEXTURE_2D, n.TEXTURE_MIN_FILTER, n.LINEAR_MIPMAP_LINEAR);
					n.texParameteri(n.TEXTURE_2D, n.TEXTURE_MAG_FILTER, n.LINEAR);
					let an = n.getExtension(`EXT_texture_filter_anisotropic`) || n.getExtension(`WEBKIT_EXT_texture_filter_anisotropic`) || n.getExtension(`MOZ_EXT_texture_filter_anisotropic`);
					if (an) {
						let targetAn = _tq === 0 ? 2 : _tq === 2 ? 8 : 4;
						let mx = Math.min(targetAn, n.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 1);
						n.texParameterf(n.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, mx);
					}
					return n.generateMipmap(n.TEXTURE_2D), h[e] = i, i;
				}(t);
				lastTex !== _tx && (lastTex = _tx, n.activeTexture(n.TEXTURE0), n.bindTexture(n.TEXTURE_2D, _tx), n.uniform1i(c.uTex, 0)), lastTexMesh !== e && (lastTexMesh = e, K([
					[
						s.a.aP,
						e.p,
						3,
						n.FLOAT,
						!1,
						0,
						0
					],
					[
						s.a.aUV,
						e.uv,
						2,
						n.FLOAT,
						!1,
						0,
						0
					],
					[
						s.a.aN,
						e.n,
						3,
						n.BYTE,
						!0,
						0,
						0
					]
				])), o < .99 && (n.enable(n.BLEND), n.blendFunc(n.SRC_ALPHA, n.ONE_MINUS_SRC_ALPHA), n.depthMask(!1), n.disable(n.CULL_FACE)), n.drawArrays(n.TRIANGLES, 0, e.count), ae++, o < .99 && (n.depthMask(!0), n.disable(n.BLEND), B && !P && n.enable(n.CULL_FACE));
			},
			shadow: function(e, t, n = .8) {
				e && e.count && M && !r && (P ? ue(e, D(O(M.sun, n), t, y)) : (de(), ue(e, D(O(M.sun, n), t, y)), fe()));
			},
			beginShadows: de,
			endShadows: fe,
			particles: function(e, t = e.length) {
				if (!t || r) return;
				let i = k.r, a = k.u, o = i[0], s = i[1], c = i[2], u = a[0], d = a[1], f = a[2], p = t > 760 ? t - 760 : 0, m = 0;
				for (let n = p; n < t; n++) {
					let t = e[n], r = t.x, i = t.y, a = t.z, l = t.s, p = t.r, h = t.g, g = t.b, _ = t.a;
					for (let e = 0; e < 6; e++) {
						let t = me[e], n = he[e];
						q[m++] = r + (o * t + u * n) * l, q[m++] = i + (s * t + d * n) * l, q[m++] = a + (c * t + f * n) * l, q[m++] = t, q[m++] = n, q[m++] = p, q[m++] = h, q[m++] = g, q[m++] = _;
					}
				}
				oe(l.p), n.uniformMatrix4fv(l.u.uVP, !1, k.vp), n.bindBuffer(n.ARRAY_BUFFER, pe), n.bufferSubData(n.ARRAY_BUFFER, 0, q.subarray(0, m)), K([
					[
						l.a.aP,
						pe,
						3,
						n.FLOAT,
						!1,
						36,
						0
					],
					[
						l.a.aUV,
						pe,
						2,
						n.FLOAT,
						!1,
						36,
						12
					],
					[
						l.a.aC,
						pe,
						4,
						n.FLOAT,
						!1,
						36,
						20
					]
				]), n.disable(n.CULL_FACE), n.enable(n.BLEND), n.blendFunc(n.SRC_ALPHA, n.ONE_MINUS_SRC_ALPHA), n.depthMask(!1), n.drawArrays(n.TRIANGLES, 0, m / 9), ae++, n.depthMask(!0), n.disable(n.BLEND), B && !P && n.enable(n.CULL_FACE);
			},
			lines: function(e, t = e.length) {
				if (!t || r) return;
				let i = t > 680 ? 680 : t, a = 0;
				for (let t = 0; t < i; t++) {
					let n = e[t];
					ge[a++] = n.x0, ge[a++] = n.y0, ge[a++] = n.z0, ge[a++] = n.r, ge[a++] = n.g, ge[a++] = n.b, ge[a++] = n.a, ge[a++] = n.x1, ge[a++] = n.y1, ge[a++] = n.z1, ge[a++] = n.r, ge[a++] = n.g, ge[a++] = n.b, ge[a++] = n.a;
				}
				oe(u.p), n.uniformMatrix4fv(u.u.uVP, !1, k.vp), n.bindBuffer(n.ARRAY_BUFFER, _e), n.bufferSubData(n.ARRAY_BUFFER, 0, ge.subarray(0, a)), K([[
					u.a.aP,
					_e,
					3,
					n.FLOAT,
					!1,
					28,
					0
				], [
					u.a.aC,
					_e,
					4,
					n.FLOAT,
					!1,
					28,
					12
				]]), n.enable(n.BLEND), n.blendFunc(n.SRC_ALPHA, n.ONE_MINUS_SRC_ALPHA), n.depthMask(!1), n.drawArrays(n.LINES, 0, a / 7), ae++, n.depthMask(!0), n.disable(n.BLEND);
			},
			setBlast: function(e, t) {
				e && t > .01 ? (L = e, R = t) : R = 0;
			},
			setLights: function(e = []) {
				let t = 0;
				for (let n = 0; n < 4; n++) {
					let r = e[n];
					r ? (z[n * 3] = r.x, z[n * 3 + 1] = r.y, z[n * 3 + 2] = r.z, ee[n * 3] = r.r, ee[n * 3 + 1] = r.g, ee[n * 3 + 2] = r.b, te[n] = r.rad, r.rad > .01 && (t = 1)) : te[n] = 0;
				}
				ne = t, texDirty = !0;
			},
			setSimpleSky: function(e) {
				re = +!!e;
			},
			setCullFace: function(e) {
				(B = !!e) && !P ? (n.enable(n.CULL_FACE), n.cullFace(n.BACK)) : n.disable(n.CULL_FACE);
			},
			setAlpha: function(e) {
				oe(o.p), n.uniform1f(o.u.uAlpha, e), e < .99 ? (n.enable(n.BLEND), n.blendFunc(n.SRC_ALPHA, n.ONE_MINUS_SRC_ALPHA), n.depthMask(!1)) : P || (n.depthMask(!0), n.disable(n.BLEND));
			},
			resetStats: () => {
				ae = 0;
			},
			getDrawCalls: () => ae,
			isContextLost: () => r,
			onContextEvent: (e) => {
				i = e;
			},
			get cam() {
				return k;
			}
		};
}

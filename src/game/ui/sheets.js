/**
 * Bottom sheets & modal UI builder (world, interceptors, targets, threat, tech,
 * character, weather, settings, alerts, info) and 2D strategic map viewport controls.
 */
import { d, f, p, m, hasPusher, segPtDistSq, h, g, _ } from "../utils.js";
import { v, y, b, x, S, D, O } from "../data/catalog.js";
import { k, A, j, M, N, P } from "../data/settings.js";
import { F, I, R } from "../audio.js";
import { z, ee, te, ne } from "../environment.js";
import { V, H } from "../data/mapData.js";

export function createSheetsUI(ctx) {
	let { e, n, r, i, a, s, c, C, w, se, ce, ae, onResetLod } = ctx;
	let K = {
		sheetName: null,
		arg: void 0,
		tab: `targets`,
		folder: `shahed`,
		cat: `all`,
		techCat: `all`,
		techQuery: ``,
		speedSel: null,
		route: [],
		region: null,
		impacts: [],
		view: {
			x: 675,
			y: 455,
			z: .28,
			rot: 0
		},
		drawT: 0,
		_fs: !1,
		fit() {
			let t = e, n = t.clientWidth || innerWidth, r = t.clientHeight || innerHeight * .7;
			this.view = {
				x: 678,
				y: 455,
				z: d(Math.min(n / 1360, r / 930), .2, 2),
				rot: 0
			};
		},
		zoom(t, n, r) {
			let i = e, a = this.view, o = i.clientWidth, s = i.clientHeight;
			n ??= o / 2, r ??= s / 2;
			let c = (n - o / 2) / a.z, l = (r - s / 2) / a.z, u = Math.cos(-a.rot), f = Math.sin(-a.rot), p = a.x + c * u - l * f, m = a.y + c * f + l * u;
			a.z = d(a.z * t, .22, 7);
			let h = (n - o / 2) / a.z, g = (r - s / 2) / a.z;
			a.x = p - (h * u - g * f), a.y = m - (h * f + g * u);
		},
		rotateMap(e) {
			this.view.rot += e;
		},
		screenToWorld(t, n) {
			let r = e, i = this.view, a = (t - r.clientWidth / 2) / i.z, o = (n - r.clientHeight / 2) / i.z, s = Math.cos(-i.rot), c = Math.sin(-i.rot);
			return [i.x + a * s - o * c, i.y + a * c + o * s];
		},
		drawMap() {
			let t = e, r = Math.min(devicePixelRatio || 1, 2.5), i = t.clientWidth, a = t.clientHeight;
			if (!i || !a) return;
			(t.width !== Math.round(i * r) || t.height !== Math.round(a * r)) && (t.width = Math.round(i * r), t.height = Math.round(a * r));
			let o = t.getContext(`2d`);
			if (!o) return;
			let s = this.view, c = s.z;
			o.setTransform(1, 0, 0, 1, 0, 0), o.fillStyle = `#0f172a`, o.fillRect(0, 0, t.width, t.height), o.strokeStyle = `rgba(56,189,248,0.06)`, o.lineWidth = 1;
			let l = 48 * r;
			for (let e = 0; e < t.width; e += l) o.beginPath(), o.moveTo(e, 0), o.lineTo(e, t.height), o.stroke();
			for (let e = 0; e < t.height; e += l) o.beginPath(), o.moveTo(0, e), o.lineTo(t.width, e), o.stroke();
			o.translate(i * r / 2, a * r / 2), o.rotate(s.rot), o.scale(r * c, r * c), o.translate(-s.x, -s.y), V.draw(o, c, {
				labels: !0,
				sel: this.region,
				rot: s.rot
			});
			let u = performance.now() / 1e3;
			for (let e of n.list) {
				let t = y[e.type] || y.komar, n = o.createRadialGradient(e.x, e.y, 0, e.x, e.y, 44);
				n.addColorStop(0, `rgba(245,158,11,.55)`), n.addColorStop(1, `rgba(245,158,11,0)`), o.fillStyle = n, o.beginPath(), o.arc(e.x, e.y, 44, 0, 7), o.fill(), o.setLineDash([5 / c, 5 / c]), o.strokeStyle = t.color + `99`, o.lineWidth = 1.4 / c, o.beginPath(), o.moveTo(e.x, e.y), e.route.forEach((e) => o.lineTo(e[0], e[1])), o.stroke(), o.setLineDash([]);
			}
			for (let e of this.impacts) {
				let t = e.t / 2;
				o.strokeStyle = `rgba(56,189,248,${1 - t})`, o.lineWidth = 2.5 / c, o.beginPath(), o.arc(e.x, e.y, (8 + t * 42) / Math.sqrt(c), 0, 7), o.stroke();
			}
			for (let e of n.list) {
				let t = y[e.type] || y.komar;
				H(o, t.icon, e.x, e.y, (d(c * 26, 8, 16) + Math.sin(u * 5)) / c, t.color, e.ang);
			}
			this.route.length && (o.strokeStyle = `#38bdf8`, o.lineWidth = 2.2 / c, o.beginPath(), this.route.forEach((e, t) => t ? o.lineTo(e[0], e[1]) : o.moveTo(e[0], e[1])), o.stroke(), this.route.forEach((e, t) => {
				o.fillStyle = t ? `#fff` : y[A.ttype]?.color || `#38bdf8`, o.beginPath(), o.arc(e[0], e[1], (t ? 5 : 7) / c, 0, 7), o.fill();
			}));
		},
		tap(e, t) {
			let [r, i] = this.screenToWorld(e, t), a = n.list.find((e) => Math.hypot(e.x - r, e.y - i) * this.view.z < 22);
			if (a) {
				this.open(`threat`, a);
				return;
			}
			if (this.sheetName === `targets` && this.tab === `targets`) {
				this.route.length < 8 && (this.route.push([r, i]), F.click()), this.hint();
				return;
			}
			if (this.sheetName) {
				this.close();
				return;
			}
			let o = V.regionAt(r, i);
			this.region = o === this.region ? null : o, this.hint();
		},
		hint() {
			let e = g(`#hint`);
			if (!e) return;
			let t = y[A.ttype] || y.komar;
			e.textContent = this.route.length ? `Маршрут «${t.name}»: точок ${this.route.length}. Натисніть «Пуск».` : this.region ? `${this.region.title}: оберіть «Світ» для прогулянки або «Пуск» для маршруту.` : `Небо чисте — натисніть «Пуск» або «Хвиля», щоб запустити цілі, або «Світ» для 3D.`;
		},
		launch() {
			let e = y[A.ttype] || y.komar, t = this.route.slice();
			if (!t.length) {
				let r = this.region && !this.region.enemy ? this.region : n.city(), i = re.spawn[Math.random() * re.spawn.length | 0];
				t = e.range < 120 ? [[r.x - 35, r.y - 20], [r.x, r.y]] : [[i[0], i[1]], [r.x, r.y]];
			}
			n.add(A.ttype, t, this.speedSel ?? void 0) && (this.route = [], this.close(), R(`Запущено: ${e.name}`)), this.hint();
		},
		launchType(e) {
			let t = y[e] || y.komar;
			A.ttype = e, this.speedSel = null, P();
			let r = this.route.slice();
			if (!r.length) {
				let e = this.region && !this.region.enemy ? this.region : n.city(), i = re.spawn[Math.random() * re.spawn.length | 0];
				r = t.range < 120 ? [[e.x - 35, e.y - 20], [e.x, e.y]] : [[i[0], i[1]], [e.x, e.y]];
			}
			let i = n.add(e, r, t.speed);
			i && (this.route = []), c?.on && c.mode !== `intercept` ? (i ? R(`Запущено на карті та в 3D: ${t.name}`) : c.launchWorldThreat(e), this.close()) : i && (this.close(), R(`Запущено: ${t.name}`)), this.hint();
		},
		launchWithControl(e) {
			let t = y[e] || y.shahed;
			A.ttype = e, this.speedSel = null, P(), this.close(), c?.launchControlled(e), R(`Керуєте: ${t.name}`), this.hint();
		},
		intercept(e, t) {
			e && n.list.includes(e) && (!r || !c ? R(`Цей пристрій не підтримує WebGL`) : (this.close(), A.icpt = t || A.icpt, P(), g(`#menu`)?.classList.remove(`on`), g(`#game`)?.classList.add(`on`), c.start(e, A.icpt), this.push()));
		},
		exitGame() {
			c?.stop(), g(`#game`)?.classList.remove(`on`), g(`#menu`)?.classList.add(`on`);
			let e = g(`#result`);
			e && (e.style.display = `none`);
			let t = g(`#benchModal`);
			t && (t.style.display = `none`);
			let n = g(`#doorBtn`);
			n && (n.style.display = `none`), this.close(), this.hint();
		},
		push() {
			try {
				history.pushState({ g: 1 }, ``);
			} catch {}
		},
		close() {
			g(`#sheet`)?.classList.remove(`on`), this.sheetName = null, _(`nav button, #gameTabs button`).forEach((e) => e.classList.remove(`active`));
		},
		open(e, t) {
			F.init(), this.sheetName = e, this.arg = t;
			let n = g(`#sheet`);
			if (!n) return;
			n.classList.add(`on`), n.innerHTML = ``, _(`nav button, #gameTabs button`).forEach((t) => t.classList.toggle(`active`, t.dataset.tab === e));
			let r = document.createElement(`div`);
			switch (r.className = `sheet-grab`, n.appendChild(r), e) {
				case `world`:
					this.s_world(n);
					break;
				case `icpt`:
					this.s_icpt(n);
					break;
				case `targets`:
					this.s_targets(n);
					break;
				case `threat`:
					this.s_threat(n, t);
					break;
				case `tech`:
					this.s_tech(n, t);
					break;
				case `character`:
					this.s_character(n);
					break;
				case `weather`:
					this.s_weather(n);
					break;
				case `settings`:
					this.s_settings(n);
					break;
				case `alerts`:
					this.s_alerts(n);
					break;
				case `info`:
					this.s_info(n);
					break;
				default: this.s_world(n);
			}
			let i = document.createElement(`button`);
			i.className = `wide close-btn`, i.textContent = `Закрити`, i.onclick = () => this.close(), n.appendChild(i);
		},
		el(e, t, n) {
			let r = document.createElement(`div`);
			return n && (r.className = n), r.innerHTML = t, e.appendChild(r), r;
		},
		tile(e, t, n, r, i, a, o = ``) {
			let s = document.createElement(`button`);
			s.className = `tile` + (i ? ` sel` : ``);
			let c = document.createElement(`canvas`);
			c.width = c.height = 60;
			let l = c.getContext(`2d`);
			l && H(l, n, 30, 30, 25, n === `icpt` ? `#38bdf8` : r), s.appendChild(c);
			let u = document.createElement(`span`);
			if (u.textContent = t, u.style.color = `#f1f5f9`, s.appendChild(u), o) {
				let e = document.createElement(`small`);
				e.textContent = o, e.className = `muted`, s.appendChild(e);
			}
			return s.onclick = () => {
				F.click(), a();
			}, e.appendChild(s), s;
		},
		buttons(e, t) {
			let n = this.el(e, ``, `row`);
			for (let [e, r, i] of t) {
				let t = document.createElement(`button`);
				t.textContent = e, t.className = i || ``, t.onclick = () => {
					F.click(), r();
				}, n.appendChild(t);
			}
		},
		toggle(e, t, n, r) {
			let i = this.el(e, `<span>${t}</span>`, `line`), a = document.createElement(`button`), o = () => {
				a.textContent = A[n] ? `Увімк.` : `Вимк.`, a.classList.toggle(`sel`, !!A[n]);
			};
			o(), a.onclick = () => {
				A[n] = !A[n], o(), P(), F.click(), r?.();
			}, i.appendChild(a);
		},
		choice(e, t, n, r, i) {
			let a = this.el(e, t ? `<span>${t}</span>` : ``, `line`), o = document.createElement(`div`);
			o.className = `opt`;
			for (let [e, t] of n) {
				let n = document.createElement(`button`);
				n.textContent = t, e === r && (n.className = `sel`), n.onclick = () => {
					F.click(), i(e), P(), this.sheetName && this.open(this.sheetName, this.arg);
				}, o.appendChild(n);
			}
			a.appendChild(o);
		},
		slider(e, t, n, r, i, a, o) {
			let s = this.el(e, ``, `line`), c = document.createElement(`span`), l = Number(A[n]);
			c.textContent = o ? o(l) : t, s.appendChild(c);
			let u = document.createElement(`input`);
			u.type = `range`, u.min = String(r), u.max = String(i), u.value = String(l), u.oninput = () => {
				let e = Number(u.value);
				A[n] = e, c.textContent = o ? o(e) : t, P(), a?.();
			}, s.appendChild(u);
		},
		s_world(e) {
			this.el(e, `<h3>🌍 Ігровий 3D-світ</h3>`), this.el(e, `<p class="muted" style="text-align:center;margin-bottom:8px">Вигаданий світ: міста, села, школи, лікарні, ТЦ, заводи, електростанції, парки, стадіони, озера, річки, мости, дороги та поїзди.</p>`), this.buttons(e, [[
				`🚶 Персонаж`,
				() => {
					this.close(), c?.enterWorld(`character`);
				},
				`primary`
			], [`🚙 МВГ (Турель)`, () => {
				this.close(), c?.enterWorld(`turret`);
			}]]), this.buttons(e, [[`✈ Флот апаратів`, () => {
				this.close(), c?.enterWorld(`drone`);
			}], [`🦅 Вільна камера`, () => {
				this.close(), c?.enterWorld(`free`);
			}]]), this.buttons(e, [[`👁 Спостерігач`, () => {
				this.close(), c?.enterWorld(`observer`);
			}], [`🎯 Перехоплювач`, () => {
				F.click(), this.open(`icpt`);
			}]]), this.el(e, `<div class="sec">Швидкий перехід до локацій</div>`);
			let t = [
				[`park`, `🌳 Парк`],
				[`city`, `🏙 Місто`],
				[`mall`, `🏬 ТЦ і парковка`],
				[`school`, `🏫 Школа`],
				[`hospital`, `🏥 Лікарня`],
				[`stadium`, `🏟 Стадіон`],
				[`lake`, `🌊 Озеро`],
				[`village`, `🏡 Село`],
				[`factory`, `🏭 Завод`],
				[`power`, `⚡ Електростанція`],
				[`rail`, `🚆 Вокзал / Поїзд`],
				[`arena`, `🧱 Арена руйнувань`]
			], n = this.el(e, ``, `grid-2`);
			for (let [e, r] of t) {
				let t = document.createElement(`button`);
				t.textContent = r, t.onclick = () => {
					F.click(), this.close(), c?.on && c.mode !== `intercept` ? c.teleport(e) : c?.enterWorld(`observer`, e);
				}, n.appendChild(t);
			}
			if (s) {
				this.el(e, `<div class="sec">Інтер’єри будівель (2 поверхи, двері)</div>`);
				let t = this.el(e, ``, `grid-2`);
				for (let e of s.list()) {
					let n = document.createElement(`button`);
					n.textContent = `${e.icon} ${e.name}`, c?.on && c.mode === `interior` && s.id === e.id && (n.className = `sel`), n.onclick = () => {
						F.click(), this.close(), c?.enterInterior(e.id);
					}, t.appendChild(n);
				}
				c?.on && c.mode === `interior` && this.buttons(e, [[
					`🚪 Вийти назовні`,
					() => {
						this.close(), c.exitInterior();
					},
					`primary`
				], [s.camMode ? `👁 3-тя особа` : `👁 1-ша особа`, () => {
					c.toggleInteriorCam(), this.open(`world`);
				}]]);
			}
			this.el(e, `<div class="sec">Фізика руйнувань (вигадана арена)</div>`);
			let r = c?.on && a ? a.props.filter((e) => e.damaged).length : 0, i = c?.on && a ? a.props.filter((e) => !e.damaged && e.hp < e.maxHp).length : 0, o = c?.on ? c.craters.length : 0;
			this.buttons(e, [
				[
					`🧱 Арена руйнувань`,
					() => {
						this.close(), c?.on && c.mode !== `intercept` ? c.teleport(`arena`) : c?.enterWorld(`observer`, `arena`);
					},
					`primary`
				],
				[`💥 Ефект`, () => {
					c?.on && c.mode !== `intercept` && c.mode !== `interior` || c?.enterWorld(`observer`, `arena`), setTimeout(() => {
						c?.on && c.mode !== `intercept` && c.mode !== `interior` && c.demoBlast();
					}, 120), this.close();
				}],
				[`🔧 Віднов. (${r + i + o})`, () => {
					c?.restoreDecorations(), this.open(`world`);
				}]
			]), this.buttons(e, [[`🔺 Падіння шахеда на дім`, () => {
				c?.on && c.mode !== `intercept` && c.mode !== `interior` || c?.enterWorld(`observer`, `city`), setTimeout(() => {
					c?.on && c.mode !== `intercept` && c.mode !== `interior` && c.spawnDemoFall();
				}, 140), this.close();
			}]]), c?.on || (this.el(e, `<div class="sec">Сектори на карті</div>`), this.toggle(e, `Автоматичні хвилі`, `waves`), this.buttons(e, [[`🔊 Сирена`, () => F.siren()], [`↺ Скинути вид`, () => {
				this.fit(), this.close();
			}]]));
		},
		s_icpt(e) {
			let _all = Object.entries(x), _cur = x[A.icpt] || x.p1;
			this.el(e, `<h3>🎯 Перехоплювачі (${_all.length})</h3>`), this.el(e, `<p class="muted" style="margin-bottom:8px">Оберіть будь-який перехоплювач зі списку або натисніть «Виліт» для миттєвого запуску на ціль.</p>`);
			let _list = this.el(e, ``, `launch-list`);
			for (let [_id, _it] of _all) {
				let _card = document.createElement(`div`);
				_card.className = `launch-card` + (A.icpt === _id ? ` sel` : ``);
				let _cv = document.createElement(`canvas`);
				_cv.width = _cv.height = 56;
				let _ctx = _cv.getContext(`2d`), _col = `rgb(${Math.round(_it.accent[0] * 255)},${Math.round(_it.accent[1] * 255)},${Math.round(_it.accent[2] * 255)})`;
				_ctx && H(_ctx, `icpt`, 28, 28, 22, _col);
				let _meta = document.createElement(`div`);
				_meta.className = `launch-meta`, _meta.innerHTML = `<b>${_it.name}</b><span>${_it.min}–${_it.max} км/г · бат. ${_it.battery} хв · радіус ${_it.fuse} м</span>`, _meta.onclick = () => {
					F.click(), A.icpt = _id, P(), this.open(`icpt`);
				};
				let _acts = document.createElement(`div`);
				_acts.className = `launch-acts`;
				let _go = document.createElement(`button`);
				_go.className = `launch-btn ctrl-btn`, _go.textContent = `Виліт`, _go.onclick = (ev) => {
					ev.stopPropagation(), F.init(), I(25), A.icpt = _id, P();
					let _tg = n.list.find((t) => !t.engaged) || n.list[0] || n.random(!0);
					_tg && this.intercept(_tg, _id);
				}, _acts.appendChild(_go), _card.appendChild(_cv), _card.appendChild(_meta), _card.appendChild(_acts), _list.appendChild(_card);
			}
			this.el(e, `<b>Обрано: ${_cur.name}</b> · маневреність ${Math.round(_cur.turn * 50)}% · стартова швидкість ${_cur.speed} км/год · активних цілей: ${n.list.length}`, `info`), this.buttons(e, [[
				`🚀 Швидкий виліт (${_cur.name})`,
				() => {
					F.init(), I(25);
					let _tg = n.list.find((t) => !t.engaged) || n.list[0] || n.random(!0);
					_tg && this.intercept(_tg, A.icpt);
				},
				`primary`
			], [`🚙 МВГ Турель`, () => {
				this.close(), c?.enterWorld(`turret`);
			}]]);
		},
		s_targets(e) {
			let t = [
				[`targets`, `Цілі (4 папки)`],
				[`fleet`, `Флот (${c?.drones.length || 8})`],
				[`wave`, `Хвиля`],
				[`icpt`, `Перехопл.`],
				[`active`, `У небі (${n.list.length})`],
				[`catalog`, `Довідник (${D.length})`]
			], r = () => {
				this.tab === `targets` && this.el(e, `<div class="sec">Інші розділи</div>`);
				let n = this.el(e, ``, `tabs`);
				for (let [e, r] of t) {
					let t = document.createElement(`button`);
					t.textContent = r, this.tab === e && (t.className = `sel`), t.onclick = () => {
						F.click(), this.tab = e, this.open(`targets`);
					}, n.appendChild(t);
				}
			};
			if (this.tab !== `targets` && r(), this.tab === `targets`) {
				let _pr = this.el(e, ``, `paint-row`);
				for (let [pid, plbl] of [
					[`default`, `Класичний`],
					[`black`, `⬛ Чорний`],
					[`white`, `⬜ Білий`],
					[`festive`, `🎄 Святковий`]
				]) {
					let pb = document.createElement(`button`);
					pb.className = `paint-btn` + ((A.craftColor || `default`) === pid ? ` sel` : ``), pb.textContent = plbl, pb.onclick = () => {
						F.click(), A.craftColor = pid, P(), this.open(`targets`), R(`Стиль дронів і ракет: ${plbl}`);
					}, _pr.appendChild(pb);
				}
				let t = this.el(e, ``, `folder-row`), n = Object.entries(y).sort((a, b) => (b[1].speed || 0) - (a[1].speed || 0));
				for (let e of v) {
					let r = n.filter(([, t]) => t.folder === e.id).length, i = document.createElement(`button`);
					i.className = `folder-btn` + (this.folder === e.id ? ` sel` : ``), i.innerHTML = `<span class="f-ico">${e.icon}</span><span class="f-lbl">${e.label}</span><small>${r}</small>`, i.onclick = () => {
						F.click(), this.folder = e.id, this.open(`targets`);
					}, t.appendChild(i);
				}
				let i = this.el(e, ``, `launch-list`);
				for (let [e, t] of n) {
					if (t.folder !== this.folder) continue;
					let n = document.createElement(`div`);
					n.className = `launch-card` + (A.ttype === e ? ` sel` : ``);
					let r = document.createElement(`canvas`);
					r.width = r.height = 56;
					let a = r.getContext(`2d`);
					a && H(a, t.icon, 28, 28, 22, t.color);
					let o = document.createElement(`div`);
					o.className = `launch-meta`, o.innerHTML = `<b>${t.name}</b><span>${t.speed} км/г · вис. ${t.alt} м</span>`, o.onclick = () => {
						F.click(), A.ttype = e, this.speedSel = null, P(), this.hint(), this.open(`targets`);
					};
					let s = document.createElement(`div`);
					s.className = `launch-acts`;
					let c = document.createElement(`button`);
					c.className = `launch-btn map-btn`, c.textContent = `На карті`, c.onclick = (t) => {
						t.stopPropagation(), F.click(), I(20), this.launchType(e);
					};
					let l = document.createElement(`button`);
					l.className = `launch-btn ctrl-btn`, l.textContent = `З керув.`, l.onclick = (t) => {
						t.stopPropagation(), F.click(), I(25), this.launchWithControl(e);
					}, s.appendChild(c), s.appendChild(l), n.appendChild(r), n.appendChild(o), n.appendChild(s), i.appendChild(n);
				}
				let a = y[A.ttype] || y.shahed || y.komar;
				this.el(e, `<b>${a.name}</b> — ${a.desc}`, `info`), this.route.length && this.buttons(e, [[`Прибрати точку`, () => {
					this.route.pop(), this.hint(), this.open(`targets`);
				}], [`Очистити маршрут`, () => {
					this.route = [], this.hint(), this.open(`targets`);
				}]]), r();
			} else if (this.tab === `fleet`) {
				this.el(e, `<h3>Вибір і керування об’єктами</h3>`), this.el(e, `<p class="muted" style="margin-bottom:8px">Обирайте будь-який дрон, швидкий чи абстрактний апарат зі списку або прямо на мінікарті. Кожен об’єкт має власну камеру, статус і точку маршруту.</p>`), this.buttons(e, [[`🌐 Загальна камера`, () => {
					c?.on ? c.returnToOverview() : c?.enterWorld(`observer`), this.close();
				}], [`↻ Скинути активний`, () => {
					c?.on && c.mode === `drone` || c?.enterWorld(`drone`), c?.resetDrone(!0), this.close();
				}]]);
				let t = c?.drones || [];
				this.el(e, `<div class="sec">Активний флот (${t.length}/16)</div>`), t.forEach((t, n) => {
					let r = !!(c?.on && c.mode === `drone` && n === c.activeDroneIdx), i = t.crashed ? `Падіння` : t.status === `dive` ? `Піке` : t.autoFly && t.wp ? `До точки` : t.autoFly ? `Авто` : `Ручний`, a = [
						`Зад`,
						`FPV`,
						`Орб`
					][t.camMode || 0], o = t.wp ? ` · 📍 ${Math.round(t.wp[0])},${Math.round(t.wp[1])}` : ``, s = this.el(e, `<span><b style="color:${t.color}">● ${t.name}</b> <span class="badge ${r ? `st-eng` : t.wp ? `st-fast` : `st-fly`}">${i}</span><br><span class="muted">${C(t.cat)} · ${Math.round(t.speed)} км/г · ${Math.round(t.y)} м · 🎥 ${a}${o}</span></span>`, `line`), l = document.createElement(`div`);
					l.className = `opt`;
					let u = document.createElement(`button`);
					u.textContent = `📍`, u.setAttribute(`aria-label`, `Вказати точку`), u.onclick = () => {
						c && (c.selectDrone(n, !1, !1), c.wpPickMode = !0, c.syncControls(), this.close(), R(`${t.name}: торкніться точки на мінікарті`));
					};
					let d = document.createElement(`button`);
					d.textContent = r ? `Актив.` : `Керув.`, r && (d.className = `sel`), d.onclick = () => {
						c?.selectDrone(n, !1, !0), this.close();
					}, l.appendChild(u), l.appendChild(d), s.appendChild(l);
				}), this.el(e, `<div class="sec">Додати і взяти керування</div>`);
				let n = this.el(e, ``, `chip-row`);
				for (let e of b) {
					let t = document.createElement(`button`);
					t.textContent = e.label, t.className = `chip` + (this.cat === e.id ? ` sel` : ``), t.onclick = () => {
						this.cat = e.id, this.open(`targets`);
					}, n.appendChild(t);
				}
				let r = this.el(e, ``, `grid`);
				for (let [e, t] of Object.entries(y)) (this.cat === `all` || t.cat === this.cat) && this.tile(r, t.name, t.icon, t.color, !1, () => {
					c?.on && c.mode !== `intercept` || c?.enterWorld(`drone`), c?.addCraft(e, !0), this.close();
				}, `${Math.min(680, t.speed)} км/г`);
				this.el(e, `<div class="sec">Курс активного об’єкта у локацію</div>`);
				let i = this.el(e, ``, `grid-2`);
				for (let [e, t] of [
					[`park`, `🌳 Парк`],
					[`lake`, `🌊 Озеро`],
					[`stadium`, `🏟 Стадіон`],
					[`rail`, `🚆 Залізниця`],
					[`factory`, `🏭 Промзона`],
					[`arena`, `🧱 Арена`]
				]) {
					let n = document.createElement(`button`);
					n.textContent = t, n.onclick = () => {
						F.click(), c?.on && c.mode !== `intercept` || c?.enterWorld(`drone`);
						let t = a?.landmarks.find((t) => t.id === e);
						t && c?.setDroneWaypoint(t.x, t.z, !0), this.close();
					}, i.appendChild(n);
				}
			} else if (this.tab === `catalog`) {
				this.el(e, `<h3>📘 Довідковий каталог техніки</h3>`), this.el(e, `<p class="muted" style="margin-bottom:8px">Реальні відомі назви дронів, ракет та авіаційної техніки. Невідомі характеристики не вигадані; інструкцій із застосування немає.</p>`);
				let t = document.createElement(`input`);
				t.type = `search`, t.className = `search-inp`, t.placeholder = `Пошук моделі (напр. Shahed, F-16, МіГ-29)…`, t.value = this.techQuery, e.appendChild(t);
				let n = this.el(e, ``, `chip-row`);
				for (let e of O) {
					let t = document.createElement(`button`);
					t.textContent = e.label, t.className = `chip` + (this.techCat === e.id ? ` sel` : ``), t.onclick = () => {
						F.click(), this.techCat = e.id, this.open(`targets`);
					}, n.appendChild(t);
				}
				let r = this.el(e, ``), i = () => {
					r.innerHTML = ``;
					let e = this.techQuery.trim().toLowerCase(), t = D.filter((t) => (this.techCat === `all` || t.cat === this.techCat) && (!e || t.name.toLowerCase().includes(e) || t.type.toLowerCase().includes(e)));
					if (!t.length) this.el(r, `За вашим запитом нічого не знайдено.`, `muted info`);
					else for (let e of t) {
						let t = e.cat === `uav` ? `st-fly` : e.cat === `cruise` ? `st-fast` : e.cat === `aviation` ? `st-air` : `st-eng`, n = this.el(r, `<span><b>${e.name}</b> <span class="badge ${t}">${e.type}</span><br><span class="muted">Швидкість: ${e.speed} · Дальність: ${e.range}</span></span>`, `line`), i = document.createElement(`button`);
						i.textContent = `Картка`, i.onclick = () => {
							F.click(), this.open(`tech`, e);
						}, n.appendChild(i);
					}
				};
				t.oninput = () => {
					this.techQuery = t.value, i();
				}, i();
			} else if (this.tab === `wave`) this.el(e, `<h3>Конструктор ігрової хвилі</h3>`), this.el(e, `<p class="muted" style="margin-bottom:8px">Усі літаючі об’єкти вигадані та працюють за спрощеною аркадною логікою.</p>`), this.slider(e, `Дрони`, `droneWaveN`, 8, 15, null, (e) => `Безпілотників у хвилі: ${e} (8–15)`), this.slider(e, `Абстрактні цілі`, `abstractWaveN`, 0, 15, null, (e) => `Абстрактних цілей: ${e} (до 15)`), this.buttons(e, [[
				`🌊 Створити хвилю (${A.droneWaveN} + ${A.abstractWaveN})`,
				() => {
					n.customWave(A.droneWaveN, A.abstractWaveN), this.close();
				},
				`primary`
			]]), this.buttons(e, [[`+1 випадковий`, () => {
				n.random(), this.open(`targets`);
			}], [`Очистити небо`, () => {
				n.list.length = 0, R(`Небо очищено`), this.open(`targets`);
			}]]);
			else if (this.tab === `icpt`) {
				let t = this.el(e, ``, `grid`);
				for (let [e, n] of Object.entries(x)) this.tile(t, n.name, `icpt`, `#38bdf8`, A.icpt === e, () => {
					A.icpt = e, P(), this.open(`targets`);
				}, `${n.max} км/г`);
				let n = x[A.icpt] || x.p1;
				this.el(e, `<b>${n.name}</b>: ${n.min}–${n.max} км/год · батарея ${n.battery} хв · маневреність ${Math.round(n.turn * 50)}% · радіус дії ${n.fuse} м`, `info`), this.el(e, `<div class="sec">Мобільна вогнева група (на машині)</div>`), this.buttons(e, [[
					`🚙 МВГ Пікап з туреллю`,
					() => {
						this.close(), c?.enterWorld(`turret`);
					},
					`primary`
				], [`🔄 Наступна МВГ`, () => {
					this.close(), c?.cycleTurretSlot();
				}]]);
			} else {
				n.list.length || this.el(e, `Активних літаючих об’єктів немає. Запустіть хвилю або одиночний об’єкт.`, `info`);
				let t = this.region && !this.region.enemy ? this.region : { ...V.cities[0] };
				for (let r of [...n.list].sort((e, n) => Math.hypot(e.x - t.x, e.y - t.y) - Math.hypot(n.x - t.x, n.y - t.y))) {
					let i = y[r.type] || y.komar, a = r.engaged ? `Перехоплення` : r.speed > 550 ? `Швидка ціль` : `У польоті`, o = r.engaged ? `st-eng` : r.speed > 550 ? `st-fast` : `st-fly`, s = this.el(e, `<span><b style="color:${i.color}">${i.name}</b> <span class="badge ${o}">${a}</span><br><span class="muted">${Math.round(Math.hypot(r.x - t.x, r.y - t.y))} км · ${r.speed} км/г · ${n.where(r)}</span></span>`, `line`), l = document.createElement(`div`);
					l.className = `opt`;
					let u = document.createElement(`button`);
					u.textContent = `🔊`, u.setAttribute(`aria-label`, `Звук об’єкта`), u.onclick = () => {
						F.init(), F.targetSound(i.cat);
					}, l.appendChild(u);
					let d = document.createElement(`button`);
					d.textContent = `✈`, d.setAttribute(`aria-label`, `Взяти керування`), d.onclick = () => {
						this.close(), c?.takeOverAmbient(r.id);
					}, l.appendChild(d);
					let f = document.createElement(`button`);
					f.textContent = `Перехопити`, f.onclick = () => this.open(`threat`, r), l.appendChild(f), s.appendChild(l);
				}
				this.buttons(e, [[`Журнал подій`, () => this.open(`alerts`)], [`Очистити`, () => {
					n.list.length = 0, this.open(`targets`);
				}]]);
			}
		},
		s_threat(e, t) {
			if (!t) {
				this.tab = `active`, this.open(`targets`);
				return;
			}
			let r = y[t.type] || y.komar;
			this.el(e, `<h3 style="color:${r.color}">${r.name}</h3>`), this.el(e, `${r.desc}<br>Швидкість ${t.speed} км/год · висота ${r.alt} м · ${n.where(t)}`, `info`), this.el(e, `Оберіть чим збивати — перехоплювач або МВГ на пікапі:`, `info`), this.buttons(e, [[
				`🚙 МВГ (Пікап з туреллю)`,
				() => {
					this.close(), c?.enterWorld(`turret`), c?.launchWorldThreat(t.type);
				},
				`primary`
			]]);
			let i = this.el(e, ``, `grid`);
			for (let [e, n] of Object.entries(x)) this.tile(i, n.name, `icpt`, `#38bdf8`, A.icpt === e, () => this.intercept(t, e), n.max < t.speed ? `повільний` : `${n.max} км/г`);
		},
		s_tech(e, t) {
			if (!t) {
				this.tab = `catalog`, this.open(`targets`);
				return;
			}
			let n = t.cat === `uav` ? `st-fly` : t.cat === `cruise` ? `st-fast` : t.cat === `aviation` ? `st-air` : `st-eng`;
			this.el(e, `<h3>${t.name}</h3>`), this.el(e, `<div style="text-align:center;margin-bottom:10px"><span class="badge ${n}">${t.type}</span></div>`), this.el(e, `<b>Категорія:</b> ${t.type}<br><b>Швидкість:</b> ${t.speed}<br><b>Дальність:</b> ${t.range}<br><b>Маса:</b> ${t.mass}`, `info`), this.el(e, t.note, `muted info`), this.buttons(e, [[
				`← Назад до каталогу`,
				() => {
					this.tab = `catalog`, this.open(`targets`);
				},
				`primary`
			]]);
		},
		s_character(e) {
			this.el(e, `<h3>🚶 3D-персонаж</h3>`), this.el(e, `<p class="muted" style="text-align:center;margin-bottom:8px">Ходіть по безпечних зонах вигаданого світу з камерою від третьої особи.</p>`), this.buttons(e, [[
				c?.on && c.mode === `character` ? `✓ Уже в режимі персонажа` : `▶ Грати за персонажа`,
				() => {
					this.close(), c?.enterWorld(`character`);
				},
				`primary`
			]]), this.buttons(e, [[c?.on && c.mode === `turret` ? `✓ Уже на пікапі МВГ` : `🚙 МВГ (Пікап з туреллю)`, () => {
				this.close(), c?.enterWorld(`turret`);
			}]]), this.el(e, `<div class="sec">Одяг та стиль</div>`);
			let t = this.el(e, ``, `grid-2`);
			for (let e of S) {
				let n = document.createElement(`button`);
				n.textContent = e.name, A.outfit === e.id && (n.className = `sel`), n.onclick = () => {
					A.outfit = e.id, P(), F.click(), this.open(`character`);
				}, t.appendChild(n);
			}
			this.el(e, `<div class="sec">Параметри</div>`), this.slider(e, `Швидкість`, `charSpeed`, 60, 180, null, (e) => `Швидкість ходьби: ${e}%`), this.toggle(e, `Декоративний макет (без стрільби)`, `charProp`), this.el(e, `<div class="sec">Перемістити у безпечну зону</div>`);
			let n = this.el(e, ``, `grid-2`);
			for (let [e, t] of [
				[`park`, `🌳 Парк`],
				[`city`, `🏙 Площа міста`],
				[`mall`, `🏬 Біля ТЦ`],
				[`school`, `🏫 Подвір’я школи`],
				[`stadium`, `🏟 Стадіон`],
				[`lake`, `🌊 Берег озера`]
			]) {
				let r = document.createElement(`button`);
				r.textContent = t, r.onclick = () => {
					this.close(), c?.enterWorld(`character`, e);
				}, n.appendChild(r);
			}
			if (s) {
				this.el(e, `<div class="sec">Зайти в інтер’єр будівлі</div>`);
				let t = this.el(e, ``, `grid-2`);
				for (let e of s.list()) {
					let n = document.createElement(`button`);
					n.textContent = `${e.icon} ${e.name}`, n.onclick = () => {
						F.click(), this.close(), c?.enterInterior(e.id);
					}, t.appendChild(n);
				}
			}
			this.el(e, `Декоративний макет є виключно візуальним елементом спорядження — стрільба по людях або будівлях неможлива.`, `muted info`);
		},
		s_weather(e) {
			this.el(e, `<h3>🌤 Погода та час (${te.text()})</h3>`), this.choice(e, `Час доби`, [
				[`auto`, `Авто`],
				[`dawn`, `Світанок`],
				[`sunrise`, `Схід`],
				[`day`, `День`],
				[`sunset`, `Захід`],
				[`night`, `Ніч`]
			], A.tod, (e) => te.set(e));
			let t = this.el(e, ``, `line`), n = document.createElement(`span`);
			n.textContent = `Година: ${te.text()}`, t.appendChild(n);
			let i = document.createElement(`input`);
			i.type = `range`, i.min = `0`, i.max = `23.9`, i.step = `0.25`, i.value = String(te.hour()), i.oninput = () => {
				A.tod = `custom`, A.customHour = +i.value, n.textContent = `Година: ${te.text()}`, P();
			}, t.appendChild(i), this.toggle(e, `❄️ Зимовий режим (сніг та ялинка)`, `winter`, () => {
				a?.clear(), R(A.winter ? `❄️ Зиму та ялинку увімкнено` : `🌿 Літній режим увімкнено`);
			}), this.choice(e, `Опади / небо`, [
				[`clear`, `☀️ Ясно`],
				[`cloudy`, `☁ Хмарно`],
				[`rain`, `🌧 Дощ`],
				[`snow`, `❄️ Сніг`]
			], A.weather, (e) => {
				A.weather = e;
			}), this.slider(e, `Туман`, `fog`, 0, 100, null, (e) => `Туман: ${e}%`), this.slider(e, `Хмарність`, `clouds`, 0, 100, null, (e) => `Хмарність: ${e}%`), this.toggle(e, `Автоматичні блискавки (Гроза)`, `storm`), this.buttons(e, [[
				`⚡ Викликати блискавку`,
				() => {
					c?.on ? ne.triggerLightning(r?.cam?.eye || [
						0,
						30,
						0
					]) : R(`Увійдіть у 3D-світ, щоб побачити блискавку`);
				},
				`primary`
			]]), this.choice(e, `Швидкість карти`, [
				[1, `×1`],
				[20, `×20`],
				[60, `×60`],
				[200, `×200`],
				[0, `Пауза`]
			], A.mapSpeed, (e) => {
				A.mapSpeed = e;
			});
		},
		s_settings(e) {
			this.el(e, `<h3>⚙️ Налаштування · v1.1</h3>`), this.el(e, `<div class="sec">Оптимізація (Realme 14T / 120 Гц)</div>`), this.choice(e, `Якість графіки`, [
				[0, `Низька`],
				[1, `Середня`],
				[2, `Висока`]
			], A.quality, (e) => {
				A.quality = e, A.maxFps = !1, c && (c.autoLodLevel = 0);
			}), this.toggle(e, `Максимальний FPS`, `maxFps`, () => {
				c && (c.autoLodLevel = 0), A.maxFps && R(`Увімкнено режим максимального FPS`);
			}), this.toggle(e, `Авто-оптимізація (LOD)`, `autoLod`, () => {
				!A.autoLod && c && (c.autoLodLevel = 0);
			}), this.choice(e, `Ліміт FPS`, [
				[0, `120 Гц`],
				[30, `30`],
				[60, `60`],
				[120, `120`]
			], A.fpsCap, (e) => {
				A.fpsCap = e;
			}), this.choice(e, `Якість текстур`, [
				[0, `128 / 2×`],
				[1, `256 / 4×`],
				[2, `512 / 8×`]
			], A.texQual ?? 1, (e) => {
				A.texQual = e, r?.resetTextures?.(), R(e === 2 ? `Текстури: ультра 512×512` : e === 1 ? `Текстури: середні 256×256` : `Текстури: економ 128×128`);
			}), this.toggle(e, `❄️ Зимовий режим (сніг та ялинка)`, `winter`, () => {
				a?.clear(), R(A.winter ? `❄️ Зимовий режим увімкнено` : `🌿 Звичайний режим увімкнено`);
			}), this.choice(e, `Якість ефектів`, [
				[0, `Економ`],
				[1, `Стандарт`],
				[2, `Макс.`]
			], A.fxQual ?? 1, (e) => {
				A.fxQual = e;
			}), this.choice(e, `Тіні`, [
				[0, `Вимк`],
				[1, `Близько`],
				[2, `Далеко`]
			], A.shadowQual ?? (A.shadows ? 2 : 0), (e) => {
				A.shadowQual = e, A.shadows = e > 0;
			}), this.slider(e, `Дальність`, `drawDist`, 60, 140, null, (e) => `Дальність промальовування: ${e}%`), this.toggle(e, `Відсікання граней (Cull Face)`, `cullFace`), this.toggle(e, `Текстури вулиці`, `outTex`), this.toggle(e, `3D-уламки руйнування`, `debris3d`), this.toggle(e, `Індикатори об’єктів у 3D`, `showLabels`), this.toggle(e, `Показувати FPS / DC`, `fps`), this.buttons(e, [[
				`📊 Запустити тест FPS`,
				() => function() {
					if (!c) {
						R(`WebGL недоступний`);
						return;
					}
					K.close();
					let e = g(`#benchModal`), t = g(`#benchTitle`), n = g(`#benchBar`), r = g(`#benchBody`), i = g(`#benchClose`);
					e && (e.style.display = `flex`), t && (t.textContent = `Тест продуктивності FPS…`), n && (n.style.width = `0%`), r && (r.innerHTML = `<div class="muted">Підготовка сцен…</div>`), i && (i.style.display = `none`), c.runBenchmark((e, t) => {
						n && (n.style.width = `${e.toFixed(1)}%`), r && (r.innerHTML = `<div>${t}</div><div class="muted" style="margin-top:4px">${Math.round(e)}%</div>`);
					}, (e) => {
						t && (t.textContent = `Результати тесту FPS`), n && (n.style.width = `100%`), r && (r.innerHTML = `<div class="stat-grid"><div><b>${e.avgFps}</b><span>Середній FPS</span></div><div><b>${e.minFps}</b><span>Мін. FPS</span></div><div><b>${e.p95Ms} мс</b><span>P95 кадр</span></div><div><b>${e.avgDrawCalls}</b><span>Сер. Draw Calls</span></div></div><div class="info"><b>${e.verdict}</b><br><span class="muted">Кадрів: ${e.frames} · Auto-LOD: ${e.lodLevel}</span></div>`), i && (i.style.display = ``);
					});
				}(),
				`primary`
			]]), this.el(e, `<div class="sec">Поворот екрана (для зручної гри)</div>`), this.choice(e, `Орієнтація`, [
				[`auto`, `Авто`],
				[`left`, `Вліво`],
				[`right`, `Вправо`],
				[`css-left`, `CSS -90°`],
				[`css-right`, `CSS +90°`]
			], A.orientMode, (e) => ce(e, !0)), this.el(e, `<div class="sec">Сенсорне керування</div>`), this.slider(e, `Джойстик`, `sens`, 40, 200, null, (e) => `Чутливість руху: ${e}%`), this.slider(e, `Камера`, `camSens`, 40, 220, null, (e) => `Чутливість камери: ${e}%`), this.slider(e, `Мертва зона`, `deadzone`, 0, 25, null, (e) => `Мертва зона: ${e}%`), this.toggle(e, `Плаваючий джойстик`, `floatingStick`, () => ae()), this.toggle(e, `Інверсія вгору/вниз`, `invert`), this.toggle(e, `Автонаведення зі старту`, `autoStart`), this.toggle(e, `МВГ/ППО стріляють (AI)`, `aiTurrets`, () => c?.syncControls()), this.toggle(e, `Авто-трафік у небі`, `autoAirspace`, () => c?.syncControls()), this.el(e, `<div class="sec">Звук та атмосфера</div>`), this.toggle(e, `Увімкнути аудіо`, `sound`, () => F.vol()), this.slider(e, `Гучність`, `volume`, 0, 100, () => F.vol(), (e) => `Загальна гучність: ${e}%`), this.slider(e, `Фонові звуки`, `ambientVolume`, 0, 100, () => F.vol(), (e) => `Навколишні звуки (вітер/дощ/природа): ${e}%`), this.toggle(e, `Вібрація`, `vibro`), this.el(e, `Очки: ${j.score} · Нейтралізовано: ${j.down} · Відновлено: ${j.restored} · Фото: ${j.photos}`, `info`), this.buttons(e, [[`⛶ На весь екран`, () => {
				window.AndroidBridge?.toggleFullscreen ? (this._fs = !this._fs, window.AndroidBridge.toggleFullscreen(this._fs)) : document.fullscreenElement ? document.exitFullscreen().catch(() => {}) : document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(() => R(`Повний екран недоступний`));
			}], [`Скинути все`, () => {
				Object.assign(A, k), Object.assign(j, {
					score: 0,
					down: 0,
					missed: 0,
					launched: 0,
					restored: 0,
					photos: 0
				}), c && (c.autoLodLevel = 0), onResetLod?.(), ce(A.orientMode, !1), se(), P(), F.vol(), this.open(`settings`), R(`Налаштування та статистику скинуто`);
			}]]), this.buttons(e, [[`🎛 Налаштувати кнопки HUD`, () => { this.close(), window.__openHudEditor && window.__openHudEditor(); }]]);
		},
		s_alerts(e) {
			if (this.el(e, `<h3>Журнал подій та сигнали</h3>`), this.toggle(e, `Автоматичні хвилі`, `waves`), this.region && !this.region.enemy) {
				let t = this.region;
				this.buttons(e, [[t.manual ? `Вимкнути: ${t.name}` : `Активувати: ${t.name}`, () => {
					t.manual = !t.manual, t.manual && F.siren(), n.note(`${t.manual ? `Сигнал` : `Відбій`}: ${t.title}`), this.open(`alerts`);
				}]]);
			}
			this.buttons(e, [
				[`🔊 Сирена`, () => F.siren()],
				[`Скинути сигнали`, () => {
					V.regions.forEach((e) => e.manual = !1), this.open(`alerts`);
				}],
				[`🗑 Очистити небо`, () => {
					n.list.length = 0, c?.clearThreats(), R(`Усі цілі прибрано`), this.open(`alerts`);
				}]
			]), this.el(e, n.log.slice(0, 14).join(`<br>`) || `Журнал порожній`, `muted info`);
		},
		s_info(e) {
			let t = te.env(), r = c?.mode === `character` && o ? o.x : c?.mode === `drone` && c ? c.drone.x : c?.mode === `free` && c ? c.freePos.x : c?.obsCenter[0] || 0, i = c?.mode === `character` && o ? o.z : c?.mode === `drone` && c ? c.drone.z : c?.mode === `free` && c ? c.freePos.z : c?.obsCenter[2] || 0, l = c?.on ? w(r, i) : null, u = c?.on && a ? a.props.filter((e) => e.damaged).length : 0, d = c?.on && a ? a.props.filter((e) => !e.damaged && e.hp < e.maxHp).length : 0, f = c?.on && a ? a.props.length - u - d : 0, p = c?.on ? c.craters.length : 0, m = c?.on ? c.mode === `intercept` ? n.list.length : c.ambientSky.length + c.drones.length : n.list.length, h = c?.mode === `interior` && s ? s.currentRoom() : null, g = c?.mode === `interior` && s ? s.currentDef() : null, _ = (e) => a ? a.vehicles.filter((t) => t.kind === e).length : 0, v = c?.drone, y = v ? `${v.name} (${C(v.cat)} · ${Math.round(v.speed)}/${v.maxSpd} км/г · ${Math.round(v.y)} м · камера: ${[
				`Зад`,
				`FPV`,
				`Орб`
			][v.camMode || 0]})` : `—`, b = A.maxFps ? `Максимальний FPS` : [
				`Низька`,
				`Середня`,
				`Висока`
			][A.quality], x = c?.on ? c.getDrawCalls() : 0;
			this.el(e, `<h3>ⓘ Інформація про світ</h3>`), this.el(e, (g ? `<b>Будівля:</b> ${g.icon} ${g.name} (пов. ${h ? h.floor : 1} · ${h ? h.name : ``})<br>` : ``) + `<b>Час:</b> ${te.text()} (${t.label})<br><b>Погода:</b> ${ne.label()} · Туман ${A.fog}% · Хмари ${A.clouds}%<br>` + (l && !g ? `<b>Найближча локація:</b> ${l.icon} ${l.name} (${l.dist} м)<br>` : ``) + (c?.on && !g ? `<b>Координати:</b> X ${Math.round(r)} м, Z ${Math.round(i)} м<br>` : ``) + `<b>Вибраний об’єкт:</b> ${y}<br><b>Флот / небо:</b> ${c?.drones.length || 0} керованих · ${m} всього у повітрі<br><b>Транспорт:</b> авто ${_(`car`)}, автобуси ${_(`bus`)}, вантажівки ${_(`truck`)}, фургони ${_(`van`)} · вагонів поїздів: ${(a?.trains.length || 0) * 5}<br><b>Арена / перешкоди:</b> цілі ${f}, тріщини ${d}, руїни ${u} · <b>Ям:</b> ${p}<br><b>Графіка:</b> ${b}${c?.autoLodLevel ? ` (Auto-LOD ${c.autoLodLevel})` : ``} · Draw Calls: ${x} · Ліміт: ${A.fpsCap || `120 Гц`}`, `info`), c?.on && c.mode !== `intercept` && this.el(e, `<div class="muted info">Підказка: торкніться будь-якого об’єкта на мінікарті, натисніть 🌐 для загальної камери або 📍 для курсу. Клавіші: [ / ] — перемикання, O — загальна камера, V — зміна камери, M — точка, F — вхід/двері, B — тест руйнування, R — відновити, P — фото.</div>`), this.buttons(e, [
				[`🧱 Арена`, () => {
					this.close(), c?.on && c.mode !== `intercept` ? c.teleport(`arena`) : c?.enterWorld(`observer`, `arena`);
				}],
				[`📘 Довідник (${D.length})`, () => {
					this.tab = `catalog`, this.open(`targets`);
				}],
				[`✈ Флот`, () => {
					this.tab = `fleet`, this.open(`targets`);
				}]
			]);
		}
	};
	return K;
}

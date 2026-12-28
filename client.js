window.__ModuleLoader__.load({
	id: "dsh-reasoning-glow",
	factory: (require) => {
		const React = require("react");
		let ReactDOM = null;
		try {
			ReactDOM = require("react-dom");
		} catch {
			ReactDOM = null;
		}
		const h = React.createElement;

		/** Locale namespace owned by this plugin. */
		const NS = "reasoning-glow";
		/** The same inset defines thumb travel, pointer hit testing and tick positions. */
		const SPAN = 34; // 30px thumb, inset by 2px on both sides
		const HALF = SPAN / 2;

		/* ------------------------------------------------------------------ */
		/* Styles                                                              */
		/* ------------------------------------------------------------------ */
		const CSS = `
			.rg-root, .rg-card {
				--rg-ink: var(--dsw-alias-label-primary, #181923);
				--rg-muted: var(--dsw-alias-label-secondary, #61666b);
				--rg-blue: #1260c6;
				--rg-violet: #6d40c2;
				--rg-spectrum: linear-gradient(108deg, #305ed0, #6339c8 54%, #8d32ad);
				--rg-shadow: 0 12px 36px #1725441c, 0 2px 6px #1725440d;
				--rg-hover: color-mix(in srgb, var(--rg-ink) 6%, transparent);
				--rg-ease: cubic-bezier(.2, .75, .25, 1);
				color: var(--rg-ink);
			}
			body[data-ds-dark-theme] :is(.rg-root, .rg-card) {
				--rg-blue: #83c1ff;
				--rg-violet: #c1adff;
				--rg-spectrum: linear-gradient(108deg, #9ebeff, #c6b4ff 54%, #e7adff);
				--rg-shadow: 0 14px 38px #0005, 0 2px 7px #0003;
				--rg-hover: color-mix(in srgb, var(--rg-ink) 9%, transparent);
			}
			.rg-root { position: relative; display: inline-flex; min-width: 0; max-width: 100%; }
			.rg-root button, .rg-card button {
				display: flex; align-items: center; justify-content: center; min-width: 0;
				margin: 0; padding: 0; border: 0; background: none; color: inherit;
				font: inherit; cursor: pointer; transition: background-color .15s, color .15s;
			}
			.rg-root button:disabled, .rg-card button:disabled { cursor: default; }
			.rg-root button:focus-visible, .rg-card button:focus-visible {
				outline: 2px solid var(--rg-blue); outline-offset: 1px;
			}
			.rg-root .rg-trigger {
				gap: 4px; max-width: 230px; height: 28px; padding: 0 5px 0 8px;
				border-radius: 999px; color: var(--rg-muted); font-size: 13px; font-weight: 500; line-height: 20px;
			}
			.rg-trigger:is(:hover, [aria-expanded="true"]):not(:disabled) { background-color: var(--rg-hover); color: var(--rg-ink); }
			.rg-trigger:disabled { opacity: .55; }
			.rg-name { display: var(--dsh-composer-model-text-display, inline); font-weight: 400; }
			.rg-name, .rg-effort, .rg-title, .rg-modelName, .rg-rowName, .rg-groupTitle {
				min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
			}
			.rg-effort { flex: none; max-width: 96px; text-align: center; color: var(--rg-blue); font-size: 12px; font-weight: 600; }
			/* Reserve the widest label in the current font without adding height.
			   The right-aligned trigger's left edge also anchors the popup. */
			.rg-effort::before {
				content: attr(data-labels); display: block; white-space: pre;
				height: 0; overflow: hidden; visibility: hidden;
			}
			.rg-chev, .rg-modelChev, .rg-check { display: flex; flex: none; }
			.rg-chev { opacity: .72; transition: transform .2s var(--rg-ease); }
			.rg-chev-open { transform: rotate(180deg); }

			.rg-card {
				--rg-surface: color-mix(in srgb, var(--dsw-alias-bg-base, white) 82%, var(--dsw-alias-bg-overlay, #e9ecf2));
				--rg-accent: var(--rg-blue);
				position: fixed; z-index: 60; box-sizing: border-box;
				width: min(244px, calc(100vw - 24px)); max-height: calc(100dvh - 24px);
				overflow-x: hidden; overflow-y: auto; overscroll-behavior: contain;
				padding: 9px 11px 6px; border-radius: 20px; corner-shape: superellipse(1.35); font-family: var(--dsw-font-family, inherit);
				background: var(--rg-surface);
				border: 1px solid color-mix(in srgb, var(--rg-ink) 9%, transparent);
				box-shadow: var(--rg-shadow), inset 0 1px #ffffff0c;
				animation: rg-pop .18s var(--rg-ease);
			}
			.rg-card[data-max="true"] { --rg-accent: var(--rg-violet); }
			.rg-card[data-models="true"] { display: flex; flex-direction: column; }
			.rg-card[data-models="true"] .rg-paneHead { flex: none; }
			@keyframes rg-pop { from { opacity: 0; transform: translateY(4px) scale(.98); } }

			.rg-head { position: relative; text-align: center; }
			.rg-title { margin-inline: 23px; color: var(--rg-accent); font-size: 17px; line-height: 22px; font-weight: 600; letter-spacing: -.25px; }
			.rg-title-max .rg-titleValue, .rg-effort-max {
				background: var(--rg-spectrum); -webkit-background-clip: text; background-clip: text; color: transparent;
			}
			.rg-title-muted { color: var(--rg-muted); font-size: 14px; font-weight: 500; }
			.rg-titleValue { display: block; overflow: hidden; text-overflow: ellipsis; animation: rg-rise .23s var(--rg-ease); }
			@keyframes rg-rise { from { opacity: .4; transform: translateY(3px) scale(.92); } }
			.rg-card :is(.rg-reset, .rg-back) { width: 24px; height: 24px; border-radius: 50%; corner-shape: round; color: var(--rg-muted); }
			.rg-card .rg-reset { position: absolute; top: -2px; right: -3px; opacity: .78; }
			.rg-reset:disabled { opacity: .32; }
			.rg-reset svg { transition: transform .32s var(--rg-ease); }
			.rg-reset:hover:not(:disabled) svg { transform: rotate(-40deg); }
			.rg-card .rg-model {
				gap: 2px; max-width: 100%; margin: 0 auto 3px; padding: 0 4px;
				border-radius: 7px; color: var(--rg-muted); font-size: 11.5px; line-height: 18px;
			}
			.rg-modelChev { opacity: .8; transition: transform .16s; }
			.rg-model:hover .rg-modelChev { transform: translateX(2px); }
			.rg-card :is(.rg-model, .rg-back, .rg-reset, .rg-row):hover:not(:disabled) {
				background-color: var(--rg-hover); color: var(--rg-ink);
			}

			/* DSH applies superellipse corners globally. The two capsules need circular
			   end caps: their radii differ by exactly the inset of the thumb. */
			.rg-track {
				position: relative; container-type: inline-size; height: 36px; outline: none;
				cursor: grab; user-select: none; touch-action: none; -webkit-tap-highlight-color: transparent;
				overflow: clip; overflow-clip-margin: 8px;
			}
			.rg-track-drag { cursor: grabbing; }
			.rg-track-disabled { cursor: default; }
			.rg-rail, .rg-fill, .rg-thumb, .rg-tick {
				border-radius: 999px; corner-shape: round;
			}
			.rg-rail {
				position: absolute; inset: 6px 0; overflow: hidden;
				background: color-mix(in srgb, var(--rg-muted) 17%, transparent);
				box-shadow: inset 0 1px 2px #10162814;
			}
			.rg-fill {
				position: absolute; inset: 0; overflow: hidden;
				transform: translate3d(calc((100% - ${SPAN}px) * (var(--rg-progress) - 1)), 0, 0);
				background: linear-gradient(100deg, #75caff, #479eff 64%, #397bf4);
			}
			.rg-fill::before, .rg-fill::after, .rg-sparks { position: absolute; inset: 0; pointer-events: none; }
			.rg-fill::before {
				content: ""; opacity: 0; transition: opacity .25s;
				background: linear-gradient(106deg, #4d9cf5, #6484f6 30%, #8d70eb 62%, #9555db);
			}
			.rg-fill-max::before { opacity: 1; }
			.rg-fill::after {
				content: ""; border-radius: inherit; corner-shape: round;
				background: linear-gradient(#ffffff28, transparent 55%, #2513650a);
				box-shadow: inset 0 1px #ffffff2b;
			}
			.rg-sparks { width: 100%; height: 100%; display: block; animation: rg-light .3s both; }
			@keyframes rg-light { from { opacity: 0; } }
			.rg-tick {
				position: absolute; top: calc(50% - 1.5px); width: 3px; height: 3px; margin-left: -1.5px;
				background: color-mix(in srgb, var(--rg-muted) 64%, transparent); transition: background-color .16s;
			}
			.rg-tick-on { background: #ffffffe8; }
			.rg-tick-current::before {
				content: ""; position: absolute; inset: -3px; border-radius: 50%; corner-shape: round;
				border: 1px solid #fff9; animation: rg-ping .25s ease-out forwards;
			}
			@keyframes rg-ping { from { opacity: .8; } to { opacity: 0; transform: scale(2.3); } }

			/* Move only the thumb-sized box. A translated full-width box creates
			   horizontal scrollable overflow at the upper end of the track. */
			.rg-carriage {
				position: absolute; inset: 8px auto 8px 2px; width: ${SPAN - 4}px; pointer-events: none;
				transform: translate3d(calc((100cqw - ${SPAN}px) * var(--rg-progress)), 0, 0);
			}
			.rg-carriage::before {
				content: ""; position: absolute; inset: -2px -18px;
				background: radial-gradient(ellipse closest-side, #fff9, transparent);
				transform: translateX(calc(-18px * var(--rg-velocity, 0))); opacity: var(--rg-speed, 0);
			}
			.rg-thumb {
				position: absolute; inset: 0;
				background: linear-gradient(165deg, #fff 40%, #f5f7ff);
				box-shadow: inset 0 1px 1px white, 0 1px 2px #11213c29, 0 2px 5px #101a3e1f;
				transform: scale(calc(1 + .15 * var(--rg-speed, 0)), calc(1 - .06 * var(--rg-speed, 0)));
				transition: scale .25s var(--rg-ease), box-shadow .2s;
			}
			.rg-track:hover:not(.rg-track-disabled) .rg-thumb { scale: 1.035; }
			.rg-track.rg-track-drag .rg-thumb {
				scale: 1.09; box-shadow: inset 0 1px 1px white, 0 2px 6px #11224a40;
			}
			.rg-track:focus-visible .rg-rail { outline: 2px solid var(--rg-accent); outline-offset: 3px; }

			.rg-hint, .rg-status { padding: 6px 3px; font-size: 12px; line-height: 18px; text-align: center; color: var(--rg-muted); }
			.rg-error {
				margin-top: 8px; padding: 7px 9px; border-radius: 9px;
				font-size: 12px; line-height: 17px; overflow-wrap: anywhere;
				color: var(--dsw-alias-state-error-primary, #be3838);
				background: color-mix(in srgb, currentColor 9%, transparent);
			}
			.rg-error .rg-retry { margin-top: 4px; font-weight: 600; text-decoration: underline; }
			.rg-paneHead { position: relative; display: grid; place-items: center; height: 26px; margin: -3px 0 6px; }
			.rg-paneHead .rg-back { position: absolute; left: -5px; }
			.rg-paneTitle { font-size: 14px; font-weight: 600; }
			.rg-list { min-height: 58px; max-height: min(248px, 55dvh); overflow-y: auto; overscroll-behavior: contain; margin: 0 -6px; padding: 0 2px 2px; scrollbar-width: thin; }
			.rg-groupTitle { position: sticky; top: 0; z-index: 1; padding: 6px 8px 4px; background: var(--rg-surface); font-size: 11px; line-height: 16px; color: var(--rg-muted); }
			.rg-group + .rg-group { margin-top: 4px; }
			.rg-card .rg-row { gap: 8px; width: 100%; min-height: 33px; padding: 5px 9px; border-radius: 9px; font-size: 13px; line-height: 19px; text-align: left; scroll-margin-top: 28px; }
			.rg-row[aria-checked="true"] { color: var(--rg-blue); background-color: color-mix(in srgb, var(--rg-blue) 10%, transparent); font-weight: 550; }
			.rg-card .rg-row:focus-visible { outline-offset: -2px; }
			.rg-rowName { flex: 1; }
			.rg-check { color: var(--rg-blue); }

			@media (prefers-reduced-motion: reduce) {
				.rg-card, .rg-card *, .rg-card *::before, .rg-root * { animation: none !important; transition: none !important; }
				.rg-tick-current::before { display: none; }
			}
			@media (forced-colors: active) {
				.rg-title-max .rg-titleValue, .rg-effort-max { color: CanvasText; }
				.rg-rail, .rg-thumb { outline: 1px solid ButtonText; }
				.rg-fill { background: Highlight; forced-color-adjust: none; }
				.rg-sparks, .rg-fill::before { display: none; }
			}
		`;

		/* ------------------------------------------------------------------ */
		/* Dictionaries                                                        */
		/* ------------------------------------------------------------------ */
		const zh = {
			"trigger.fallback": "选择模型",
			"trigger.loading": "正在加载模型…",
			"trigger.aria": "选择模型与推理强度，当前 {model} · {effort}",
			"trigger.ariaModel": "选择模型与推理强度，当前 {model}",
			"card.aria": "推理强度",
			"effort.title": "推理强度",
			"effort.default": "默认",
			"effort.reset": "恢复默认档位",
			"effort.none": "当前模型未提供推理等级",
			"effort.single": "当前模型仅支持 {name}",
			"models.title": "模型",
			"models.back": "返回",
			"models.loading": "正在刷新模型列表…",
			"models.empty": "暂无可用模型",
			"models.retry": "重试加载模型",
			"provider.account": "DeepSeek 账号",
			"error.generic": "切换失败，请重试",
			"error.action": "切换失败：{message}"
		};
		const en = {
			"trigger.fallback": "Select model",
			"trigger.loading": "Loading models…",
			"trigger.aria": "Select model and reasoning effort, currently {model} · {effort}",
			"trigger.ariaModel": "Select model and reasoning effort, currently {model}",
			"card.aria": "Reasoning effort",
			"effort.title": "Reasoning effort",
			"effort.default": "Default",
			"effort.reset": "Reset to the default level",
			"effort.none": "This model provides no reasoning levels",
			"effort.single": "This model only supports {name}",
			"models.title": "Model",
			"models.back": "Back",
			"models.loading": "Refreshing models…",
			"models.empty": "No models available",
			"models.retry": "Retry loading models",
			"provider.account": "DeepSeek Account",
			"error.generic": "Could not switch, try again",
			"error.action": "Could not switch: {message}"
		};

		function interpolate(template, vars) {
			if (vars === undefined) return template;
			return String(template).replace(/\{(\w+)\}/g, (match, key) => vars[key] === undefined ? match : String(vars[key]));
		}

		function useT(locale, provided) {
			const read = () => {
				try {
					const snapshot = locale && typeof locale.getLocale === "function" ? locale.getLocale() : null;
					return snapshot && typeof snapshot.id === "string" ? snapshot.id : "zh";
				} catch {
					return "zh";
				}
			};
			const [localeId, setLocaleId] = React.useState(read);
			React.useEffect(() => {
				if (!locale || typeof locale.subscribe !== "function") return;
				const update = () => setLocaleId(read());
				const dispose = locale.subscribe(update);
				return typeof dispose === "function" ? dispose : undefined;
			}, [locale]);
			const dict = String(localeId).toLowerCase().startsWith("en") ? en : zh;
			const fallback = React.useCallback((key, vars) => interpolate(dict[key] !== undefined ? dict[key] : key, vars), [dict]);
			return typeof provided === "function" ? provided : fallback;
		}

		/* ------------------------------------------------------------------ */
		/* Icons (inline, original paths)                                      */
		/* ------------------------------------------------------------------ */
		const svg = (children, size) => h("svg", {
			viewBox: "0 0 24 24",
			width: size || 16,
			height: size || 16,
			fill: "none",
			stroke: "currentColor",
			strokeWidth: 2,
			strokeLinecap: "round",
			strokeLinejoin: "round",
			"aria-hidden": "true",
			focusable: "false"
		}, children);
		const chevronDown = svg(h("path", { d: "M6 9l6 6 6-6" }), 14);
		const chevronRight = svg(h("path", { d: "M9 6l6 6-6 6" }), 13);
		const chevronLeft = svg(h("path", { d: "M15 6l-6 6 6 6" }), 15);
		const resetIcon = svg([
			h("path", { d: "M4.6 9.2A8 8 0 1 1 4 14.2", key: "a" }),
			h("path", { d: "M4.2 4.4v5h5", key: "b" })
		], 15);
		const checkIcon = svg(h("path", { d: "M20 6L9 17l-5-5" }), 15);

		/* ------------------------------------------------------------------ */
		/* Max: two drifting currents and a softer layer of distant particles. */
		/* ------------------------------------------------------------------ */
		function mountSwarm(track, canvas, motion) {
			const ctx = canvas.getContext("2d");
			if (!ctx) return;
			const { reduced } = motion;
			const entering = motion.x < .999;
			const tau = Math.PI * 2;
			let width = 0, height = 0, frame = 0, previous = 0, time = 0;

			// A repeatable field prevents the stars from reshuffling on quick re-entry.
			let seed = 537;
			const random = () => {
				seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
				return seed / 4294967296;
			};
			const count = 108;
			const motes = Array.from({ length: count }, (_, i) => {
				const lane = i % 4 === 0 ? 0 : i % 4 === 1 ? -1 : 1;
				const near = lane !== 0 && i % 11 === 2;
				return {
					lane, near,
					offset: (i + random()) / count,
					speed: (lane === 0 ? .024 : lane > 0 ? .082 : .053) * (.84 + .32 * random()),
					phase: random() * tau,
					spread: (random() + random() - 1) * (lane === 0 ? .5 : .125),
					radius: (near ? .68 : lane === 0 ? .26 : .34) + random() * .28
				};
			});

			const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
			halo.addColorStop(0, "#fff");
			halo.addColorStop(.38, "rgba(235,249,255,.48)");
			halo.addColorStop(1, "rgba(210,237,255,0)");
			const light = (x, y, rx, ry, alpha) => {
				ctx.save();
				ctx.translate(x, y);
				ctx.scale(rx, ry);
				ctx.globalAlpha = alpha;
				ctx.fillStyle = halo;
				ctx.fillRect(-1, -1, 2, 2);
				ctx.restore();
			};

			// A moving pointer briefly draws nearby particles together.
			let focus = .5, target = .5, lastMove = -2, pull = 0;
			const hover = (event) => {
				if (event.buttons || event.pointerType === "touch" || reduced.matches) return;
				const rect = track.getBoundingClientRect();
				target = (event.clientX - rect.left) / Math.max(1, rect.width - SPAN);
				if (!pull) focus = target;
				lastMove = time;
			};

			const draw = () => {
				ctx.clearRect(0, 0, width, height);
				// The fill translates with the thumb. Only draw in the exposed portion.
				const left = reduced.matches ? 0 : (width - SPAN) * (1 - motion.x);
				const span = width - SPAN - left;
				if (span <= 0) return;
				const t = reduced.matches ? 0 : time;
				const velocity = reduced.matches ? 0 : Math.min(1, Math.abs(motion.velocity) / 4);
				const sweep = entering && !reduced.matches && t < 1 ? 1.42 * t - .18 : -1;
				const current = (u) => Math.sin(u * 7.4 - t * 1.12) * .225 + Math.sin(u * 12.4 - t * .78) * .052;
				const influence = (u) => pull * Math.max(0, 1 - Math.abs(u - focus) * 4.5) ** 2;

				// A narrow wave of light gathers the two streams on the way to Max.
				for (let i = 0; i < 24; i++) {
					const u = (i + .5) / 24;
					const x = left + span * u;
					const d = current(u) * height * (1 - .52 * influence(u));
					const a = Math.sin(u * Math.PI);
					light(x, height / 2 + d, span * .1, height * .26, .115 * a);
					light(x, height / 2 + d, span * .062, height * .105, .091 * a);
					light(x, height / 2 - d, span * .075, height * .21, .08 * a);
				}
				if (pull > .01) light(left + span * focus, height * .5, span * .16, height * .55, .16 * pull);
				if (sweep > -.2) light(left + span * sweep, height * .5, span * .23, height * .74, .2);

				ctx.fillStyle = "#fff";
				for (const p of motes) {
					const u = (p.offset + p.speed * t) % 1;
					const attraction = influence(u);
					const pulse = Math.max(attraction, 1 - Math.abs(u - sweep) * 5);
					const shift = (focus - u) * .38 * attraction;
					const x = left + span * (u + shift + .018 * Math.sin(u * 12 - t * 1.5 + p.lane));
					const drift = p.lane * current(u) + p.spread + .044 * Math.sin(t * 1.6 + p.phase);
					const y = height * (.5 + drift * (1 - .34 * pulse - .18 * attraction));
					const edge = Math.min(1, u * 12, (1 - u) * 10);
					const shimmer = .5 + .5 * Math.cos(p.phase + t * (1.6 + 12 * p.speed));
					const alpha = edge * Math.min(1, (p.near ? .43 : .17) + .48 * shimmer + .24 * pulse);
					const radius = p.radius * (.8 + .3 * shimmer + .14 * pulse);
					if (p.near) light(x, y, radius * 5.4, radius * 3.9, alpha * .51);
					ctx.globalAlpha = alpha;
					ctx.beginPath();
					ctx.ellipse(x, y, radius * (1 + pulse * .36 + velocity * .5), radius, 0, 0, tau);
					ctx.fill();
				}
			};

			// Draw at display speed during interaction, then ease back to ~30 fps.
			const animate = (now) => {
				const elapsed = now - previous;
				const active = (entering && time < 1) || motion.frame || time - lastMove < .85;
				if (active || elapsed >= 32) {
					const dt = Math.min(64, Math.max(0, elapsed)) / 1000;
					time += dt;
					previous = now;
					focus += (target - focus) * (1 - Math.exp(-dt * 22));
					const moving = time - lastMove < .12;
					pull += ((moving ? 1 : 0) - pull) * (1 - Math.exp(-dt * (moving ? 12 : 4.6)));
					if (!moving && pull < .001) pull = 0;
					draw();
				}
				frame = requestAnimationFrame(animate);
			};
			const sync = () => {
				cancelAnimationFrame(frame);
				if (document.hidden || !canvas.clientWidth || !canvas.clientHeight) return;
				if (width !== canvas.clientWidth || height !== canvas.clientHeight) {
					width = canvas.clientWidth;
					height = canvas.clientHeight;
					// Supersample fine motes on 1x displays, capped at 440 × 48.
					canvas.width = width * 2;
					canvas.height = height * 2;
					ctx.setTransform(2, 0, 0, 2, 0, 0);
				}
				previous = performance.now();
				pull = 0;
				lastMove = -2;
				draw();
				if (!reduced.matches) frame = requestAnimationFrame(animate);
			};
			const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(sync);
			if (observer) observer.observe(canvas);
			else window.addEventListener("resize", sync);
			track.addEventListener("pointermove", hover, { passive: true });
			document.addEventListener("visibilitychange", sync);
			reduced.addEventListener("change", sync);
			sync();
			return () => {
				cancelAnimationFrame(frame);
				if (observer) observer.disconnect();
				else window.removeEventListener("resize", sync);
				track.removeEventListener("pointermove", hover);
				document.removeEventListener("visibilitychange", sync);
				reduced.removeEventListener("change", sync);
			};
		}

		const trackPos = (ratio) => "calc((100% - " + SPAN + "px) * " + ratio + " + " + HALF + "px)";

		/* ------------------------------------------------------------------ */
		/* Slider                                                              */
		/* ------------------------------------------------------------------ */
		// Pointer motion follows closely. Clicks, keyboard changes and the final
		// snap use a damped spring. All positions are fractions of thumb travel.
		function moveTrack(track, motion, target, follow = false) {
			if (motion.follow && !follow) motion.velocity = Math.max(-1.8, Math.min(1.8, motion.velocity));
			motion.target = target;
			motion.follow = follow;
			const paint = () => {
				const velocity = Math.max(-1, Math.min(1, motion.velocity / 4));
				track.style.setProperty("--rg-progress", motion.x);
				track.style.setProperty("--rg-velocity", velocity);
				track.style.setProperty("--rg-speed", Math.abs(velocity));
			};
			if (motion.reduced.matches) {
				cancelAnimationFrame(motion.frame);
				motion.frame = motion.velocity = 0;
				motion.x = target;
				paint();
				return;
			}
			if (motion.frame || motion.x === target) return;
			let previous = performance.now();
			const step = (now) => {
				// Substep the spring so a slow display or dropped frame stays stable.
				let remaining = Math.min(64, Math.max(1, now - previous)) / 1000;
				previous = now;
				while (remaining > 0) {
					const dt = Math.min(remaining, 1 / 120);
					const delta = motion.target - motion.x;
					if (motion.follow) motion.velocity = delta * 58;
					else motion.velocity += (520 * delta - 32 * motion.velocity) * dt;
					motion.x += motion.velocity * dt;
					remaining -= dt;
				}
				if (motion.x < 0 || motion.x > 1) {
					motion.x = Math.max(0, Math.min(1, motion.x));
					motion.velocity = 0;
				}
				if (Math.abs(motion.x - motion.target) < .0005 && Math.abs(motion.velocity) < .02) {
					motion.x = motion.target;
					motion.velocity = motion.frame = 0;
				} else motion.frame = requestAnimationFrame(step);
				paint();
			};
			motion.frame = requestAnimationFrame(step);
		}

		function EffortSlider(props) {
			const trackRef = React.useRef(null);
			const swarmRef = React.useRef(null);
			const drag = React.useRef(null);
			const [dragging, setDragging] = React.useState(false);
			const { efforts, disabled, onPreview, onCommit } = props;
			const last = efforts.length - 1;
			const shown = props.value;
			const ratio = shown / last;
			const atMax = shown === last;
			const motion = React.useRef(null);

			React.useLayoutEffect(() => {
				const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
				const track = trackRef.current;
				const state = { x: ratio, target: ratio, velocity: 0, frame: 0, reduced };
				motion.current = state;
				track.style.setProperty("--rg-progress", ratio);
				const finish = () => { if (reduced.matches) moveTrack(track, state, state.target); };
				reduced.addEventListener("change", finish);
				return () => {
					reduced.removeEventListener("change", finish);
					cancelAnimationFrame(state.frame);
				};
			}, []);

			React.useLayoutEffect(() => {
				if (atMax && swarmRef.current) return mountSwarm(trackRef.current, swarmRef.current, motion.current);
			}, [atMax]);

			const cancel = (event) => {
				const active = drag.current;
				if (!active || event?.pointerId !== undefined && event.pointerId !== active.id) return;
				drag.current = null;
				setDragging(false);
				onPreview(null);
				moveTrack(trackRef.current, motion.current, active.start);
			};
			React.useLayoutEffect(() => {
				if (disabled && drag.current) cancel();
				else if (!drag.current) moveTrack(trackRef.current, motion.current, ratio);
			}, [ratio, disabled]);
			React.useEffect(() => {
				if (!dragging) return;
				window.addEventListener("blur", cancel);
				return () => window.removeEventListener("blur", cancel);
			}, [dragging]);

			const positionOf = (event) => {
				const active = drag.current;
				return Math.max(0, Math.min(1, (event.clientX - active.origin) / active.travel));
			};
			const preview = (position, follow) => {
				moveTrack(trackRef.current, motion.current, position, follow);
				const index = Math.round(position * last);
				// Keep per-frame motion local. Only level changes need a React render.
				if (index !== drag.current.index) {
					drag.current.index = index;
					onPreview(index);
				}
			};
			const down = (event) => {
				if (disabled || drag.current || event.isPrimary === false || event.button !== 0) return;
				event.preventDefault();
				const el = event.currentTarget;
				const rect = el.getBoundingClientRect();
				const travel = Math.max(1, rect.width - SPAN);
				const origin = rect.left + HALF;
				const offset = event.clientX - origin - motion.current.x * travel;
				// Grabbing the edge of the thumb should not jump its center to the pointer.
				drag.current = {
					id: event.pointerId, origin: origin + (Math.abs(offset) <= HALF ? offset : 0),
					travel, start: ratio, index: shown
				};
				el.focus({ preventScroll: true });
				try { el.setPointerCapture(event.pointerId); }
				catch { drag.current = null; return; }
				setDragging(true);
				preview(positionOf(event), false);
			};
			const move = (event) => {
				if (!drag.current || event.pointerId !== drag.current.id) return;
				preview(positionOf(event), true);
			};
			const release = (event) => {
				if (!drag.current || event.pointerId !== drag.current.id) return;
				if (disabled) return cancel(event);
				const index = Math.round(positionOf(event) * last);
				drag.current = null;
				setDragging(false);
				moveTrack(trackRef.current, motion.current, index / last);
				onCommit(index);
			};
			const key = (event) => {
				if (disabled || drag.current) return;
				let next;
				if (event.key === "ArrowRight" || event.key === "ArrowUp") next = Math.min(last, shown + 1);
				else if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = Math.max(0, shown - 1);
				else if (event.key === "Home") next = 0;
				else if (event.key === "End") next = last;
				else return;
				event.preventDefault();
				event.stopPropagation();
				if (next !== shown) onCommit(next);
			};

			return h("div", {
				ref: trackRef,
				className: "rg-track" + (dragging ? " rg-track-drag" : "") + (disabled ? " rg-track-disabled" : ""),
				role: "slider",
				tabIndex: disabled ? -1 : 0,
				"aria-label": props.label,
				"aria-valuemin": 0,
				"aria-valuemax": last,
				"aria-valuenow": shown,
				"aria-valuetext": efforts[shown].name,
				"aria-disabled": disabled || undefined,
				onPointerDown: down,
				onPointerMove: move,
				onPointerUp: release,
				onPointerCancel: cancel,
				onLostPointerCapture: cancel,
				onKeyDown: key
			},
				h("div", { className: "rg-rail" },
					h("div", { className: "rg-fill" + (atMax ? " rg-fill-max" : "") },
						atMax ? h("canvas", { ref: swarmRef, className: "rg-sparks", "aria-hidden": true }) : null)),
				atMax ? null : efforts.map((effort, index) => h("span", {
					key: effort.id,
					className: "rg-tick" + (index <= shown ? " rg-tick-on" : "") + (index === shown ? " rg-tick-current" : ""),
					title: effort.name, style: { left: trackPos(index / last) }
				})),
				h("div", { className: "rg-carriage" }, h("div", { className: "rg-thumb" }))
			);
		}

		/* ------------------------------------------------------------------ */
		/* Error boundary: never blank the composer permanently                */
		/* ------------------------------------------------------------------ */
		class Boundary extends React.Component {
			constructor(props) {
				super(props);
				this.state = { failed: false };
			}
			static getDerivedStateFromError() {
				return { failed: true };
			}
			componentDidCatch(error) {
				if (typeof console !== "undefined" && typeof console.error === "function") console.error("reasoning-glow: model control failed to render", error);
			}
			render() {
				return this.state.failed ? null : this.props.children;
			}
		}

		/* ------------------------------------------------------------------ */
		/* Seat                                                                */
		/* ------------------------------------------------------------------ */
		const EMPTY_STATE = Object.freeze({
			status: "loading",
			groups: [],
			current: null,
			retainedEffort: undefined,
			pending: null,
			error: null,
			failures: []
		});

		function Seat(props) {
			const t = useT(props.locale, props.t);
			const sessionId = props.sessionId;
			const available = props.available !== false;
			const locked = props.locked === true;
			const store = props.directory && typeof props.directory.subscribe === "function" ? props.directory : null;
			const load = typeof props.load === "function" ? props.load : null;
			const select = typeof props.select === "function" ? props.select : null;

			const subscribe = React.useCallback((callback) => store === null ? () => {} : store.subscribe(callback), [store]);
			const getSnapshot = React.useCallback(() => store === null ? EMPTY_STATE : store.getSnapshot() || EMPTY_STATE, [store]);
			const state = React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

			const initialized = React.useRef(null);
			React.useEffect(() => {
				if (!available || load === null) return;
				if (initialized.current === sessionId) return;
				initialized.current = sessionId;
				load();
			}, [available, load, sessionId]);

			const groups = Array.isArray(state.groups) ? state.groups : [];
			const current = state.current || null;
			const group = current && groups.find((entry) => entry.id === current.provider);
			const model = group && group.models.find((entry) => entry.id === current.model);
			const currentChoice = model ? { group, model } : null;
			const reasoning = model?.reasoning ?? undefined;
			const efforts = reasoning && Array.isArray(reasoning.efforts) ? reasoning.efforts : [];
			const defaultEffort = reasoning ? reasoning.defaultEffort : undefined;
			const effectiveEffort = current !== null && current.reasoningEffort !== undefined ? current.reasoningEffort : defaultEffort;
			const foundIndex = efforts.findIndex((level) => level.id === effectiveEffort);
			const baseIndex = foundIndex >= 0 ? foundIndex : (efforts.length > 0 ? Math.floor(efforts.length / 2) : 0);
			const busy = locked || state.pending !== null && state.pending !== undefined || state.status === "selecting";

			const [preview, setPreview] = React.useState(null);
			const [open, setOpen] = React.useState(false);
			const [pane, setPane] = React.useState("root");
			const [error, setError] = React.useState(null);
			const [position, setPosition] = React.useState(null);
			const rootRef = React.useRef(null);
			const triggerRef = React.useRef(null);
			const menuRef = React.useRef(null);
			const focusNext = React.useRef(null);

			React.useEffect(() => {
				setPreview(null);
			}, [sessionId, current?.provider, current?.model, foundIndex, efforts.length]);

			React.useEffect(() => {
				if (error === null) return;
				const timer = setTimeout(() => setError(null), 6000);
				return () => clearTimeout(timer);
			}, [error]);

			React.useEffect(() => {
				if (!open) return;
				const closeOutside = (event) => {
					const target = event.target;
					if (!(target instanceof Node)) return;
					if (rootRef.current && rootRef.current.contains(target)) return;
					if (menuRef.current && menuRef.current.contains(target)) return;
					setOpen(false);
					setPane("root");
				};
				const onKey = (event) => {
					if (event.key !== "Escape") return;
					event.preventDefault();
					event.stopPropagation();
					if (pane === "models") {
						focusNext.current = ".rg-model";
						setPane("root");
						return;
					}
					setPreview(null);
					setOpen(false);
					setPane("root");
					if (triggerRef.current) triggerRef.current.focus();
				};
				document.addEventListener("pointerdown", closeOutside, true);
				document.addEventListener("focusin", closeOutside, true);
				document.addEventListener("keydown", onKey, true);
				return () => {
					document.removeEventListener("pointerdown", closeOutside, true);
					document.removeEventListener("focusin", closeOutside, true);
					document.removeEventListener("keydown", onKey, true);
				};
			}, [open, pane]);

			React.useLayoutEffect(() => {
				if (!open) {
					setPosition(null);
					return;
				}
				const place = () => {
					const trigger = triggerRef.current;
					if (trigger === null) return;
					const rect = trigger.getBoundingClientRect();
					const card = menuRef.current;
					if (!card) return;
					const margin = 12, gap = 10;
					const left = Math.max(margin, Math.min(rect.left, window.innerWidth - card.offsetWidth - margin));
					const above = rect.top - gap - margin;
					const below = window.innerHeight - rect.bottom - gap - margin;
					const up = above >= card.offsetHeight || above >= below;
					const room = Math.min(window.innerHeight - margin * 2, Math.max(100, up ? above : below));
					const height = Math.min(card.offsetHeight, room);
					const top = up ? rect.top - gap - height : rect.bottom + gap;
					const next = {
						left: Math.round(left), maxHeight: Math.floor(room),
						top: Math.round(Math.max(margin, Math.min(top, window.innerHeight - height - margin)))
					};
					setPosition((prev) => prev?.left === next.left && prev.top === next.top && prev.maxHeight === next.maxHeight ? prev : next);
				};
				place();
				window.addEventListener("resize", place);
				window.addEventListener("scroll", place, true);
				let observer = null;
				if (typeof ResizeObserver !== "undefined" && menuRef.current !== null) {
					observer = new ResizeObserver(place);
					observer.observe(menuRef.current);
					if (triggerRef.current) observer.observe(triggerRef.current);
				}
				return () => {
					window.removeEventListener("resize", place);
					window.removeEventListener("scroll", place, true);
					if (observer !== null) observer.disconnect();
				};
			}, [open, pane]);

			React.useLayoutEffect(() => {
				const menu = menuRef.current;
				if (!menu || !position || !focusNext.current) return;
				const next = menu.querySelector(focusNext.current) || menu.querySelector("button:not(:disabled)");
				focusNext.current = null;
				if (next) {
					next.focus({ preventScroll: true });
					if (pane === "models") next.scrollIntoView({ block: "nearest" });
				}
			}, [open, pane, position]);

			if (!available) return null;

			const value = preview === null ? baseIndex : preview;
			const shown = Math.max(0, Math.min(efforts.length - 1, Math.round(value)));
			const atMax = efforts.length > 1 && shown === efforts.length - 1;
			const committedMax = efforts.length > 1 && foundIndex === efforts.length - 1;

			const reportError = (cause) => {
				let message = "";
				if (typeof cause === "string") message = cause;
				else if (cause && typeof cause === "object") {
					if (cause.error && typeof cause.error.message === "string") message = cause.error.message;
					else if (typeof cause.message === "string") message = cause.message;
				}
				setPreview(null);
				setError(message ? t("error.action", { message }) : t("error.generic"));
			};

			const submit = (selection) => {
				if (select === null) return;
				setError(null);
				let result;
				try {
					result = select(selection);
				} catch (cause) {
					reportError(cause);
					return;
				}
				Promise.resolve(result).then((value) => {
					if (value === false || value?.ok === false) reportError(value?.error);
				}).catch(reportError);
			};

			const effortName = (effortId) => {
				const level = efforts.find((item) => item.id === effortId);
				return level ? level.name : undefined;
			};
			const effortLabel = reasoning === undefined
				? undefined
				: effectiveEffort === undefined
					? t("effort.default")
					: effortName(effectiveEffort) || t("effort.default");
			const effortLabels = efforts.map((level) => level.name);
			if (reasoning && defaultEffort === undefined) effortLabels.push(t("effort.default"));
			const modelName = currentChoice ? currentChoice.model.name : (state.status === "loading" ? t("trigger.loading") : t("trigger.fallback"));

			const labelFor = (provider, model, placement, selected) => {
				const renderSlot = props.renderSlot;
				if (typeof renderSlot !== "function") return model.name;
				try {
					const rendered = renderSlot("conversation.input.model.label", { provider, model, placement, selected }, { fallback: model.name });
					return rendered === undefined || rendered === null ? model.name : rendered;
				} catch {
					return model.name;
				}
			};

			const chooseEffort = (index) => {
				if (current === null || busy) return;
				const level = efforts[Math.round(index)];
				if (!level) return;
				if (level.id === effectiveEffort) {
					setPreview(null);
					return;
				}
				setPreview(Math.round(index));
				const selection = { provider: current.provider, model: current.model, reasoningEffort: level.id };
				submit(selection);
			};

			const canReset = current !== null && reasoning !== undefined && current.reasoningEffort !== undefined && current.reasoningEffort !== defaultEffort;
			const resetEffort = () => {
				if (!canReset || busy) return;
				setPreview(null);
				const selection = { provider: current.provider, model: current.model };
				if (defaultEffort !== undefined) selection.reasoningEffort = defaultEffort;
				submit(selection);
			};

			const chooseModel = (group, model) => {
				if (busy) return;
				focusNext.current = ".rg-model";
				if (current !== null && current.provider === group.id && current.model === model.id) {
					setPane("root");
					return;
				}
				const targetReasoning = model.reasoning;
				const targetEfforts = targetReasoning && Array.isArray(targetReasoning.efforts) ? targetReasoning.efforts : [];
				let effort;
				if (current !== null && current.reasoningEffort !== undefined && targetEfforts.some((level) => level.id === current.reasoningEffort)) effort = current.reasoningEffort;
				else if (targetReasoning && targetReasoning.defaultEffort !== undefined) effort = targetReasoning.defaultEffort;
				else if (targetEfforts.length > 0) effort = targetEfforts[Math.floor(targetEfforts.length / 2)].id;
				const selection = { provider: group.id, model: model.id };
				if (effort !== undefined) selection.reasoningEffort = effort;
				setPreview(null);
				setPane("root");
				submit(selection);
			};

			const triggerAria = effortLabel === undefined
				? t("trigger.ariaModel", { model: modelName })
				: t("trigger.aria", { model: modelName, effort: effortLabel });

			const providerOf = (group) => ({ id: group.id, name: group.id === "deepseek-account" ? t("provider.account") : group.name });

			const adjustable = efforts.length > 1;
			const slider = adjustable
				? h(EffortSlider, {
					key: JSON.stringify([current.provider, current.model, efforts.length]),
					efforts,
					value: shown,
					disabled: busy,
					label: t("effort.title"),
					onPreview: setPreview,
					onCommit: chooseEffort
				})
				: h("div", { className: "rg-hint" }, efforts.length === 1
					? t("effort.single", { name: efforts[0].name })
					: currentChoice ? t("effort.none") : state.status === "loading" ? t("models.loading") : null);

			const loadError = state.error || (Array.isArray(state.failures) && state.failures.length > 0
				? state.failures.map((failure) => failure.error?.message || failure.message || String(failure.provider || failure.id || "")).join("; ")
				: null);
			const errorMessage = error || loadError;
			const errorEl = errorMessage === null ? null : h("div", { className: "rg-error", role: "alert" },
				errorMessage,
				loadError ? h("button", {
					type: "button", className: "rg-retry",
					onClick: () => { setError(null); if (load !== null) load(); }
				}, t("models.retry")) : null);
			/** The title follows the dragged position, not only the committed level. */
			const titleLabel = reasoning === undefined
				? t("effort.title")
				: efforts.length > 0 && efforts[shown] !== undefined ? efforts[shown].name : effortLabel;

			const rootPane = h(React.Fragment, null,
				h("div", { className: "rg-head" },
					adjustable && canReset ? h("button", {
						type: "button",
						className: "rg-reset",
						title: t("effort.reset"),
						"aria-label": t("effort.reset"),
						disabled: busy,
						onClick: resetEffort
					}, resetIcon) : null,
					h("div", {
						className: "rg-title" + (reasoning === undefined ? " rg-title-muted" : atMax ? " rg-title-max" : ""),
						"aria-live": "polite", title: titleLabel
					}, h("span", { key: titleLabel, className: "rg-titleValue" }, titleLabel)),
					h("button", {
						type: "button",
						className: "rg-model",
						title: modelName,
						onClick: () => {
							focusNext.current = '.rg-row[aria-checked="true"]:not(:disabled)';
							setPane("models");
						}
					},
						h("span", { className: "rg-modelName" }, currentChoice ? labelFor(providerOf(currentChoice.group), currentChoice.model, "menu", true) : modelName),
						h("span", { className: "rg-modelChev" }, chevronRight))
				),
				slider,
				errorEl
			);

			const modelRows = open && pane === "models" && groups.map((group) => h("div", { className: "rg-group", key: group.id },
				h("div", { className: "rg-groupTitle" }, providerOf(group).name),
				group.models.map((model) => {
					const selected = current !== null && current.provider === group.id && current.model === model.id;
					return h("button", {
						key: model.id,
						type: "button",
						role: "menuitemradio",
						"aria-checked": selected,
						className: "rg-row",
						title: model.name,
						disabled: busy,
						onClick: () => chooseModel(group, model)
					},
						h("span", { className: "rg-rowName" }, labelFor(providerOf(group), model, "option", selected)),
						selected ? h("span", { className: "rg-check" }, checkIcon) : null);
				})
			));

			const listStatus = state.status === "loading" && groups.length === 0
				? h("div", { className: "rg-status" }, t("models.loading"))
				: groups.length === 0
					? h("div", { className: "rg-status" }, t("models.empty"))
					: null;

			const navigateModels = (event) => {
				if (!["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
				const rows = Array.from(event.currentTarget.querySelectorAll(".rg-row:not(:disabled)"));
				if (!rows.length) return;
				event.preventDefault();
				event.stopPropagation();
				const step = event.key === "ArrowUp" ? -1 : 1;
				const next = (rows.indexOf(document.activeElement) + step + rows.length) % rows.length;
				rows[event.key === "Home" ? 0 : event.key === "End" ? rows.length - 1 : next].focus();
			};

			const modelsPane = h(React.Fragment, null,
				h("div", { className: "rg-paneHead" },
					h("button", {
						type: "button",
						className: "rg-back",
						title: t("models.back"),
						"aria-label": t("models.back"),
						onClick: () => { focusNext.current = ".rg-model"; setPane("root"); }
					}, chevronLeft),
					h("span", { className: "rg-paneTitle" }, t("models.title"))
				),
				h("div", { className: "rg-list", role: "menu", "aria-label": t("models.title"), onKeyDown: navigateModels }, modelRows, listStatus),
				errorEl
			);

			const card = open ? h("div", {
				ref: menuRef,
				className: "rg-card",
				role: "dialog",
				"data-max": pane === "root" && atMax,
				"data-models": pane === "models",
				"aria-label": pane === "root" ? t("card.aria") : t("models.title"),
				style: position === null
					? { left: 0, top: 0, visibility: "hidden" }
					: position
			}, pane === "models" ? modelsPane : rootPane) : null;

			const portaled = card !== null && typeof document !== "undefined" && ReactDOM !== null && typeof ReactDOM.createPortal === "function"
				? ReactDOM.createPortal(card, document.body)
				: card;

			return h("div", { ref: rootRef, className: "rg-root" },
				h("button", {
					ref: triggerRef,
					type: "button",
					className: "rg-trigger",
					"aria-haspopup": "dialog",
					"aria-expanded": open,
					"aria-label": triggerAria,
					title: effortLabel === undefined ? modelName : modelName + " · " + effortLabel,
					disabled: locked,
					onClick: (event) => {
						if (open) {
							setOpen(false);
							setPane("root");
							return;
						}
						setPane("root");
						setPreview(null);
						setError(null);
						focusNext.current = event.detail === 0 ? (adjustable ? ".rg-track" : ".rg-model") : null;
						setOpen(true);
						if (load !== null && !busy) load();
					}
				},
					h("span", { className: "rg-name" }, currentChoice ? labelFor(providerOf(currentChoice.group), currentChoice.model, "trigger", true) : modelName),
					effortLabel === undefined ? null : h("span", {
						className: "rg-effort" + (committedMax ? " rg-effort-max" : ""),
						"data-labels": effortLabels.join("\n")
					}, effortLabel),
					h("span", { className: "rg-chev" + (open ? " rg-chev-open" : "") }, chevronDown)
				),
				portaled
			);
		}

		/* ------------------------------------------------------------------ */
		/* Registration                                                        */
		/* ------------------------------------------------------------------ */
		function insertStyles(ctx) {
			if (typeof document === "undefined") return;
			const run = () => {
				const existing = document.querySelector('style[data-plugin-css="' + NS + '"]');
				if (existing !== null) {
					existing.textContent = CSS;
					return undefined;
				}
				const tag = document.createElement("style");
				tag.dataset.plugin = "dsh-reasoning-glow";
				tag.dataset.pluginCss = NS;
				tag.textContent = CSS;
				document.head.appendChild(tag);
				return () => {
					if (tag.parentNode !== null) tag.parentNode.removeChild(tag);
				};
			};
			if (typeof ctx.effect === "function") ctx.effect(run, "reasoning-glow: stylesheet");
			else run();
		}

		/**
		 * Services required by this Client plugin. `remote` and `remote.session`
		 * back the slot's standard props (session and access hooks); omitting them
		 * crashes the `conversation.input.model` occupant during render.
		 */
		const INJECT = ["slots", "modelDirectories", "sessions", "locale", "remote", "remote.session"];

		function apply(ctx) {
			ctx.inject(INJECT, mount);
		}

		function mount(ctx) {
			const slots = ctx.slots;
			const models = ctx.modelDirectories;
			const sessions = ctx.sessions;
			const locale = ctx.locale;

			insertStyles(ctx);
			ctx.effect(() => locale.register(NS, { zh, en }), "reasoning-glow: dictionaries");

			slots.inject("conversation.input.model", () => slots.register({
				name: "conversation.input.model",
				priority: -1,
				locale: NS,
				inject: (sessionId) => {
					const directory = models.directoryFor(sessionId);
					const available = sessions.subagentAddress(sessionId) === undefined;
					return {
						sessionId,
						available,
						directory: directory.store,
						load: () => {
							if (available) directory.load().catch(() => {});
						},
						select: (selection) => available ? directory.select(selection) : Promise.resolve(undefined)
					};
				}
			}, (props) => h(Boundary, { key: props.sessionId }, h(Seat, Object.assign({}, props, { locale })))));
		}

		return { inject: INJECT, apply };
	}
});

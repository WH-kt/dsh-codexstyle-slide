// Integration checks against the same plugin and React tree as the local preview.
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
try {
	const page = await browser.newPage({ viewport: { width: 520, height: 446 }, hasTouch: true, reducedMotion: "no-preference" });
	page.setDefaultTimeout(4000);
	const errors = [];
	page.on("pageerror", (error) => errors.push(error.message));
	page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
	await page.goto(new URL("./preview.html", import.meta.url).href);
	// DSH puts the trigger on the trailing edge of the composer. A left-aligned
	// fixture can hide shifts caused by the committed effort changing width.
	await page.addStyleTag({ content: "#host { justify-content: flex-end }" });
	await page.evaluate(() => window.dispatchEvent(new Event("resize")));
	const track = page.getByRole("slider");
	const title = page.locator(".rg-title");
	const trigger = page.locator(".rg-trigger");
	const card = page.getByRole("dialog");
	const checkLevels = async (levels) => {
		assert.equal(await track.getAttribute("aria-valuemin"), "0");
		const max = await track.getAttribute("aria-valuemax");
		const current = await track.getAttribute("aria-valuenow");
		assert.equal(max, String(levels - 1));
		assert.equal(await track.locator(".rg-tick").count(), current === max ? 0 : levels,
			"Hide fixed dots only when previewing or using Max");
	};
	const sparks = page.locator("canvas.rg-sparks");
	const model = page.locator(".rg-model");
	const rows = page.getByRole("menuitemradio");
	await track.waitFor();
	await page.evaluate(() => {
		window.pixels = (el) => el.width && el.height
			? el.getContext("2d").getImageData(0, 0, el.width, el.height).data : [];
		window.commits = [];
		const select = directory.select;
		directory.select = (value) => { commits.push(value); return select(value); };
	});
	const count = () => page.evaluate(() => commits.length);
	const level = () => page.evaluate(() => snapshot.current.reasoningEffort);
	// Keep a handle to the original bitmap so a leaked loop is observable after unmount.
	const paintedSwarm = async () => {
		const canvas = await sparks.elementHandle();
		await page.waitForFunction((el) => pixels(el).some((value, i) => i % 4 === 3 && value > 0), canvas);
		return canvas;
	};
	const pixelsChange = (canvas) => canvas.evaluate(async (el) => {
		const first = pixels(el);
		const until = performance.now() + 250;
		do {
			await new Promise(requestAnimationFrame);
			const next = pixels(el);
			if (first.length !== next.length || next.some((value, i) => value !== first[i])) return true;
		} while (performance.now() < until);
		return false;
	});
	const checkStopped = async (canvas) => {
		assert.equal(await sparks.count(), 0);
		assert.equal(await canvas.evaluate((el) => el.isConnected), false);
		assert.equal(await pixelsChange(canvas), false, "Detached swarm must stop painting");
		await canvas.dispose();
	};
	const settled = (ratio) => page.waitForFunction((value) => {
		const el = document.querySelector(".rg-track");
		return el && +el.style.getPropertyValue("--rg-progress") === value && !+el.style.getPropertyValue("--rg-speed");
	}, ratio);
	const box = async () => {
		const rail = await track.locator(".rg-rail").boundingBox();
		const thumb = await track.locator(".rg-carriage").boundingBox();
		// The horizontal end gap matches the vertical inset of the thumb.
		const inset = thumb.width / 2 + (thumb.y - rail.y);
		return { left: rail.x + inset, travel: rail.width - inset * 2, y: rail.y + rail.height / 2 };
	};
	const checkFit = async () => {
		const popup = await card.boundingBox();
		const button = await trigger.boundingBox();
		const { width, height } = page.viewportSize();
		assert(popup.x >= 11 && popup.y >= 11 && popup.x + popup.width <= width - 11 && popup.y + popup.height <= height - 11);
		assert(popup.y + popup.height <= button.y || popup.y >= button.y + button.height, "The trigger must stay accessible");
		assert.equal(await card.evaluate((el) => el.scrollWidth <= el.clientWidth), true);
	};
	await page.evaluate(() => Promise.all(document.querySelector(".rg-card").getAnimations().map((a) => a.finished)));
	await checkFit();
	await checkLevels(3);
	assert.equal(await sparks.count(), 1);
	assert.equal(await page.locator(".rg-fill-max canvas.rg-sparks").getAttribute("aria-hidden"), "true");
	const initialSwarm = await paintedSwarm();
	assert(await pixelsChange(initialSwarm), "Max particles must animate");
	const checkEdges = async (side) => {
		const geometry = await page.evaluate((edge) => {
			const card = document.querySelector(".rg-card");
			const rail = document.querySelector(".rg-rail").getBoundingClientRect();
			const thumb = document.querySelector(".rg-carriage").getBoundingClientRect();
			card.scrollLeft = 200;
			return [card.scrollWidth - card.clientWidth, card.scrollLeft,
				Math.abs(rail[edge] - thumb[edge]), thumb.top - rail.top, rail.bottom - thumb.bottom];
		}, side);
		assert.deepEqual(geometry, [0, 0, 2, 2, 2]);
	};
	const layout = () => page.evaluate(() =>
		[".rg-trigger", ".rg-name", ".rg-effort", ".rg-chev", ".rg-card", ".rg-rail"].map((selector) => {
			const { x, y, width, height } = document.querySelector(selector).getBoundingClientRect();
			return [selector, x, y, width, height];
		}));
	const initialLayout = await layout();
	await checkEdges("right");
	const { left, travel, y } = await box();
	const move = (ratio, steps = 1) => page.mouse.move(left + ratio * travel, y, { steps });
	await move(1);
	await page.mouse.down();
	await page.evaluate(() => {
		window.samples = [];
		const el = document.querySelector(".rg-track");
		window.observer = new MutationObserver(() => samples.push([
			+el.style.getPropertyValue("--rg-progress"), +el.style.getPropertyValue("--rg-speed")
		]));
		observer.observe(el, { attributes: true, attributeFilter: ["style"] });
	});
	await move(.36, 9);
	await page.waitForFunction(() => samples.some(([p]) => p < .4));
	assert.equal(await title.textContent(), "高");
	assert.equal(await track.getAttribute("aria-valuenow"), "1");
	await checkLevels(3);
	assert.deepEqual(await layout(), initialLayout, "No drift during preview");
	assert.equal(await level(), "max");
	assert.equal(await count(), 0);
	assert.equal(await trigger.locator(".rg-effort-max").count(), 1);
	assert.equal(await sparks.count(), 0);
	const releaseStart = await page.evaluate(() => samples.length);
	await page.mouse.up();
	await settled(.5);
	assert.equal(await level(), "high");
	assert.equal(await count(), 1);
	assert.deepEqual(await layout(), initialLayout, "No drift after release");
	await checkLevels(3);
	await checkStopped(initialSwarm);
	const samples = await page.evaluate(() => { observer.disconnect(); return window.samples; });
	assert(samples.some(([p, speed]) => p < 1 && p > .4 && speed > 0));
	assert(samples.slice(releaseStart).some(([p]) => p > .5001), "The thumb settles through the target");
	console.log("PASS  continuous motion, live preview, snap and one release commit");

	for (const reason of ["pointercancel", "lostpointercapture", "blur"]) {
		await move(.5);
		await page.mouse.down();
		await move(0, 4);
		assert.equal(await title.textContent(), "低");
		await page.evaluate((type) => {
			if (type === "blur") window.dispatchEvent(new Event("blur"));
			else {
				const el = document.querySelector(".rg-track");
				el.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1 }));
			}
		}, reason);
		await page.mouse.up();
		await settled(.5);
		assert.equal(await title.textContent(), "高");
		assert.equal(await count(), 1);
	}
	console.log("PASS  pointer cancellation, lost capture and focus loss do not commit");

	await move(.5);
	await page.mouse.down();
	await move(1, 4);
	assert.equal(await track.getAttribute("aria-valuenow"), "2");
	await checkLevels(3);
	await move(.5, 4);
	assert.equal(await track.getAttribute("aria-valuenow"), "1");
	await checkLevels(3);
	await page.mouse.up();
	await settled(.5);
	assert.equal(await count(), 1);
	console.log("PASS  ticks disappear at Max and return on the same drag");

	await page.mouse.click(left, y);
	await settled(0);
	assert.equal(await level(), "low");
	assert.equal(await sparks.count(), 0);
	await checkEdges("left");
	assert.deepEqual(await layout(), initialLayout, "No drift at low effort");
	await page.touchscreen.tap(left + travel, y);
	await settled(1);
	assert.equal(await level(), "max");
	await page.locator(".rg-reset").click();
	await settled(.5);
	assert.equal(await level(), "high");
	await track.focus();
	for (const [key, value] of [["Home", 0], ["ArrowRight", .5], ["ArrowUp", 1], ["ArrowDown", .5], ["ArrowLeft", 0], ["End", 1]]) {
		await page.keyboard.press(key);
		await settled(value);
		assert.equal(await track.getAttribute("aria-valuenow"), String(value * 2));
		await checkLevels(3);
	}
	const before = await count();
	await page.keyboard.press("End");
	assert.equal(await count(), before);
	const beforeClose = await paintedSwarm();
	await page.keyboard.press("Escape");
	assert.equal(await card.count(), 0);
	await checkStopped(beforeClose);
	assert(await trigger.evaluate((el) => el === document.activeElement));
	await page.keyboard.press("Enter");
	await track.waitFor();
	assert(await track.evaluate((el) => el === document.activeElement));
	console.log("PASS  click, touch, reset, keyboard, Escape and focus restoration");

	await model.click();
	await checkFit();
	assert.equal(await rows.count(), 5);
	await page.keyboard.press("ArrowDown");
	await page.keyboard.press("Enter");
	assert.equal(await model.textContent(), "DeepSeek-V4.1-Pro");
	assert.equal(await level(), "max");
	await model.click();
	await page.keyboard.press("Escape");
	assert.equal(await model.count(), 1);
	await model.click();
	await rows.nth(2).click();
	await checkLevels(4);
	await page.locator("#locale").click();
	await track.press("Home");
	await track.press("ArrowRight");
	await settled(1 / 3);
	assert.equal(await track.getAttribute("aria-valuetext"), "Medium");
	await checkLevels(4);
	await page.locator("#theme").click();
	assert.equal(await page.locator("body[data-ds-dark-theme]").count(), 0);
	await model.click();
	await rows.nth(3).click();
	assert.equal(await track.count(), 0);
	assert.match(await page.locator(".rg-hint").textContent(), /High/);
	await model.click();
	await rows.nth(4).click();
	assert.equal(await track.count(), 0);
	assert.equal(await trigger.locator(".rg-effort").count(), 0);
	await model.click();
	await rows.first().click();
	assert.equal(await level(), "high");
	console.log("PASS  model menu, selection retention, themes, locales, four, one and zero levels");

	const englishLayout = await layout();
	for (const [key, value] of [["Home", 0], ["End", 1], ["ArrowLeft", .5]]) {
		await track.press(key);
		await settled(value);
		assert.deepEqual(await layout(), englishLayout, "No drift between Low, High and Max");
	}
	console.log("PASS  stable trigger and popup in a right-aligned composer (zh/en)");

	await page.emulateMedia({ reducedMotion: "reduce" });
	const english = await box();
	await page.mouse.click(english.left + english.travel, english.y);
	assert.equal(await track.evaluate((el) => el.style.getPropertyValue("--rg-progress")), "1");
	assert.equal(await card.evaluate((el) => el.getAnimations({ subtree: true }).length), 0);
	const stillSwarm = await paintedSwarm();
	assert.equal(await pixelsChange(stillSwarm), false, "Reduced motion must keep the painted swarm still");
	await stillSwarm.dispose();
	console.log("PASS  Max swarm animates, stops on exit or close and respects reduced motion");
	await page.setViewportSize({ width: 268, height: 330 });
	await page.evaluate(() => {
		const groups = groupsFor("en");
		groups[0].models[0].name = "A very long model title ".repeat(8);
		groups[0].models[0].reasoning.efforts = Array.from({ length: 8 }, (_, i) => ({ id: String(i), name: "Long reasoning effort " + i }));
		update({ groups, current: { ...snapshot.current, reasoningEffort: "7" } });
	});
	await page.locator('[role="slider"][aria-valuemax="7"]').waitFor();
	await checkFit();
	await checkLevels(8);
	await model.click();
	await checkFit();
	await page.keyboard.press("Escape");
	await page.mouse.click(6, 6);
	assert.equal(await card.count(), 0);
	assert.deepEqual(errors, []);
	console.log("PASS  reduced motion, compact views, long names, dense levels and outside click");
} finally {
	await browser.close();
}

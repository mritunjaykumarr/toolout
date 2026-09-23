import assert from "node:assert/strict";
import test from "node:test";
import { fontPopoverPosition } from "../src/lib/fontPopoverPosition.ts";

test("font menu stays visible at all four desktop viewport edges", () => {
  for (const width of [640, 1024, 1440]) {
    for (const height of [320, 768, 1000]) {
      for (const left of [-40, 16, width - 15, width + 200]) {
        for (const top of [-50, 80, height - 40, height + 50]) {
          const menu = fontPopoverPosition({ left, top, bottom: top + 32 }, { width, height });
          assert.ok(menu.left >= 12);
          assert.ok(menu.left + menu.width <= width - 12);
          assert.ok(menu.top >= 12);
          assert.ok(menu.top + menu.maxHeight <= height - 12);
        }
      }
    }
  }
});

test("menu flips above a low text-selection toolbar", () => {
  const menu = fontPopoverPosition({ left: 600, top: 700, bottom: 730 }, { width: 1280, height: 800 });
  assert.ok(menu.top + menu.maxHeight < 700);
});

test("mobile menu fits the visible area while a keyboard is open", () => {
  const menu = fontPopoverPosition({ left: 210, top: 650, bottom: 680 }, { width: 375, height: 280, offsetTop: 120, offsetLeft: 0 });
  assert.equal(menu.left, 8);
  assert.equal(menu.top, 128);
  assert.equal(menu.width, 359);
  assert.ok(menu.top + menu.maxHeight <= 392);
});

test("offset viewport remains contained when zoomed or panned", () => {
  const menu = fontPopoverPosition({ left: 2000, top: 900, bottom: 940 }, { width: 800, height: 450, offsetTop: 80, offsetLeft: 40 });
  assert.ok(menu.left >= 52 && menu.left + menu.width <= 828);
  assert.ok(menu.top >= 92 && menu.top + menu.maxHeight <= 518);
});

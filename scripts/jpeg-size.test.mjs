import assert from "node:assert/strict";
import test from "node:test";
import { padJpeg } from "../src/lib/jpegSize.ts";

const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xdb, 1, 2, 3, 0xff, 0xd9]);

test("padding adds only valid comment segments after the start marker", () => {
  for (const target of [10, 14, 10752, 31232, 70000, 140000]) {
    const out = padJpeg(jpeg, target);
    assert.ok(out.length >= target && out.length < target + 4);
    let i = 2;
    while (out[i] === 0xff && out[i + 1] === 0xfe) i += 2 + (out[i + 2] << 8) + out[i + 3];
    assert.deepEqual([...out.subarray(i)], [...jpeg.subarray(2)]);
  }
});

test("a file that is already large enough is returned unchanged", () => {
  assert.equal(padJpeg(jpeg, 5), jpeg);
});

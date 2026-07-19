import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("static export renders the football deduction game", async () => {
  const html = await readFile(new URL("../out/index.html", import.meta.url), "utf8");
  assert.match(html, /READ THE FIELD/);
  assert.match(html, /プレーコール推理ゲーム/);
  assert.match(html, /オフェンス/);
  assert.match(html, /ディフェンス/);
  assert.match(html, /超初心者キャンプ/);
  assert.doesNotMatch(html, /codex-preview/);
  assert.doesNotMatch(html, /react-loading-skeleton/);
  assert.match(html, /\/read-the-field\/manifest\.webmanifest/);
});

test("drive-complete screen keeps hypothesis selection accessible", async () => {
  const source = await readFile(new URL("../app/game.tsx", import.meta.url), "utf8");
  assert.match(source, /className="finish-hypothesis-list"/);
  assert.match(source, /onClick=\{\(\) => setSelectedHypothesis\(item\.id\)\}/);
  assert.match(source, /disabled=\{!selectedHypothesis\}/);
});

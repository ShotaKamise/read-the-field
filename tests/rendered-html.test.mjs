import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  return worker.fetch(new Request("http://localhost/", { headers: { accept: "text/html" } }), {
    ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) },
  }, { waitUntil() {}, passThroughOnException() {} });
}

test("server-renders the football deduction game", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  const html = await response.text();
  assert.match(html, /READ THE FIELD/);
  assert.match(html, /プレーコール推理ゲーム/);
  assert.match(html, /オフェンス/);
  assert.match(html, /ディフェンス/);
  assert.match(html, /超初心者キャンプ/);
  assert.doesNotMatch(html, /codex-preview/);
  assert.doesNotMatch(html, /react-loading-skeleton/);
});

test("drive-complete screen keeps hypothesis selection accessible", async () => {
  const source = await readFile(new URL("../app/game.tsx", import.meta.url), "utf8");
  assert.match(source, /className="finish-hypothesis-list"/);
  assert.match(source, /onClick=\{\(\) => setSelectedHypothesis\(item\.id\)\}/);
  assert.match(source, /disabled=\{!selectedHypothesis\}/);
});

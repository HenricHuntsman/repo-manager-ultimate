import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createPackage, extractFile, listPackage, uncache } from "@electron/asar";
import { minimatch } from "minimatch";

// Exercise the archive writer and the patterns used by the Linux build.
const dir = await mkdtemp(join(tmpdir(), "repoforge-archive-"));
const archive = join(dir, "dashboard.asar");
try {
  const { build } = JSON.parse(await readFile("package.json", "utf8"));
  const includes = file => build.files.some(pattern => minimatch(file, pattern));
  for (const file of ["electron/main.cjs", "electron/preload.cjs", "dist/index.html"]) {
    assert.ok(includes(file), `Missing package input: ${file}`);
  }
  assert.equal(includes("src/App.test.tsx"), false);
  await createPackage("dist", archive);
  const files = listPackage(archive).map(file => file.replaceAll("\\", "/"));
  assert.ok(files.some(file => file.endsWith(".js")), "Missing dashboard JavaScript");
  assert.ok(files.some(file => file.endsWith(".css")), "Missing dashboard styles");
  assert.deepEqual(extractFile(archive, "index.html"), await readFile("dist/index.html"));
  console.log("Dashboard archive round trip passed");
} finally {
  uncache(archive);
  await rm(dir, { recursive: true, force: true });
}

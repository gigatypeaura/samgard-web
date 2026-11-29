import { copyFile, mkdir, rm } from "node:fs/promises";

await mkdir("public/brand", { recursive: true });

const files = [
  "01-courtyard-gate-bw.svg",
  "01-courtyard-gate-bw-mark.svg",
  "01-courtyard-gate-bw-icon.svg",
  "01-courtyard-gate-bw-reverse.svg",
];

for (const file of files) {
  await copyFile(`brand/${file}`, `public/brand/${file}`);
}

await copyFile("brand/01-courtyard-gate-bw-icon.svg", "public/favicon.svg");

for (const stale of [
  "01-courtyard-gate.svg",
  "01-courtyard-gate-mark.svg",
  "01-courtyard-gate-icon.svg",
  "01-courtyard-gate-reverse.svg",
]) {
  await rm(`public/brand/${stale}`, { force: true });
}

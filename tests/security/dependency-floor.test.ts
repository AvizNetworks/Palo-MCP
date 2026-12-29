import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Installed packages must stay at or above the release that fixes their known critical and high CVEs.
const FLOORS: Record<string, string> = {
  "cross-spawn": "7.1.0", // GHSA-ghv9-86vm-4v8m
  "@modelcontextprotocol/sdk": "1.32.0",
  "body-parser": "2.4.0",
  undici: "8.12.2",
  zod: "4.6.6",
};

const lock = JSON.parse(readFileSync(new URL("../../package-lock.json", import.meta.url), "utf8"));

const parse = (v: string) => v.split("-")[0].split(".").map(Number);
const atLeast = (v: string, floor: string) => {
  const [a, b] = [parse(v), parse(floor)];
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0);
  }
  return true;
};

describe("dependency floors", () => {
  for (const [name, floor] of Object.entries(FLOORS)) {
    it(`${name} is not below ${floor}`, () => {
      const copies = Object.entries(lock.packages as Record<string, { version?: string }>)
        .filter(([path]) => path === `node_modules/${name}` || path.endsWith(`/node_modules/${name}`));
      expect(copies.length).toBeGreaterThan(0);
      for (const [path, info] of copies) expect(atLeast(info.version ?? "0", floor), `${path} ${info.version}`).toBe(true);
    });
  }
});

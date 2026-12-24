import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const config = JSON.parse(
  await readFile(new URL("../vercel.json", import.meta.url), "utf8"),
);

test("www redirects every path to the bare domain", () => {
  const rule = config.redirects.find((redirect) =>
    redirect.has?.some((condition) => condition.value.startsWith("www.")),
  );
  assert.ok(rule, "www redirect is missing");
  assert.equal(rule.permanent, true);

  // Vercel's "/:path*" skips "/" and paths ending in a slash.
  const pattern = new RegExp(`^${rule.source}$`);
  for (const path of ["/", "/rooms/", "/rooms", "/robots.txt"]) {
    assert.match(path, pattern);
    assert.equal(
      path.replace(pattern, rule.destination),
      `https://singhhomestay.in${path}`,
    );
  }
});

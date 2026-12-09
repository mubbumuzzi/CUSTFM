import test from "node:test";
import assert from "node:assert/strict";
import { SERVICES_DATA } from "../src/data/servicesData.ts";
import { SERVICE_3D_SLUGS } from "../src/components/three/service3dSlugs.ts";

test("SERVICE_3D_SLUGS covers every service slug in SERVICES_DATA", () => {
  const dataSlugs = SERVICES_DATA.map((service) => service.slug);
  assert.equal(SERVICE_3D_SLUGS.length, dataSlugs.length);

  for (const slug of dataSlugs) {
    assert.ok(
      (SERVICE_3D_SLUGS as readonly string[]).includes(slug),
      `Missing 3D service icon slug for: ${slug}`
    );
  }
});

test("SERVICE_3D_SLUGS contains unique entries", () => {
  const unique = new Set(SERVICE_3D_SLUGS);
  assert.equal(unique.size, SERVICE_3D_SLUGS.length);
});

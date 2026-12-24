import { defaults, designSchema, pageCount, paperFor } from "./design";

test("preview and print share A4 margins and rounded pixel boundaries", () => {
  expect(paperFor()).toEqual(paperFor(defaults));
  for (const margin of designSchema.shape.margin.options) {
    const { width, height } = paperFor({ ...defaults, margin });
    expect(width).toBeLessThan(height);
    expect(pageCount(Math.round(height), height)).toBe(1);
    expect(pageCount(Math.round(height) + 1, height)).toBe(2);
  }
  expect(designSchema.safeParse({ ...defaults, accent: "white" }).success).toBe(false);
});

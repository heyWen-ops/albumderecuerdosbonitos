import { describe, it, expect } from "vitest";
import { validateDream, saveDreams, DREAMS_KEY, toggleDreamFulfilled, countFulfilled, isDreamList, type Dream } from "./dreams";
const dream: Dream = { id: "d1", src: "x.jpg", goal: "Viajar a Japón", category: "Viajes", year: "2027", fulfilled: false };
const img = new File(["a"], "a.jpg", { type: "image/jpeg" });
describe("Vision Board", () => {
  it("requiere foto", () => expect(validateDream(null, "Meta", "2027")).not.toBeNull());
  it("requiere una imagen, no video", () => expect(validateDream(new File(["a"], "v.mp4", { type: "video/mp4" }), "Meta", "2027")).not.toBeNull());
  it("requiere meta", () => expect(validateDream(img, "  ", "2027")).not.toBeNull());
  it("requiere año objetivo válido", () => expect(validateDream(img, "Meta", "27")).not.toBeNull());
  it("acepta un sueño completo", () => expect(validateDream(img, "Meta", "2027")).toBeNull());
  it("marca y desmarca como cumplido", () => {
    const on = toggleDreamFulfilled([dream], "d1");
    expect(on[0]?.fulfilled).toBe(true);
    expect(toggleDreamFulfilled(on, "d1")[0]?.fulfilled).toBe(false);
  });
  it("cuenta sueños cumplidos", () => expect(countFulfilled([dream, { ...dream, id: "d2", fulfilled: true }])).toBe(1));
  it("persiste en localStorage", () => {
    saveDreams([dream]);
    expect(JSON.parse(localStorage.getItem(DREAMS_KEY) ?? "null")).toEqual([dream]);
  });
  it("rechaza datos con categoría inválida", () => {
    expect(isDreamList([dream])).toBe(true);
    expect(isDreamList([{ ...dream, category: "Otra" }])).toBe(false);
  });
});

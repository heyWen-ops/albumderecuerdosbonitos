import { describe, it, expect } from "vitest";
import { filterMemories, validateMemory, saveMemories, STORAGE_KEY, type Memory } from "./memories";
const photo: Memory = {
  id: "1",
  title: "Flores de primavera",
  story: "Un café con mamá",
  date: "2026-04-10",
  type: "photo",
  src: "photo.jpg",
  sticker: "🌸",
};
const video: Memory = { ...photo, id: "2", title: "Atardecer", story: "El mar", type: "video" };
describe("Reglas del álbum", () => {
  it("requiere un archivo antes de guardar", () => {
    expect(validateMemory(null, "Mi recuerdo")).not.toBeNull();
  });
  it("requiere un título antes de guardar", () => {
    expect(
      validateMemory(new File(["a"], "foto.jpg", { type: "image/jpeg" }), "   "),
    ).not.toBeNull();
  });
  it("acepta fotos con título", () => {
    expect(
      validateMemory(new File(["a"], "foto.jpg", { type: "image/jpeg" }), "Una tarde"),
    ).toBeNull();
  });
  it("acepta videos con título", () => {
    expect(
      validateMemory(new File(["a"], "video.mp4", { type: "video/mp4" }), "El mar"),
    ).toBeNull();
  });
  it("filtra solo fotos", () => {
    expect(filterMemories([photo, video], "", "photo")).toEqual([photo]);
  });
  it("filtra solo videos", () => {
    expect(filterMemories([photo, video], "", "video")).toEqual([video]);
  });
  it("busca palabras en la historia", () => {
    expect(filterMemories([photo, video], "MAMÁ", "all")).toEqual([photo]);
  });
  it("persiste los datos completos en localStorage", () => {
    saveMemories([photo]);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null")).toEqual([photo]);
  });
});

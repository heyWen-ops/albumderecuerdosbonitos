import { describe, it, expect } from "vitest";
import { filterMemories, validateMemory, saveMemories, STORAGE_KEY, groupMemoriesByMonth, memoryRecap, isMemoryList, type Memory } from "./memories";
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
  it("agrupa por mes y año de más reciente a más antiguo sin cambiar fechas", () => {
    const june = { ...photo, id: "jun", date: "2026-06-01" };
    const may = { ...photo, id: "may", date: "2026-05-31" };
    const older = { ...photo, id: "old", date: "2025-06-15" };
    const groups = groupMemoriesByMonth([photo, may, older, june]);
    expect(groups.map((g) => g.label)).toEqual(["Junio de 2026", "Mayo de 2026", "Abril de 2026", "Junio de 2025"]);
    expect(groups.map((g) => g.items.map((m) => m.id))).toEqual([["jun"], ["may"], ["1"], ["old"]]);
  });
  it("ordena los días dentro de cada mes", () => {
    const later = { ...photo, id: "late", date: "2026-04-30" };
    expect(groupMemoriesByMonth([photo, later])[0]?.items.map((m) => m.id)).toEqual(["late", "1"]);
  });
  it("combina selector de mes, búsqueda y tipo", () => {
    const june = { ...photo, id: "jun", date: "2026-06-15" };
    expect(filterMemories([photo, video, june], "flores", "photo", "2026-06")).toEqual([june]);
  });
  it("muestra solo especiales y considera los recuerdos antiguos no especiales", () => {
    const special = { ...video, special: true };
    expect(filterMemories([photo, special, { ...photo, special: false }], "", "special")).toEqual([special]);
    expect(isMemoryList([photo, special])).toBe(true);
    expect(isMemoryList([{ ...photo, special: "sí" }])).toBe(false);
  });
  it("persiste activación y desactivación de especial", () => {
    saveMemories([{ ...photo, special: true }]);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null")[0].special).toBe(true);
    saveMemories([{ ...photo, special: false }]);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null")[0].special).toBe(false);
  });
  it("cuenta recuerdos, fotos, videos y especiales de todo el álbum", () => {
    const recap = memoryRecap([photo, { ...video, special: true }, { ...photo, id: "3", special: true }], "2026");
    expect([recap.total, recap.photos, recap.videos, recap.specials]).toEqual([3, 2, 1, 2]);
  });
  it("calcula el mes con más recuerdos y el sticker más usado", () => {
    const recap = memoryRecap([photo, video, { ...photo, id: "3", date: "2026-06-15", sticker: "🦋" }], "2026");
    expect(recap.busiestMonth).toEqual({ label: "Abril de 2026", count: 2 });
    expect(recap.topSticker).toEqual({ sticker: "🌸", count: 2 });
  });
  it("el collage anual contiene solo los especiales del año seleccionado", () => {
    const special = { ...video, special: true };
    const older = { ...special, id: "old", date: "2025-06-15" };
    expect(memoryRecap([photo, special, older], "2026").highlights.flatMap((g) => g.items)).toEqual([special]);
  });
  it("el recuento vacío no inventa favoritos ni recuerdos", () => {
    expect(memoryRecap([], "2026")).toEqual({ total: 0, photos: 0, videos: 0, specials: 0, busiestMonth: null, topSticker: null, highlights: [] });
  });
});

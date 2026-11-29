export type Memory = {
  id: string;
  title: string;
  story: string;
  date: string;
  type: "photo" | "video";
  src: string;
  sticker: string;
  poster?: string;
  special?: boolean;
};
export type Filter = "all" | "photo" | "video" | "special";
export const STORAGE_KEY = "mi-album-memorias-v1";
export function filterMemories(memories: Memory[], query: string, type: Filter, month = "all") {
  const term = query.trim().toLocaleLowerCase("es");
  return memories.filter(
    (memory) =>
      (type === "all" || (type === "special" ? memory.special === true : memory.type === type)) &&
      (month === "all" || memory.date.slice(0, 7) === month) &&
      `${memory.title} ${memory.story}`.toLocaleLowerCase("es").includes(term),
  );
}
export function monthLabel(key: string) {
  const label = new Date(`${key}-01T12:00:00`).toLocaleDateString("es", {
    month: "long", year: "numeric",
  });
  return label.charAt(0).toLocaleUpperCase("es") + label.slice(1);
}
export function groupMemoriesByMonth(memories: Memory[]) {
  const groups = new Map<string, Memory[]>();
  for (const memory of [...memories].sort((a, b) => b.date.localeCompare(a.date))) {
    const key = memory.date.slice(0, 7);
    const items = groups.get(key) ?? [];
    items.push(memory);
    groups.set(key, items);
  }
  return Array.from(groups, ([key, items]) => ({ key, label: monthLabel(key), items }));
}
export function memoryRecap(memories: Memory[], year: string) {
  const groups = groupMemoriesByMonth(memories);
  const busiest = [...groups].sort((a, b) => b.items.length - a.items.length)[0];
  const stickerCounts = new Map<string, number>();
  for (const memory of memories) {
    if (memory.sticker) stickerCounts.set(memory.sticker, (stickerCounts.get(memory.sticker) ?? 0) + 1);
  }
  const topSticker = [...stickerCounts].sort((a, b) => b[1] - a[1])[0];
  return {
    total: memories.length,
    photos: memories.filter((m) => m.type === "photo").length,
    videos: memories.filter((m) => m.type === "video").length,
    specials: memories.filter((m) => m.special === true).length,
    busiestMonth: busiest ? { label: busiest.label, count: busiest.items.length } : null,
    topSticker: topSticker ? { sticker: topSticker[0], count: topSticker[1] } : null,
    highlights: groupMemoriesByMonth(memories.filter((m) => m.special === true && m.date.slice(0, 4) === year)),
  };
}
export function validateMemory(file: File | null, title: string) {
  if (!file) return "Sube una foto o un video para guardar tu recuerdo.";
  if (!title.trim()) return "Escribe un título para tu recuerdo.";
  if (!file.type.startsWith("image/") && !file.type.startsWith("video/"))
    return "Elige un archivo de imagen o video.";
  return null;
}
export function readFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === "string"
        ? resolve(reader.result)
        : reject(new Error("No se pudo leer el archivo."));
    reader.onerror = () => reject(new Error("No se pudo leer el archivo."));
    reader.readAsDataURL(file);
  });
}
export function saveMemories(memories: Memory[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(memories));
}
export function isMemoryList(value: unknown): value is Memory[] {
  return (
    Array.isArray(value) &&
    value.every(
      (m: unknown) =>
        typeof m === "object" &&
        m !== null &&
        "id" in m &&
        typeof m.id === "string" &&
        "title" in m &&
        typeof m.title === "string" &&
        "story" in m &&
        typeof m.story === "string" &&
        "src" in m &&
        typeof m.src === "string" &&
        "date" in m &&
        typeof m.date === "string" &&
        "sticker" in m &&
        typeof m.sticker === "string" &&
        "type" in m &&
        (m.type === "photo" || m.type === "video") &&
        (!("special" in m) || typeof m.special === "boolean"),
    )
  );
}

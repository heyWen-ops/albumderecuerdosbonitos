export type Memory = {
  id: string;
  title: string;
  story: string;
  date: string;
  type: "photo" | "video";
  src: string;
  sticker: string;
  poster?: string;
};
export type Filter = "all" | "photo" | "video";
export const STORAGE_KEY = "mi-album-memorias-v1";
export function filterMemories(memories: Memory[], query: string, type: Filter) {
  const term = query.trim().toLocaleLowerCase("es");
  return memories.filter(
    (memory) =>
      (type === "all" || memory.type === type) &&
      `${memory.title} ${memory.story}`.toLocaleLowerCase("es").includes(term),
  );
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
        (m.type === "photo" || m.type === "video"),
    )
  );
}

export const DREAM_CATEGORIES = ["Viajes", "Estudios/Trabajo", "Amor propio", "Bienestar"] as const;
export type DreamCategory = (typeof DREAM_CATEGORIES)[number];
export type Dream = {
  id: string;
  src: string;
  goal: string;
  category: DreamCategory;
  year: string;
  fulfilled: boolean;
};
export const DREAMS_KEY = "mi-album-vision-board-v1";
export function validateDream(file: File | null, goal: string, year: string) {
  if (!file) return "Sube una foto que te inspire.";
  if (!file.type.startsWith("image/")) return "Elige un archivo de imagen.";
  if (!goal.trim()) return "Escribe tu meta, deseo o manifestación.";
  if (!/^\d{4}$/.test(year.trim())) return "Escribe un año objetivo de cuatro cifras.";
  return null;
}
export function saveDreams(dreams: Dream[]) {
  localStorage.setItem(DREAMS_KEY, JSON.stringify(dreams));
}
export function toggleDreamFulfilled(dreams: Dream[], id: string) {
  return dreams.map((d) => (d.id === id ? { ...d, fulfilled: !d.fulfilled } : d));
}
export function countFulfilled(dreams: Dream[]) {
  return dreams.filter((d) => d.fulfilled).length;
}
export function isDreamList(value: unknown): value is Dream[] {
  return (
    Array.isArray(value) &&
    value.every(
      (d: unknown) =>
        typeof d === "object" && d !== null &&
        "id" in d && typeof d.id === "string" &&
        "src" in d && typeof d.src === "string" &&
        "goal" in d && typeof d.goal === "string" &&
        "year" in d && typeof d.year === "string" &&
        "fulfilled" in d && typeof d.fulfilled === "boolean" &&
        "category" in d && (DREAM_CATEGORIES as readonly unknown[]).includes(d.category),
    )
  );
}

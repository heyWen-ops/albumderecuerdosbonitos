import { useEffect, useRef, useState, type FormEvent } from "react";
import { Upload, Plus, Sparkles, Trash2, LockKeyhole, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { readFile } from "@/lib/memories";
import { DREAM_CATEGORIES, validateDream, type Dream, type DreamCategory } from "@/lib/dreams";

export function VisionBoard({ dreams, ready, onCommit }: {
  dreams: Dream[];
  ready: boolean;
  onCommit: (next: Dream[]) => boolean;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [goal, setGoal] = useState("");
  const [category, setCategory] = useState<DreamCategory>("Viajes");
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!file) { setPreview(""); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  async function handleSave(event: FormEvent) {
    event.preventDefault();
    setSuccess(false);
    const error = validateDream(file, goal, year);
    if (error || !file) { setMessage(error ?? ""); return; }
    setSaving(true);
    try {
      const src = await readFile(file);
      const ok = onCommit([...dreams, { id: crypto.randomUUID(), src, goal: goal.trim(), category, year: year.trim(), fulfilled: false }]);
      if (!ok) throw new Error("quota");
      setFile(null); setGoal("");
      if (inputRef.current) inputRef.current.value = "";
      setSuccess(true);
      setMessage("¡Tu sueño ya está en el tablero!");
    } catch {
      setMessage("No se pudo guardar. El almacenamiento puede estar lleno; prueba con una imagen más pequeña.");
    } finally { setSaving(false); }
  }
  return (
    <div className="workspace">
      <section aria-label="Tablero de sueños">
        <div className="vision-board">
          {dreams.length === 0 && <p className="empty-album">Tu primer sueño espera aquí ♡</p>}
          {dreams.map((dream) => (
            <article key={dream.id} className={`dream-card ${dream.fulfilled ? "is-fulfilled" : ""}`}>
              <span className="washi" aria-hidden="true" />
              <div className="photo-wrap"><img src={dream.src} alt={dream.goal} loading="lazy" /></div>
              {dream.fulfilled && <span className="dream-stamp">¡Cumplido! 💗</span>}
              <p className="dream-goal">{dream.goal}</p>
              <p className="dream-meta">{dream.category} · {dream.year}</p>
              <div className="dream-actions">
                <Button variant="ghost" size="sm" aria-pressed={dream.fulfilled} disabled={!ready}
                  onClick={() => { if (!onCommit(dreams.map((d) => d.id === dream.id ? { ...d, fulfilled: !d.fulfilled } : d))) setMessage("No se pudo guardar el cambio."); }}>
                  {dream.fulfilled ? "Cumplido 💗" : "¡Manifestado / Cumplido! 💗"}
                </Button>
                <Button variant="ghost" size="icon" aria-label={`Eliminar sueño ${dream.goal}`} disabled={!ready}
                  onClick={() => { if (!onCommit(dreams.filter((d) => d.id !== dream.id))) setMessage("No se pudo eliminar el sueño."); }}>
                  <Trash2 size={13} />
                </Button>
              </div>
            </article>
          ))}
        </div>
      </section>
      <aside className="creator">
        <div className="creator-heading"><Sparkles /><h2>Un nuevo sueño</h2></div>
        <p className="creator-subtitle">Sube una imagen que te inspire, cuando tú quieras.</p>
        <form onSubmit={handleSave}>
          <input ref={inputRef} type="file" accept="image/*" className="sr-only" aria-label="Subir foto inspiradora" tabIndex={-1}
            onChange={(e) => { const f = e.target.files?.[0]; if (f) { setFile(f); setMessage(""); setSuccess(false); } }} />
          <Button variant="upload" type="button" aria-label={file ? "Cambiar foto inspiradora" : "Elegir foto inspiradora"} onClick={() => inputRef.current?.click()}>
            {preview ? <><img className="upload-preview" src={preview} alt="Vista previa del sueño" /><small>Cambiar imagen</small></> : <>
              <span className="upload-icon"><Upload size={20} /></span>
              <strong>Elige una foto inspiradora</strong>
              <small>de tu dispositivo</small>
            </>}
          </Button>
          <label htmlFor="dream-goal">Mi meta, deseo o manifestación <span className="text-primary">*</span></label>
          <textarea id="dream-goal" className="dream-input" placeholder="Este año yo…" value={goal} onChange={(e) => setGoal(e.target.value)} />
          <label htmlFor="dream-category">Categoría</label>
          <select id="dream-category" className="dream-select" value={category} onChange={(e) => setCategory(e.target.value as DreamCategory)}>
            {DREAM_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <label htmlFor="dream-year">Año objetivo</label>
          <input id="dream-year" type="text" inputMode="numeric" maxLength={4} value={year} onChange={(e) => setYear(e.target.value)} />
          <div aria-live="polite">
            {message && <p className={`form-message ${success ? "success" : ""}`}>{success && <Check size={12} className="inline mr-1" />}{message}</p>}
          </div>
          <Button variant="save" className="mt-6" disabled={saving || !ready} type="submit">
            <Plus size={16} />{saving ? "Guardando tu sueño…" : "Guardar Sueño"}
          </Button>
          <p className="creator-footnote"><LockKeyhole size={11} />Tus sueños se guardan en este dispositivo.</p>
        </form>
      </aside>
    </div>
  );
}

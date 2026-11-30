import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  BookHeart,
  Heart,
  Search,
  Image,
  Film,
  Sparkles,
  Upload,
  LockKeyhole,
  Plus,
  Play,
  X,
  Trash2,
  Check,
  CalendarDays,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  filterMemories,
  isMemoryList,
  readFile,
  saveMemories,
  STORAGE_KEY,
  validateMemory,
  groupMemoriesByMonth,
  memoryRecap,
  type Filter,
  type Memory,
} from "@/lib/memories";
import { DREAMS_KEY, isDreamList, saveDreams, countFulfilled, type Dream } from "@/lib/dreams";
import { VisionBoard } from "@/components/VisionBoard";
import beach from "@/assets/beach-memory.jpg";
import flowers from "@/assets/flowers-memory.jpg";
import friends from "@/assets/friends-memory.jpg";
import beachVideo from "@/assets/beach-video.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mi Álbum de Memorias · Momentos para siempre" },
      {
        name: "description",
        content:
          "Un álbum scrapbook rosa para guardar tus fotos, videos e historias más especiales.",
      },
      { property: "og:title", content: "Mi Álbum de Memorias · Momentos para siempre" },
      {
        property: "og:description",
        content: "Guarda tus fotos, videos e historias en una libreta llena de cariño.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const examples: Memory[] = [
  {
    id: "example-beach",
    title: "Un atardecer inolvidable",
    story:
      "Nos quedamos en la playa hasta que el cielo se pintó de rosa. El sonido de las olas, los pies en la arena y esa sensación de no querer estar en ningún otro lugar. Hay momentos que se quedan contigo para siempre. ♡",
    date: "2026-06-15",
    type: "photo",
    src: beach,
    sticker: "💗",
  },
  {
    id: "example-friends",
    title: "Juntas, todo es más bonito",
    story:
      "Una tarde sin planes se convirtió en uno de mis días favoritos. Caminamos entre flores, compartimos un picnic y nos reímos hasta que nos dolió la barriga. Qué suerte tenerte en mi vida.",
    date: "2026-05-24",
    type: "photo",
    src: friends,
    sticker: "🦋",
  },
  {
    id: "example-flowers",
    title: "Pequeñas cosas, gran felicidad",
    story:
      "Café calentito, flores frescas y una conversación que no quería que terminara. Hoy recordé que la felicidad muchas veces vive en las cosas más pequeñas.",
    date: "2026-04-12",
    type: "photo",
    src: flowers,
    sticker: "🌼",
  },
  {
    id: "example-video",
    title: "El mar y un poquito de magia",
    story:
      "Un pequeño video de aquel atardecer, para volver a sentir la calma cada vez que lo necesite. El cielo parecía una acuarela y el mar guardaba todos nuestros deseos.",
    date: "2026-06-15",
    type: "video",
    src: beachVideo.url,
    poster: beach,
    sticker: "✨",
  },
];
const stickers = [
  { icon: "💗", name: "Corazón" },
  { icon: "🌼", name: "Flor" },
  { icon: "🧸", name: "Osito" },
  { icon: "✨", name: "Estrellas" },
  { icon: "🦋", name: "Mariposa" },
];
function dateLabel(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("es", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function Polaroid({ memory, onOpen }: { memory: Memory; onOpen: () => void }) {
  return (
    <Button variant="polaroid" className={memory.special ? "is-special" : ""} onClick={onOpen} aria-label={`Ver ${memory.title}`}>
      <span className="washi" aria-hidden="true" />
      {memory.special && <span className="special-ribbon" title="Recuerdo especial"><Star size={13} aria-hidden="true" /><span className="sr-only">Recuerdo especial</span></span>}
      <div className="photo-wrap">
        {memory.type === "photo" || memory.poster ? (
          <img
            src={memory.poster ?? memory.src}
            alt={memory.title}
            width={768}
            height={768}
            loading="lazy"
          />
        ) : (
          <video src={memory.src} preload="metadata" muted playsInline />
        )}
        {memory.type === "video" && (
          <span className="play-circle">
            <Play aria-hidden="true" />
          </span>
        )}
      </div>
      <span className="photo-sticker sticker-cutout" aria-hidden="true">
        {memory.sticker}
      </span>
      <div className="photo-title">{memory.title}</div>
      <div className="photo-date">{dateLabel(memory.date)}</div>
    </Button>
  );
}

function Index() {
  const [memories, setMemories] = useState<Memory[]>(examples);
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [month, setMonth] = useState("all");
  const [special, setSpecial] = useState(false);
  const [recapOpen, setRecapOpen] = useState(false);
  const [recapYear, setRecapYear] = useState(String(new Date().getFullYear()));
  const [specialError, setSpecialError] = useState("");
  const [view, setView] = useState<"album" | "vision">("album");
  const [dreams, setDreams] = useState<Dream[]>([]);
  const [selected, setSelected] = useState<Memory | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [title, setTitle] = useState("");
  const [story, setStory] = useState("");
  const [sticker, setSticker] = useState("💗");
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const data: unknown = JSON.parse(stored);
        if (isMemoryList(data)) setMemories(data);
        else setMessage("No pudimos leer el álbum guardado.");
      }
    } catch {
      setMessage("No se pudo abrir el almacenamiento de este dispositivo.");
    }
    try {
      const storedDreams = localStorage.getItem(DREAMS_KEY);
      if (storedDreams) {
        const data: unknown = JSON.parse(storedDreams);
        if (isDreamList(data)) setDreams(data);
      }
    } catch {
      /* el álbum sigue funcionando aunque el tablero no se pueda leer */
    }
    setReady(true);
  }, []);
  function commitDreams(next: Dream[]) {
    try {
      saveDreams(next);
      setDreams(next);
      return true;
    } catch {
      return false;
    }
  }
  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const visible = filterMemories(memories, query, filter, month);
  const months = groupMemoriesByMonth(memories);
  const groups = groupMemoriesByMonth(visible);
  let split = 0;
  let firstPageCount = 0;
  while (split < groups.length && firstPageCount < visible.length / 2) {
    firstPageCount += groups[split]?.items.length ?? 0;
    split += 1;
  }
  const pages = [groups.slice(0, split), groups.slice(split)];
  const years = [...new Set([recapYear, ...memories.map((m) => m.date.slice(0, 4))])].sort().reverse();
  const recap = memoryRecap(memories, recapYear);
  function chooseFile(next?: File) {
    if (!next) return;
    setSuccess(false);
    if (!next.type.startsWith("image/") && !next.type.startsWith("video/")) {
      setMessage("Elige una foto o un video.");
      return;
    }
    setFile(next);
    setMessage("");
  }
  async function handleSave(event: FormEvent) {
    event.preventDefault();
    setSuccess(false);
    const error = validateMemory(file, title);
    if (error) {
      setMessage(error);
      return;
    }
    if (!file) return;
    setSaving(true);
    setMessage("");
    try {
      const src = await readFile(file);
      const now = new Date();
      const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
      const memory: Memory = {
        id: crypto.randomUUID(),
        title: title.trim(),
        story: story.trim(),
        date,
        type: file.type.startsWith("video/") ? "video" : "photo",
        src,
        sticker,
        special,
      };
      const next = [...memories, memory];
      saveMemories(next);
      setMemories(next);
      setFile(null);
      setTitle("");
      setStory("");
      setSpecial(false);
      setMonth("all");
      setQuery("");
      setFilter("all");
      setSuccess(true);
      setMessage("¡Tu recuerdo ya está en el álbum!");
      if (inputRef.current) inputRef.current.value = "";
    } catch {
      setMessage(
        "No se pudo guardar. El almacenamiento puede estar lleno; prueba con un archivo más pequeño.",
      );
    } finally {
      setSaving(false);
    }
  }
  function removeMemory() {
    if (!selected) return;
    const next = memories.filter((m) => m.id !== selected.id);
    try {
      saveMemories(next);
      setMemories(next);
      setSelected(null);
      setConfirmDelete(false);
    } catch {
      setMessage("No se pudo eliminar el recuerdo del almacenamiento.");
      setSelected(null);
    }
  }
  function toggleSpecial() {
    if (!selected || !ready) return;
    const updated = { ...selected, special: !selected.special };
    const next = memories.map((m) => m.id === updated.id ? updated : m);
    try {
      saveMemories(next);
      setMemories(next);
      setSelected(updated);
      setSpecialError("");
    } catch {
      setSpecialError("No se pudo guardar el cambio. Tu recuerdo sigue intacto; revisa el espacio del dispositivo.");
    }
  }
  return (
    <>
      <header className="album-header">
        <div className="header-inner">
          <div className="brand">
            <div className="brand-icon">
              <BookHeart size={27} strokeWidth={1.5} />
            </div>
            <div>
              <h1>Mi Álbum de Memorias</h1>
              <p>Pequeños momentos, grandes recuerdos.</p>
            </div>
          </div>
          <div className="header-actions">
            <div className="header-note"><Heart size={15} /> Hecho de momentos que importan</div>
            <div className="view-switch" aria-label="Cambiar de vista">
              <Button variant="ghost" size="sm" aria-pressed={view === "album"} onClick={() => setView("album")}>Álbum</Button>
              <Button variant="ghost" size="sm" aria-pressed={view === "vision"} onClick={() => setView("vision")}>Vision Board ✨</Button>
            </div>
            <Button variant="secondary" onClick={() => setRecapOpen(true)} disabled={!ready}>
              Mi Recuento ✨
            </Button>
          </div>
        </div>
      </header>
      <main className="album-shell">
        {view === "vision" ? <>
        <section className="album-intro">
          <div>
            <h2>Mi Tablero de Sueños <span className="text-primary">♡</span></h2>
            <p>Lo que imagino hoy, lo vivo mañana.</p>
          </div>
          <span className="memory-count"><Sparkles size={13} />{countFulfilled(dreams)} de {dreams.length} cumplidos</span>
        </section>
        <VisionBoard dreams={dreams} ready={ready} onCommit={commitDreams} />
        </> : <>
        <section className="album-intro">
          <div>
            <h2>
              Un lugar para tus momentos favoritos <span className="text-primary">♡</span>
            </h2>
            <p>Porque hay instantes que merecen quedarse para siempre.</p>
          </div>
          <span className="memory-count">
            <BookHeart size={13} />
            {memories.length} recuerdos
          </span>
        </section>
        <div className="workspace">
          <section aria-label="Libreta de recuerdos">
            <div className="album-toolbar">
              <div className="search-field">
                <Search />
                <input
                  aria-label="Buscar recuerdos"
                  placeholder="Buscar un recuerdo bonito…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <div className="filter-set" aria-label="Filtrar recuerdos">
                {(
                  [
                    { value: "all", label: "Todos", icon: Sparkles },
                    { value: "photo", label: "Fotos", icon: Image },
                    { value: "video", label: "Videos", icon: Film },
                    { value: "special", label: "Especiales", icon: Star },
                  ] as const
                ).map((f) => (
                  <Button
                    key={f.value}
                    variant="filter"
                    size="sm"
                    data-active={filter === f.value}
                    aria-pressed={filter === f.value}
                    onClick={() => setFilter(f.value)}
                  >
                    <f.icon size={13} />
                    {f.label}
                  </Button>
                ))}
              </div>
              <label className="month-picker">
                <CalendarDays size={15} aria-hidden="true" />
                <select aria-label="Filtrar por mes" value={month} onChange={(e) => setMonth(e.target.value)}>
                  <option value="all">Todos los meses</option>
                  {months.map((group) => <option key={group.key} value={group.key}>{group.label}</option>)}
                </select>
              </label>
            </div>
            <div className="notebook">
              <div className="book-pages">
                {pages.map((pageGroups, index) => (
                  <div className="book-page" key={index}>
                    <div className="page-heading">
                      {index === 0
                        ? "Los días que guardo en el corazón"
                        : "…y que nunca quiero olvidar"}
                    </div>
                    <div className="page-memories">
                      {pageGroups.map((group) => (
                        <section className="month-section" key={group.key} aria-label={group.label}>
                          <h3 className="month-divider"><span className="month-badge">{group.label}</span></h3>
                          <div className="month-memories">
                            {group.items.map((memory) => (
                              <Polaroid key={memory.id} memory={memory} onOpen={() => {
                                setSelected(memory);
                                setConfirmDelete(false);
                                setSpecialError("");
                              }} />
                            ))}
                          </div>
                        </section>
                      ))}
                    </div>
                    {visible.length === 0 && index === 0 && (
                      <p className="empty-album">
                        {memories.length
                          ? "No encontramos ese recuerdo ♡"
                          : "Tu próxima historia comienza aquí ♡"}
                      </p>
                    )}
                    <span className="page-number">{index + 1}</span>
                  </div>
                ))}
              </div>
              <div className="spiral" aria-hidden="true">
                {Array.from({ length: 13 }, (_, i) => (
                  <span key={i} />
                ))}
              </div>
            </div>
            <div className="book-decoration" aria-hidden="true">
              <span>coleccionando momentos…</span>
              <span>con mucho amor ♡</span>
            </div>
          </section>
          <aside className="creator">
            <div className="creator-heading">
              <Sparkles />
              <h2>Un nuevo recuerdo</h2>
            </div>
            <p className="creator-subtitle">Dale un lugar especial a ese momento.</p>
            <form onSubmit={handleSave}>
              <input
                ref={inputRef}
                type="file"
                accept="image/*,video/*"
                className="sr-only"
                aria-label="Subir foto o video"
                onChange={(e) => chooseFile(e.target.files?.[0])}
                tabIndex={-1}
              />
              <Button
                variant="upload"
                type="button"
                aria-label={file ? "Cambiar foto o video" : "Elegir foto o video"}
                onClick={() => inputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  chooseFile(e.dataTransfer.files[0]);
                }}
                className={dragging ? "dragging" : ""}
              >
                {preview ? (
                  <>
                    {file?.type.startsWith("video/") ? (
                      <video className="upload-preview" src={preview} muted playsInline />
                    ) : (
                      <img
                        className="upload-preview"
                        src={preview}
                        alt="Vista previa del nuevo recuerdo"
                      />
                    )}
                    <small>Cambiar archivo</small>
                  </>
                ) : (
                  <>
                    <span className="upload-icon">
                      <Upload size={20} />
                    </span>
                    <strong>Arrastra tu foto o video aquí</strong>
                    <small>
                      o <span className="text-primary">elige un archivo</span> de tu dispositivo
                    </small>
                    <small>Fotos y videos</small>
                  </>
                )}
              </Button>
              <label htmlFor="memory-title">
                Título del recuerdo <span className="text-primary">*</span>
              </label>
              <input
                id="memory-title"
                type="text"
                placeholder="Un día que no quiero olvidar…"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <label htmlFor="memory-story">
                La historia detrás <Heart className="inline ml-1 text-primary" size={11} />
              </label>
              <textarea
                id="memory-story"
                placeholder="¿Qué hizo especial este momento?"
                value={story}
                onChange={(e) => setStory(e.target.value)}
              />
              <label>Un sticker para tu recuerdo</label>
              <div className="sticker-selector">
                {stickers.map((s) => (
                  <Button
                    key={s.icon}
                    type="button"
                    variant="sticker"
                    aria-label={s.name}
                    title={s.name}
                    aria-pressed={sticker === s.icon}
                    onClick={() => setSticker(s.icon)}
                  >
                    <span className="sticker-cutout" aria-hidden="true">{s.icon}</span>
                  </Button>
                ))}
              </div>
              <Button type="button" variant="ghost" role="switch" aria-checked={special}
                className="special-toggle" onClick={() => setSpecial(!special)}>
                <span className="special-check" aria-hidden="true">{special && <Check size={12} />}</span>
                Marcar como recuerdo especial ⭐
              </Button>
              <div aria-live="polite">
                {message && (
                  <p className={`form-message ${success ? "success" : ""}`}>
                    {success && <Check size={12} className="inline mr-1" />}
                    {message}
                  </p>
                )}
              </div>
              <Button variant="save" className="mt-6" disabled={saving || !ready} type="submit">
                {saving ? <Sparkles size={16} /> : <Plus size={16} />}
                {saving ? "Guardando tu recuerdo…" : "Guardar Recuerdo"}
              </Button>
              <p className="creator-footnote">
                <LockKeyhole size={11} />
                Tus recuerdos se guardan en este dispositivo.
              </p>
            </form>
          </aside>
        </div>
        </>}
        <footer className="album-footer">
          Hecho con <Heart size={12} className="text-primary" /> para las cosas que no se olvidan.
        </footer>
      </main>
      <Dialog.Root
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSelected(null);
            setConfirmDelete(false);
          }
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="retro-overlay" />
          <Dialog.Content className="retro-window" aria-describedby="memory-description">
            <div className="retro-titlebar">
              <span>♡ ¡Dale clic para ver más!</span>
              <Dialog.Close asChild>
                <Button variant="ghost" size="icon" aria-label="Cerrar recuerdo">
                  <X />
                </Button>
              </Dialog.Close>
            </div>
            {selected && (
              <div className="retro-body">
                {selected.type === "video" ? (
                  <video
                    key={selected.id}
                    className="retro-media"
                    src={selected.src}
                    poster={selected.poster}
                    controls
                    autoPlay
                    playsInline
                  />
                ) : (
                  <img className="retro-media" src={selected.src} alt={selected.title} />
                )}
                <Dialog.Title className="retro-memory-title">
                  {selected.title}{" "}
                  <span className="sticker-cutout" aria-hidden="true">{selected.sticker}</span>
                </Dialog.Title>
                <p className="flex items-center gap-2 text-xs text-muted-foreground">
                  <CalendarDays size={13} />
                  {dateLabel(selected.date)}
                </p>
                <Dialog.Description id="memory-description" className="retro-story">
                  {selected.story || "Un momento para guardar en el corazón."}
                </Dialog.Description>
                <Button variant="ghost" role="switch" aria-checked={selected.special === true}
                  className="special-toggle" onClick={toggleSpecial} disabled={!ready}>
                  <span className="special-check" aria-hidden="true">{selected.special && <Check size={12} />}</span>
                  Marcar como recuerdo especial ⭐
                </Button>
                <p className="form-message" role="alert">{specialError}</p>
                {confirmDelete ? (
                  <div className="delete-confirm">
                    <p>¿Eliminar este recuerdo? No podrás recuperarlo.</p>
                    <div className="flex gap-2 mt-3">
                      <Button variant="destructive" size="sm" onClick={removeMemory}>
                        Eliminar definitivamente
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>
                        Cancelar
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground"
                    onClick={() => setConfirmDelete(true)}
                  >
                    <Trash2 size={13} />
                    Eliminar recuerdo
                  </Button>
                )}
              </div>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      <Dialog.Root open={recapOpen} onOpenChange={setRecapOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="retro-overlay" />
          <Dialog.Content className="retro-window recap-window" aria-describedby="recap-description">
            <div className="retro-titlebar">
              <Dialog.Title className="recap-title">Mi Recuento ✨</Dialog.Title>
              <Dialog.Close asChild><Button variant="ghost" size="icon" aria-label="Cerrar recuento"><X /></Button></Dialog.Close>
            </div>
            <div className="retro-body recap-body">
              <Dialog.Description id="recap-description" className="recap-note">Un pedacito de mi vida, guardado con amor ♡</Dialog.Description>
              <dl className="recap-stats">
                {[{ label: "Recuerdos", value: recap.total, icon: BookHeart }, { label: "Fotos", value: recap.photos, icon: Image }, { label: "Videos", value: recap.videos, icon: Film }, { label: "Especiales", value: recap.specials, icon: Star }, { label: "Sueños cumplidos", value: countFulfilled(dreams), icon: Sparkles }].map((stat) => (
                  <div key={stat.label}><stat.icon size={18} aria-hidden="true" /><dt>{stat.label}</dt><dd>{stat.value}</dd></div>
                ))}
              </dl>
              <div className="recap-favorites">
                <div><CalendarDays size={18} aria-hidden="true" /><h3>El mes más lleno de momentos</h3>
                  <p>{recap.busiestMonth?.label ?? "Las páginas aún están por llenar"}</p>
                  {recap.busiestMonth && <small>{recap.busiestMonth.count} recuerdos</small>}
                </div>
                <div><span className="sticker-cutout recap-sticker" aria-hidden="true">{recap.topSticker?.sticker ?? "♡"}</span>
                  <h3>Mi sticker favorito</h3><p>{stickers.find((s) => s.icon === recap.topSticker?.sticker)?.name ?? (recap.topSticker ? recap.topSticker.sticker : "Todavía por descubrir")}</p>
                  {recap.topSticker && <small>En {recap.topSticker.count} recuerdos</small>}
                </div>
              </div>
              <div className="recap-year-heading"><h3>Lo más especial de mi año</h3>
                <label className="month-picker"><CalendarDays size={15} aria-hidden="true" /><select aria-label="Año del recuento" value={recapYear} onChange={(e) => setRecapYear(e.target.value)}>{years.map((year) => <option key={year} value={year}>{year}</option>)}</select></label>
              </div>
              {recap.highlights.length ? <div className="recap-timeline">
                {recap.highlights.map((group) => <section key={group.key} aria-label={`Especiales de ${group.label}`}>
                  <h4 className="month-divider"><span className="month-badge">{group.label}</span></h4>
                  <div className="recap-collage">{group.items.map((memory) => <Polaroid key={memory.id} memory={memory} onOpen={() => {
                    setRecapOpen(false); setSelected(memory); setConfirmDelete(false); setSpecialError("");
                  }} />)}</div>
                </section>)}
              </div> : <p className="recap-empty">Aún no hay recuerdos especiales en {recapYear}. Los mejores momentos están por venir ♡</p>}
              <p className="recap-closing">La vida se cuenta en momentos, y los más bonitos siempre encuentran un lugar en el corazón. ♡</p>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}

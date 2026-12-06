const grid = document.querySelector("#game-grid");
const count = document.querySelector("#catalog-count");
const catalogSection = document.querySelector("#catalogo");
const detailSection = document.querySelector("#game-detail");
const detailContent = document.querySelector("#game-detail-content");
const statusLabels = {
  available: "Disponible", released: "Disponible", beta: "Beta",
  coming_soon: "Próximamente", "coming-soon": "Próximamente",
  development: "En desarrollo", in_development: "En desarrollo",
  updating: "Actualizando", maintenance: "Mantenimiento", unavailable: "No disponible"
};
let catalog = [];

function firstText(game, keys, fallback = "") {
  for (const key of keys) {
    if (typeof game[key] === "string" && game[key].trim()) return game[key].trim();
  }
  return fallback;
}
function normalizeGame(game) {
  const requirements = game.requirements || game.requisitos || {};
  const specs = (keys) => firstText(requirements, keys, "Por anunciar");
  let gallery = game.gallery || game.galeria || game.screenshots || [];
  if (typeof gallery === "string") gallery = [gallery];
  return {
    id: firstText(game, ["id"], ""),
    title: firstText(game, ["title", "nombre"], "Proyecto sin título"),
    shortTitle: firstText(game, ["shortTitle", "short_title"], ""),
    description: firstText(game, ["description", "descripcion"], "Más información próximamente."),
    longDescription: firstText(game, ["longDescription", "long_description", "descripcion_completa", "informacion_adicional"], firstText(game, ["description", "descripcion"], "Más información próximamente.")),
    status: firstText(game, ["status", "estado"], "coming_soon").toLowerCase(),
    image: firstText(game, ["image", "portada", "cover"], ""),
    gallery: gallery.filter(item => typeof item === "string" && item.trim()),
    url: firstText(game, ["url", "enlace_distribucion", "distribution_url"], ""),
    release: firstText(game, ["release", "fecha_lanzamiento", "version", "genero"], ""),
    genre: firstText(game, ["genre", "genero"], "Videojuego"),
    requirements: {
      minimum: {
        os: specs(["minimum_os", "os_minimo", "min_os"]),
        processor: specs(["minimum_processor", "procesador_minimo", "min_processor"]),
        memory: specs(["minimum_memory", "memoria_minima", "min_memory"]),
        graphics: specs(["minimum_graphics", "graficos_minimos", "min_graphics"]),
        storage: specs(["minimum_storage", "almacenamiento_minimo", "min_storage"])
      },
      recommended: {
        os: specs(["recommended_os", "os_recomendado", "rec_os"]),
        processor: specs(["recommended_processor", "procesador_recomendado", "rec_processor"]),
        memory: specs(["recommended_memory", "memoria_recomendada", "rec_memory"]),
        graphics: specs(["recommended_graphics", "graficos_recomendados", "rec_graphics"]),
        storage: specs(["recommended_storage", "almacenamiento_recomendado", "rec_storage"])
      }
    }
  };
}
function addPlaceholder(container, title) {
  const placeholder = document.createElement("div");
  placeholder.className = "art-placeholder";
  placeholder.textContent = title || "TRANSDERSAL";
  container.appendChild(placeholder);
}
function statusBadge(game) {
  const badge = document.createElement("span");
  badge.className = `status ${game.status.replace(/[^a-z0-9_-]/g, "-").replaceAll("_", "-")}`;
  badge.textContent = statusLabels[game.status] || "En desarrollo";
  return badge;
}
function createCard(game) {
  const article = document.createElement("article");
  article.className = "game-card";
  const open = () => openGame(game.id);
  article.tabIndex = 0;
  article.setAttribute("role", "button");
  article.setAttribute("aria-label", `Ver detalles de ${game.title}`);
  article.addEventListener("click", open);
  article.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") { event.preventDefault(); open(); }
  });

  const art = document.createElement("div");
  art.className = "game-art";
  if (game.image) {
    const img = document.createElement("img");
    img.src = game.image; img.alt = `Portada de ${game.title}`; img.loading = "lazy";
    img.onerror = () => { img.remove(); addPlaceholder(art, game.shortTitle || game.title); };
    art.appendChild(img);
  } else addPlaceholder(art, game.shortTitle || game.title);
  art.appendChild(statusBadge(game));

  const body = document.createElement("div"); body.className = "card-body";
  const title = document.createElement("h3"); title.textContent = game.title;
  const description = document.createElement("p"); description.textContent = game.description;
  const bottom = document.createElement("div"); bottom.className = "card-bottom";
  const release = document.createElement("span"); release.className = "release-date"; release.textContent = game.release;
  const link = document.createElement("span"); link.className = "details-link"; link.textContent = "Ver ficha ›";
  bottom.append(release, link); body.append(title, description, bottom); article.append(art, body);
  return article;
}
function addText(parent, tag, className, value) {
  const node = document.createElement(tag); if (className) node.className = className;
  node.textContent = value; parent.appendChild(node); return node;
}
function addImage(parent, src, alt, className) {
  const img = document.createElement("img"); img.src = src; img.alt = alt; img.className = className;
  img.onerror = () => img.remove(); parent.appendChild(img); return img;
}
function openGame(id) {
  const game = catalog.find(item => item.id === id); if (!game) return;
  catalogSection.hidden = true; detailSection.hidden = false;
  detailContent.replaceChildren();
  const hero = document.createElement("div"); hero.className = "detail-hero";
  if (game.image) addImage(hero, game.image, `Arte de ${game.title}`, "detail-cover");
  const shade = document.createElement("div"); shade.className = "detail-shade"; hero.appendChild(shade);
  const intro = document.createElement("div"); intro.className = "detail-intro";
  addText(intro, "p", "eyebrow", game.genre);
  addText(intro, "h1", "detail-title", game.title);
  addText(intro, "p", "detail-tagline", game.description);
  const metadata = document.createElement("div"); metadata.className = "detail-meta";
  metadata.append(statusBadge(game));
  if (game.release) addText(metadata, "span", "", game.release);
  intro.appendChild(metadata);
  if (game.url) {
    const download = document.createElement("a"); download.className = "primary-button detail-download";
    download.href = game.url; download.target = "_blank"; download.rel = "noopener noreferrer";
    download.textContent = game.status === "beta"
      ? "Descargar versión de prueba"
      : (["available", "released"].includes(game.status) ? "Descargar juego" : "Ver distribución");
    intro.appendChild(download);
  }
  hero.appendChild(intro); detailContent.appendChild(hero);

  const layout = document.createElement("div"); layout.className = "detail-layout";
  const main = document.createElement("div"); main.className = "detail-main";
  addText(main, "h2", "", "Acerca de este juego");
  addText(main, "p", "detail-description", game.longDescription);
  if (game.gallery.length) {
    addText(main, "h2", "gallery-title", "Imágenes del juego");
    const gallery = document.createElement("div"); gallery.className = "game-gallery";
    game.gallery.forEach((src, index) => addImage(gallery, src, `Captura ${index + 1} de ${game.title}`, "gallery-image"));
    main.appendChild(gallery);
  } else {
    const gallery = document.createElement("div"); gallery.className = "gallery-placeholder";
    gallery.textContent = "Las imágenes del juego se añadirán próximamente."; main.appendChild(gallery);
  }
  const sidebar = document.createElement("aside"); sidebar.className = "detail-sidebar";
  addText(sidebar, "h2", "", "Requisitos del sistema");
  for (const [key, label] of [["minimum", "Mínimos"], ["recommended", "Recomendados"]]) {
    addText(sidebar, "h3", "spec-heading", label);
    const list = document.createElement("dl"); list.className = "spec-list";
    for (const [field, name] of [["os", "Sistema operativo"], ["processor", "Procesador"], ["memory", "Memoria"], ["graphics", "Gráficos"], ["storage", "Almacenamiento"]]) {
      addText(list, "dt", "", name); addText(list, "dd", "", game.requirements[key][field]);
    }
    sidebar.appendChild(list);
  }
  layout.append(main, sidebar); detailContent.appendChild(layout);
  history.replaceState(null, "", `#juego/${encodeURIComponent(id)}`);
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function showCatalog() {
  detailSection.hidden = true; catalogSection.hidden = false;
  history.replaceState(null, "", "#catalogo");
  catalogSection.scrollIntoView({ behavior: "smooth" });
}
document.querySelector("#detail-back").addEventListener("click", showCatalog);
window.addEventListener("popstate", () => {
  const match = location.hash.match(/^#juego\/(.+)$/);
  if (match) openGame(decodeURIComponent(match[1])); else { detailSection.hidden = true; catalogSection.hidden = false; }
});
async function loadCatalog() {
  try {
    const response = await fetch(`catalogo.json?v=${Date.now()}`, { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    const games = Array.isArray(data.games) ? data.games : data.juegos;
    if (!Array.isArray(games) || games.length === 0) {
      grid.replaceChildren(Object.assign(document.createElement("p"), { className: "empty", textContent: "Todavía no hay proyectos en el catálogo." }));
      count.textContent = "0 proyectos"; return;
    }
    catalog = games.map(normalizeGame);
    grid.replaceChildren(...catalog.map(createCard));
    count.textContent = `${catalog.length} proyecto${catalog.length === 1 ? "" : "s"}`;
    const match = location.hash.match(/^#juego\/(.+)$/);
    if (match) openGame(decodeURIComponent(match[1]));
  } catch (error) {
    console.error("No se pudo cargar catalogo.json:", error);
    const notice = document.createElement("p"); notice.className = "empty";
    notice.textContent = "No se pudo cargar el catálogo. Inténtalo de nuevo más tarde.";
    grid.replaceChildren(notice); count.textContent = "Catálogo no disponible";
  }
}
document.querySelector("#year").textContent = new Date().getFullYear();
loadCatalog();

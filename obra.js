/* Our Work page: category tabs, photo grid, click-to-enlarge viewer, before/after slider.
   Photos come from assets/work/projects.js (window.PROJECTS, window.BEFORE_AFTER). */
(() => {
  const projetos = (window.PROJECTS || []).filter((p) => p && p.photo);
  const antesDepois = (window.BEFORE_AFTER || []).filter((p) => p && p.before && p.after);
  const NOMES = { landscaping: "Landscaping", hardscape: "Hardscape", pavers: "Pavers", turf: "Artificial Turf", "outdoor-living": "Outdoor Living", "front-yard": "Front Yards" };
  const esc = (s) => String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ── Gallery ─────────────────────────────────────────── */
  const grade = document.querySelector(".grade-obra");
  const contagem = document.querySelector(".obra-contagem");
  const vazio = document.querySelector(".obra-vazio");
  const filtrosEl = document.querySelector(".filtros");
  const botoes = [...document.querySelectorAll(".filtro")];
  let visiveis = [];

  if (!projetos.length) {
    filtrosEl.hidden = true;
    contagem.hidden = true;
    vazio.hidden = false;
  } else {
    // hide tabs for categories that have no photos yet
    const usadas = new Set(projetos.flatMap((p) => p.categories || []));
    botoes.forEach((b) => { if (b.dataset.cat !== "all" && !usadas.has(b.dataset.cat)) b.hidden = true; });

    // The grid shows the small "thumb" image (if given); the viewer opens the full "photo".
    const item = (p, i) => `
        <button class="obra-item" type="button" data-i="${i}" aria-label="View photo: ${esc(p.title)}">
          <img src="${esc(p.thumb || p.photo)}" alt="${esc(p.title)}${p.area ? ", " + esc(p.area) : ""}" loading="lazy" decoding="async"/>
          <span class="obra-item-info">
            <strong>${esc(p.title)}</strong>
            <span>${esc([p.area, ...(p.categories || []).map((c) => NOMES[c] || c)].filter(Boolean).join(" · "))}</span>
          </span>
        </button>`;
    // Photos are added in batches so the page doesn't load hundreds of images at once
    const LOTE = 24;
    const mais = document.querySelector(".obra-mais");
    let mostrados = 0;
    const contar = () => {
      contagem.textContent = mostrados < visiveis.length
        ? `Showing ${mostrados} of ${visiveis.length} photos`
        : `Showing ${visiveis.length} photo${visiveis.length === 1 ? "" : "s"}`;
      if (mais) mais.hidden = mostrados >= visiveis.length;
    };
    const maisFotos = () => {
      const fim = Math.min(mostrados + LOTE, visiveis.length);
      grade.insertAdjacentHTML("beforeend", visiveis.slice(mostrados, fim).map((p, k) => item(p, mostrados + k)).join(""));
      mostrados = fim;
      contar();
    };
    const mostrar = (cat) => {
      visiveis = cat === "all" ? projetos : projetos.filter((p) => (p.categories || []).includes(cat));
      grade.innerHTML = "";
      mostrados = 0;
      maisFotos();
      botoes.forEach((b) => b.setAttribute("aria-selected", String(b.dataset.cat === cat)));
    };
    botoes.forEach((b) => b.addEventListener("click", () => mostrar(b.dataset.cat)));
    if (mais) mais.addEventListener("click", maisFotos);
    mostrar("all");

    /* ── Click-to-enlarge viewer ─────────────────────── */
    const visor = document.querySelector(".visor");
    const vImg = visor.querySelector(".visor-img");
    const vLeg = visor.querySelector(".visor-legenda");
    let atual = 0;
    const abrir = (i) => {
      atual = (i + visiveis.length) % visiveis.length;
      const p = visiveis[atual];
      vImg.src = p.photo;
      vImg.alt = p.title || "";
      vLeg.textContent = [p.title, p.area].filter(Boolean).join(" · ");
      if (!visor.open) visor.showModal();
    };
    grade.addEventListener("click", (e) => { const b = e.target.closest(".obra-item"); if (b) abrir(+b.dataset.i); });
    visor.querySelector(".visor-fechar").addEventListener("click", () => visor.close());
    visor.querySelector(".visor-seta--ant").addEventListener("click", () => abrir(atual - 1));
    visor.querySelector(".visor-seta--prox").addEventListener("click", () => abrir(atual + 1));
    visor.addEventListener("click", (e) => { if (e.target === visor) visor.close(); });
    visor.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") abrir(atual - 1);
      if (e.key === "ArrowRight") abrir(atual + 1);
    });
  }

  /* ── Before & after slider ───────────────────────────── */
  const secaoAD = document.querySelector("#antes-depois");
  if (antesDepois.length && secaoAD) {
    secaoAD.hidden = false;
    const comp = secaoAD.querySelector(".ad-comparar");
    const range = secaoAD.querySelector(".ad-range");
    const imgA = secaoAD.querySelector(".ad-antes");
    const imgD = secaoAD.querySelector(".ad-depois");
    const nav = secaoAD.querySelector(".ad-nav");
    let k = 0;
    const pos = () => comp.style.setProperty("--pos", range.value + "%");
    const carregar = (i) => {
      k = (i + antesDepois.length) % antesDepois.length;
      const p = antesDepois[k];
      imgA.src = p.before; imgA.alt = `Before: ${p.title || ""}`;
      imgD.src = p.after; imgD.alt = `After: ${p.title || ""}`;
      secaoAD.querySelector(".ad-titulo").textContent = [p.title, p.area].filter(Boolean).join(" · ");
      secaoAD.querySelector(".ad-texto").textContent = p.text || "";
      secaoAD.querySelector(".ad-cont").textContent = `${k + 1} / ${antesDepois.length}`;
      range.value = 50; pos();
    };
    range.addEventListener("input", pos);
    nav.hidden = antesDepois.length < 2;
    secaoAD.querySelectorAll(".ad-btn").forEach((b) => b.addEventListener("click", () => carregar(k + +b.dataset.dir)));
    carregar(0);
  }
})();

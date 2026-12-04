(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const all = (s, c = document) => [...c.querySelectorAll(s)];

  // Borde sutil en la cabecera al hacer scroll
  const header = $(".header");
  if (header) {
    const onScroll = () => header.classList.toggle("is-stuck", scrollY > 8);
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // Menú móvil
  const btn = $("[data-menu]");
  const nav = $("#nav");
  if (btn && nav) {
    btn.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open);
    });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape") { nav.classList.remove("is-open"); btn.setAttribute("aria-expanded", false); }
    });
  }

  // Aparición suave
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -6% 0px" });
    all(".reveal").forEach((el, i) => { el.style.transitionDelay = `${(i % 3) * 60}ms`; io.observe(el); });
  } else {
    all(".reveal").forEach(el => el.classList.add("is-in"));
  }

  // Barra de lectura
  const bar = $("[data-progress]");
  const prose = $("[data-prose]");
  if (bar && prose) {
    const onScroll = () => {
      const r = prose.getBoundingClientRect();
      const pct = Math.min(100, Math.max(0, (-r.top / (r.height - innerHeight * 0.5)) * 100));
      bar.style.width = pct + "%";
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // Buscador de artículos en el navegador (funciona también en la web estática)
  const list = $("[data-filter-list]");
  const input = $("#q");
  if (list && input) {
    const norm = s => (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    const cards = all("[data-search]", list);
    const count = $("[data-filter-count]");
    const empty = $("[data-filter-empty]");
    const apply = () => {
      const q = norm(input.value.trim());
      let shown = 0;
      cards.forEach(c => {
        const ok = !q || norm(c.dataset.search).includes(q);
        c.hidden = !ok;
        if (ok) shown++;
      });
      if (count) { count.hidden = !q; count.textContent = `${shown} resultado${shown === 1 ? "" : "s"} para «${input.value.trim()}»`; }
      if (empty) empty.hidden = !(q && shown === 0);
    };
    const fromUrl = new URLSearchParams(location.search).get("q");
    if (fromUrl && !input.value) input.value = fromUrl;
    input.addEventListener("input", apply);
    input.form && input.form.addEventListener("submit", e => { e.preventDefault(); apply(); });
    apply();
  }

  // Copiar enlace
  all("[data-copy]").forEach(b => b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); }
    catch { window.prompt("Copia el enlace:", b.dataset.copy); return; }
    b.classList.add("is-done");
    setTimeout(() => b.classList.remove("is-done"), 1600);
  }));
})();

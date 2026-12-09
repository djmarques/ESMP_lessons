/* ==========================================================================
   The lessons staged as films. Loaded after app.js. Adapted from fundadores.js of
   the site «Cidadania europeia». Works on every slide with the class "cine"
   (see filme.css). Each lesson (<section class="lesson">) is its own film:

   1. Chapter bar: links between the film's slides of the lesson, plus a play button.
   2. Play: shows the builds and slides by themselves, SECONDS_PER_BUILD seconds
      each, until the last film slide of the lesson. The arrow keys still work.
   ========================================================================== */

const SECONDS_PER_BUILD = 10;

(function filme() {
  const film = [...document.querySelectorAll(".slide.cine")];
  if (!film.length || typeof next !== "function") return;       // next() comes from app.js
  let playing = false;
  let timer = null;

  /* ---------- 1. Chapter bar and time bar on every film slide ---------- */
  for (const slide of film) {
    const body = slide.querySelector(".cine-corpo");
    // Each lesson is its own film: the chapter bar lists only the film slides of this slide's lesson.
    const reel = film.filter((s) => s.closest(".lesson") === slide.closest(".lesson"));
    const links = reel.map((s) => `<a href="#${s.id}">${s.dataset.cap || s.querySelector("h2").textContent}</a>`).join("");
    body.insertAdjacentHTML("afterbegin", `<nav class="capitulos" aria-label="Capítulos do filme">${links}<button type="button" class="tocar"></button></nav>`);
    slide.insertAdjacentHTML("beforeend", '<div class="tempo" aria-hidden="true"></div>');
    slide.querySelector(".tocar").addEventListener("click", () => setPlaying(!playing));
    body.querySelectorAll(".capitulos a").forEach((a, i) => {
      a.classList.toggle("visto", i < reel.indexOf(slide));
      a.toggleAttribute("aria-current", i === reel.indexOf(slide));
    });
  }

  const currentFilmSlide = () => film.find((s) => s.classList.contains("current"));

  /* ---------- 2. Play ---------- */
  function setPlaying(on) {
    playing = on;
    clearTimeout(timer);
    document.body.classList.toggle("a-tocar", on);
    film.forEach((s) => {
      s.querySelector(".tocar").textContent = on ? "❚❚ Pausa" : "▶ Reproduzir";
      s.querySelector(".tempo").style.animation = "none";
    });
    if (on) schedule();
  }

  /** While playing: run the time bar, then show the next build (or the next slide). */
  function schedule() {
    const slide = currentFilmSlide();
    if (!slide) { setPlaying(false); return; }                  // the film is over (or the teacher left it)
    const bar = slide.querySelector(".tempo");
    bar.style.animation = "none";
    void bar.offsetWidth;
    bar.style.animation = `tempo ${SECONDS_PER_BUILD}s linear both`;
    clearTimeout(timer);
    timer = setTimeout(next, SECONDS_PER_BUILD * 1000);
  }

  // app.js records the current build in data-at and the visible slide in the class "current".
  const watcher = new MutationObserver(() => {
    if (playing) schedule();
  });
  for (const slide of film) {
    watcher.observe(slide, { attributes: true, attributeFilter: ["data-at", "class"] });
  }
  setPlaying(false);
})();

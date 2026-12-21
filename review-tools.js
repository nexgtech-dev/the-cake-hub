(() => {
  const gallery = document.querySelector("[data-slider]");
  const controls = document.querySelector(".gallery-controls");
  const slides = Array.from(gallery.querySelectorAll(".media-photo"));
  const pause = controls.querySelector("[data-slider-pause]");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let timer = null;
  function move(direction) {
    const nearest = slides.reduce((best, slide, i) =>
      Math.abs(slide.offsetLeft - slides[0].offsetLeft - gallery.scrollLeft) <
      Math.abs(slides[best].offsetLeft - slides[0].offsetLeft - gallery.scrollLeft) ? i : best, 0);
    const next = slides[(nearest + slides.length + direction) % slides.length];
    gallery.scrollTo({left: next.offsetLeft - slides[0].offsetLeft, behavior: motion.matches ? "instant" : "smooth"});
  }
  function stop() {
    window.clearInterval(timer);
    timer = null;
    pause.setAttribute("aria-pressed", "true");
    pause.textContent = "Play slideshow";
  }
  gallery.classList.add("is-enhanced");
  controls.hidden = false;
  controls.querySelector("[data-slider-prev]").addEventListener("click", () => { stop(); move(-1); });
  controls.querySelector("[data-slider-next]").addEventListener("click", () => { stop(); move(1); });
  pause.addEventListener("click", () => {
    if (timer !== null) { stop(); return; }
    timer = window.setInterval(() => move(1), 4500);
    pause.setAttribute("aria-pressed", "false");
    pause.textContent = "Pause slideshow";
  });
  gallery.addEventListener("focusin", stop);
  gallery.addEventListener("pointerenter", stop);
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });

  const widget = document.querySelector("[data-chat-widget]");
  const toggle = widget.querySelector("[data-chat-toggle]");
  const panel = widget.querySelector("[data-chat-panel]");
  const log = widget.querySelector("[data-chat-log]");
  const answers = Array.from(document.querySelectorAll("[data-guide-answer] p"));
  toggle.hidden = false;
  toggle.addEventListener("click", () => {
    panel.hidden = !panel.hidden;
    toggle.setAttribute("aria-expanded", String(!panel.hidden));
    toggle.textContent = panel.hidden ? "Open enquiry guide" : "Close enquiry guide";
  });
  panel.addEventListener("click", event => {
    const question = event.target.closest("[data-chat-q]");
    if (question) log.textContent = answers[Number(question.dataset.chatQ)].textContent;
  });
})();

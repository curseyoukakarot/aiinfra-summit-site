/* ═══════════════════════════════════════════════════════════════
   FLAGSHIP EVENT TEMPLATE - event extras (page.js covers the shared ones)
   Null-safe: each block runs only when its markup is on the page.
   ═══════════════════════════════════════════════════════════════ */

/* ─────────────── live 3D cube: fetch Three.js only when the band nears view ─────────────── */

const cubeCanvas = document.getElementById("cube-fig");
if (cubeCanvas && "IntersectionObserver" in window) {
  const load = (src) => new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src; s.onload = resolve; s.onerror = reject;
    document.body.appendChild(s);
  });
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    load("js/three.min.js").then(() => load("js/cube-fig.js")).catch(() => {});
  }, { rootMargin: "800px 0px" });
  io.observe(cubeCanvas);
}

/* ─────────────── video popup: nothing is requested until a button is clicked ───────────────
   data-yt="<YouTube id>"                       YouTube embed
   data-video="<file>" data-video-sm="<file>"   self-hosted; -sm is used on phones */

const videoButtons = document.querySelectorAll("[data-yt], [data-video]");
if (videoButtons.length) {
  const box = document.createElement("div");
  box.className = "ev-modal";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.innerHTML = '<button class="ev-modal__close mono" type="button">[ Close ]</button><div class="ev-modal__frame"></div>';
  document.body.appendChild(box);
  const frame = box.querySelector(".ev-modal__frame");
  const closeBtn = box.querySelector(".ev-modal__close");
  let opener = null;
  let behind = [];       // page content switched off while the popup is up
  let pausedLoops = [];  // background videos to resume on close

  const youtube = ({ yt, ytTitle }) => {
    const el = document.createElement("iframe");
    el.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(yt)}?autoplay=1&rel=0&playsinline=1`;
    el.title = ytTitle || "Video";
    el.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    el.allowFullscreen = true;
    return el;
  };
  const selfHosted = ({ video, videoSm, videoPoster, videoTitle }) => {
    const el = document.createElement("video");
    el.controls = true;
    el.playsInline = true;
    if (videoPoster) el.poster = videoPoster;
    el.setAttribute("aria-label", videoTitle || "Video");
    el.src = videoSm && window.matchMedia("(max-width: 820px)").matches ? videoSm : video;
    return el;
  };

  const open = (btn) => {
    opener = btn;
    const data = btn.dataset;
    const media = data.yt ? youtube(data) : selfHosted(data);
    box.setAttribute("aria-label", data.ytTitle || data.videoTitle || "Video");
    frame.replaceChildren(media);
    pausedLoops = [...document.querySelectorAll("video[data-inview-play]")].filter((v) => !v.paused);
    pausedLoops.forEach((v) => v.pause());
    behind = [...document.body.children].filter((el) => el !== box && !el.inert);
    behind.forEach((el) => { el.inert = true; });
    document.body.style.overflow = "hidden";
    box.classList.add("is-open");
    closeBtn.focus();
    if (media.play) media.play().catch(() => {}); // blocked autoplay: the controls are there
  };
  const close = () => {
    const video = frame.querySelector("video");
    if (video) { video.pause(); video.removeAttribute("src"); video.load(); } // stop the download too
    frame.replaceChildren();
    box.classList.remove("is-open");
    document.body.style.overflow = "";
    behind.forEach((el) => { el.inert = false; });
    pausedLoops.forEach((v) => v.play().catch(() => {}));
    if (opener) opener.focus({ preventScroll: true });
  };

  videoButtons.forEach((btn) => btn.addEventListener("click", () => open(btn)));
  closeBtn.addEventListener("click", close);
  box.addEventListener("click", (e) => { if (e.target === box) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && box.classList.contains("is-open")) close(); });
}

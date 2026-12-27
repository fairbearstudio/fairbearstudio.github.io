(function () {
  "use strict";
  var root = document.documentElement;
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var small = matchMedia("(max-width: 820px)").matches ? "-s" : "";
  var tints = { ancient: "229,150,55", medieval: "240,185,90", industrial: "214,128,70", modern: "110,170,230", space: "160,120,240" };
  var titles = { en: "HISTORYTOWERS — Build towers through history", tr: "HISTORYTOWERS — Tarih boyunca kule kur" };

  // language: #tr / #en
  function setLang(l) {
    root.lang = root.dataset.lang = l;
    document.title = titles[l];
    document.querySelectorAll("img[data-shot]").forEach(function (img) {
      img.src = "assets/" + l + "-" + img.dataset.shot + ".webp";
    });
  }
  addEventListener("hashchange", function () {
    var h = location.hash.slice(1);
    if (h === "tr" || h === "en") setLang(h);
  });
  document.querySelectorAll("[data-set]").forEach(function (a) {
    a.addEventListener("click", function (e) {   // switch in place, without jumping
      e.preventDefault();
      history.replaceState(null, "", "#" + a.dataset.set);
      setLang(a.dataset.set);
    });
  });
  setLang(root.dataset.lang);

  // backdrop follows the age on screen
  var layers = {};
  document.querySelectorAll(".bg").forEach(function (el) { layers[el.dataset.bg] = el; });
  function load(era) { layers[era].style.backgroundImage = "url(assets/bg-" + era + small + ".webp)"; }
  var era = "ancient";
  load(era);
  function setEra(next) {
    if (next === era) return;
    era = next;
    load(era);
    for (var k in layers) layers[k].classList.toggle("on", k === era);
    root.style.setProperty("--tint", tints[era]);
    if (playing) playMusic();
  }

  var sections = Array.prototype.slice.call(document.querySelectorAll("[data-era]"));
  var queued = false;
  function frame() {
    queued = false;
    var mid = innerHeight * 0.5, current = sections[0];
    sections.forEach(function (s) { if (s.getBoundingClientRect().top <= mid) current = s; });
    setEra(current.dataset.era);
    if (!still) {
      // gentle parallax: the painting drifts up slowly while the section passes
      var r = current.getBoundingClientRect();
      var p = Math.max(-1, Math.min(1, (mid - (r.top + r.height / 2)) / innerHeight));
      layers[era].style.transform = "translate3d(0," + (-p * 2.5).toFixed(2) + "%,0)";
    }
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);

  // reveal on scroll
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); }
      });
    }, { threshold: 0.15 });
    reveals.forEach(function (el) { seen.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  document.querySelector("[data-go]").addEventListener("click", function () {
    document.getElementById(this.dataset.go).scrollIntoView({ behavior: still ? "auto" : "smooth" });
  });

  // era music, off until asked for
  var button = document.querySelector(".sound"), audio = null, playing = false;
  function playMusic() {
    var src = "assets/music-" + era + ".mp3";
    if (!audio) { audio = new Audio(); audio.loop = true; audio.volume = 0.6; }
    if (audio.getAttribute("src") !== src) audio.src = src;
    audio.play().catch(function () { setPlaying(false); });
  }
  function setPlaying(on) {
    playing = on;
    button.setAttribute("aria-pressed", on);
    if (on) playMusic(); else if (audio) audio.pause();
  }
  button.addEventListener("click", function () { setPlaying(!playing); });
  document.addEventListener("visibilitychange", function () { if (document.hidden && playing) setPlaying(false); });

  if (!still) {
    var box = document.querySelector(".motes");
    for (var i = 0; i < (small ? 10 : 22); i++) {
      var m = document.createElement("i");
      m.style.left = (Math.random() * 100).toFixed(1) + "%";
      m.style.animationDuration = (9 + Math.random() * 10).toFixed(1) + "s";
      m.style.animationDelay = (-Math.random() * 15).toFixed(1) + "s";
      box.appendChild(m);
    }
  }
  queue();
})();

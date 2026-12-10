/* =====================================================
   app.js — Tiago Natale Portfolio (Vanilla JS, zero deps)
   ===================================================== */
(function () {
  "use strict";

  /* -------------------------------------------------
     SVG Icons (replaces Font Awesome CDN)
     ------------------------------------------------- */
  var ICONS = {
    play: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.02-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>',
    loading: '<svg class="icon-spin" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" opacity="0.25"/><path d="M21 12a9 9 0 0 0-9-9"/></svg>',
    volHigh: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    volLow: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>',
    volMute: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>'
  };

  /* -------------------------------------------------
     1. MOBILE NAVIGATION
     ------------------------------------------------- */
  var navToggle = document.querySelector(".nav-toggle");
  var mobileNav = document.getElementById("mobile-nav");

  function setMobileNav(open) {
    if (!navToggle || !mobileNav) return;
    navToggle.classList.toggle("active", open);
    navToggle.setAttribute("aria-expanded", String(open));
    mobileNav.classList.toggle("is-open", open);
  }

  if (navToggle && mobileNav) {
    navToggle.addEventListener("click", function () {
      var isOpen = mobileNav.classList.contains("is-open");
      setMobileNav(!isOpen);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && mobileNav.classList.contains("is-open")) {
        setMobileNav(false);
        navToggle.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 900 && mobileNav.classList.contains("is-open")) {
        setMobileNav(false);
      }
    });
  }

  /* -------------------------------------------------
     2. PROJECT FILTERS
     ------------------------------------------------- */
  var filterBtns = document.querySelectorAll(".filter-btn");
  var allCards = Array.prototype.slice.call(document.querySelectorAll(".track-card"));

  if (filterBtns.length && allCards.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var filter = btn.dataset.filter;
        filterBtns.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });

        allCards.forEach(function (card) {
          var cats = (card.dataset.category || "").split(" ");
          var show = filter === "all" || cats.indexOf(filter) !== -1;
          card.classList.toggle("is-hidden", !show);
        });
      });
    });
  }

  /* -------------------------------------------------
     3. GLOBAL AUDIO PLAYER
     ------------------------------------------------- */
  var gpPlayer = document.getElementById("global-player");
  if (gpPlayer && allCards.length) {
    var gpAudio   = document.getElementById("gp-audio");
    var gpBtnPlay = gpPlayer.querySelector(".gp-btn-play");
    var gpBtnPrev = gpPlayer.querySelector(".gp-btn-prev");
    var gpBtnNext = gpPlayer.querySelector(".gp-btn-next");
    var gpBtnClose = gpPlayer.querySelector(".gp-btn-close");
    var gpFill    = gpPlayer.querySelector(".gp-progress-fill");
    var gpSeek    = gpPlayer.querySelector(".gp-seek");
    var gpTimeCur = gpPlayer.querySelector(".gp-time-cur");
    var gpTimeTot = gpPlayer.querySelector(".gp-time-tot");
    var gpArtEl   = gpPlayer.querySelector(".gp-art");
    var gpArtist  = gpPlayer.querySelector(".gp-artist");
    var gpTitle   = gpPlayer.querySelector(".gp-title");
    var gpVolIn   = gpPlayer.querySelector(".gp-vol-input");
    var gpVolBtn  = gpPlayer.querySelector(".gp-vol-btn");

    var activeCard = null;
    var isSeeking  = false;

    gpAudio.volume = 0.8;

    function pad(n) { return String(Math.floor(n)).padStart(2, "0"); }
    function fmt(s) { return (!isFinite(s) || isNaN(s)) ? "0:00" : Math.floor(s / 60) + ":" + pad(s % 60); }

    function getVisibleCards() {
      var visible = allCards.filter(function (c) { return !c.classList.contains("is-hidden"); });
      return visible.length ? visible : allCards;
    }

    function setPlayIcons(state) {
      var html = state === "loading" ? ICONS.loading
               : state === "playing" ? ICONS.pause
               : ICONS.play;
      if (gpBtnPlay) {
        gpBtnPlay.innerHTML = html;
        gpBtnPlay.setAttribute("aria-label", state === "playing" ? "Pausar" : "Reproducir");
      }
      if (activeCard) {
        var btn = activeCard.querySelector(".card-play-btn");
        if (btn) {
          btn.innerHTML = html;
          var label = (state === "playing" ? "Pausar " : "Reproducir ") +
            activeCard.dataset.artist + " - " + activeCard.dataset.title;
          btn.setAttribute("aria-label", label);
        }
      }
    }

    function updateVolIcon(vol) {
      if (!gpVolBtn) return;
      gpVolBtn.innerHTML = vol === 0 ? ICONS.volMute : vol < 0.5 ? ICONS.volLow : ICONS.volHigh;
      gpVolBtn.setAttribute("aria-label", vol === 0 ? "Activar sonido" : "Silenciar");
    }

    function deactivateCard(card) {
      card.classList.remove("is-playing", "is-loading");
      var btn = card.querySelector(".card-play-btn");
      if (btn) {
        btn.innerHTML = ICONS.play;
        btn.setAttribute("aria-label", "Reproducir " + card.dataset.artist + " - " + card.dataset.title);
      }
    }

    function activateCard(card) {
      card.classList.remove("is-loading");
      card.classList.add("is-playing");
    }

    function updateMediaSession(card) {
      if (!("mediaSession" in navigator)) return;
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: card.dataset.title,
          artist: card.dataset.artist,
          album: "Tiago Natale — Portfolio",
          artwork: [{ src: card.dataset.img, sizes: "640x640", type: "image/webp" }]
        });
      } catch (e) {}
    }

    function loadAndPlay(card) {
      if (!card) return;
      if (activeCard && activeCard !== card) deactivateCard(activeCard);

      var src    = card.dataset.src;
      var artist = card.dataset.artist;
      var title  = card.dataset.title;
      var img    = card.dataset.img;

      if (activeCard !== card) {
        gpAudio.src = src;
        gpArtEl.style.backgroundImage = "url('" + img + "')";
        gpArtist.textContent = artist;
        gpTitle.textContent  = title;
        gpFill.style.width   = "0%";
        gpSeek.value         = 0;
        gpTimeCur.textContent = "0:00";
        gpTimeTot.textContent = "Cargando...";
        activeCard = card;
        updateMediaSession(card);
      }

      card.classList.add("is-loading");
      gpPlayer.classList.add("gp-visible", "is-loading");
      document.body.classList.add("has-player");
      setPlayIcons("loading");

      var playPromise = gpAudio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(function () {
            gpPlayer.classList.remove("is-loading");
            activateCard(card);
            setPlayIcons("playing");
          })
          .catch(function () {
            gpPlayer.classList.remove("is-loading");
            deactivateCard(card);
            setPlayIcons("paused");
            gpTimeTot.textContent = "Error al cargar";
          });
      }
    }

    function pauseCurrent() {
      gpAudio.pause();
      gpPlayer.classList.remove("is-loading");
      if (activeCard) deactivateCard(activeCard);
      setPlayIcons("paused");
    }

    function stepTrack(delta) {
      var list = getVisibleCards();
      if (!list.length) return;
      var idx = activeCard ? list.indexOf(activeCard) : -1;
      var nextIdx = idx === -1 ? 0 : (idx + delta + list.length) % list.length;
      loadAndPlay(list[nextIdx]);
    }

    function closePlayer() {
      pauseCurrent();
      gpAudio.removeAttribute("src");
      gpAudio.load();
      activeCard = null;
      gpPlayer.classList.remove("gp-visible");
      document.body.classList.remove("has-player");
    }

    allCards.forEach(function (card) {
      card.addEventListener("click", function () {
        if (activeCard === card && !gpAudio.paused) {
          pauseCurrent();
        } else {
          loadAndPlay(card);
        }
      });
    });

    if (gpBtnPlay) {
      gpBtnPlay.addEventListener("click", function () {
        if (!activeCard) {
          loadAndPlay(getVisibleCards()[0]);
          return;
        }
        if (!gpAudio.paused) pauseCurrent();
        else loadAndPlay(activeCard);
      });
    }

    if (gpBtnPrev) gpBtnPrev.addEventListener("click", function () { stepTrack(-1); });
    if (gpBtnNext) gpBtnNext.addEventListener("click", function () { stepTrack(1); });
    if (gpBtnClose) gpBtnClose.addEventListener("click", closePlayer);

    /* Seek */
    gpSeek.addEventListener("pointerdown", function () { isSeeking = true; });
    gpSeek.addEventListener("pointerup", function () { isSeeking = false; });
    gpSeek.addEventListener("change", function () { isSeeking = false; });
    gpSeek.addEventListener("input", function () {
      if (!gpAudio.duration) return;
      var pct = parseFloat(gpSeek.value);
      gpFill.style.width = pct + "%";
      gpAudio.currentTime = (pct / 100) * gpAudio.duration;
      gpTimeCur.textContent = fmt(gpAudio.currentTime);
    });

    /* Audio events */
    gpAudio.addEventListener("timeupdate", function () {
      if (isSeeking || !gpAudio.duration) return;
      var pct = (gpAudio.currentTime / gpAudio.duration) * 100;
      gpFill.style.width = pct + "%";
      gpSeek.value = pct;
      gpTimeCur.textContent = fmt(gpAudio.currentTime);
    });

    gpAudio.addEventListener("waiting", function () {
      gpPlayer.classList.add("is-loading");
      setPlayIcons("loading");
    });

    gpAudio.addEventListener("playing", function () {
      gpPlayer.classList.remove("is-loading");
      if (activeCard) activateCard(activeCard);
      setPlayIcons("playing");
    });

    gpAudio.addEventListener("error", function () {
      gpPlayer.classList.remove("is-loading");
      if (activeCard) deactivateCard(activeCard);
      setPlayIcons("paused");
      gpTimeTot.textContent = "Error";
    });

    gpAudio.addEventListener("loadedmetadata", function () {
      gpTimeTot.textContent = fmt(gpAudio.duration);
    });

    gpAudio.addEventListener("ended", function () {
      stepTrack(1);
    });

    /* Volume */
    if (gpVolIn) {
      gpVolIn.addEventListener("input", function () {
        gpAudio.volume = parseFloat(gpVolIn.value);
        updateVolIcon(gpAudio.volume);
      });
    }

    if (gpVolBtn) {
      gpVolBtn.addEventListener("click", function () {
        if (gpAudio.volume > 0) {
          gpAudio._prevVol = gpAudio.volume;
          gpAudio.volume = 0;
          if (gpVolIn) gpVolIn.value = 0;
        } else {
          gpAudio.volume = gpAudio._prevVol !== undefined ? gpAudio._prevVol : 0.8;
          if (gpVolIn) gpVolIn.value = gpAudio.volume;
        }
        updateVolIcon(gpAudio.volume);
      });
    }

    /* Keyboard shortcut: Space to toggle play/pause */
    document.addEventListener("keydown", function (e) {
      if (e.code !== "Space" || !activeCard) return;
      var tag = (document.activeElement && document.activeElement.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || tag === "BUTTON" || tag === "A") return;
      e.preventDefault();
      if (!gpAudio.paused) pauseCurrent();
      else loadAndPlay(activeCard);
    });

    /* MediaSession controls */
    if ("mediaSession" in navigator) {
      try {
        navigator.mediaSession.setActionHandler("play", function () { if (activeCard) loadAndPlay(activeCard); });
        navigator.mediaSession.setActionHandler("pause", pauseCurrent);
        navigator.mediaSession.setActionHandler("previoustrack", function () { stepTrack(-1); });
        navigator.mediaSession.setActionHandler("nexttrack", function () { stepTrack(1); });
      } catch (e) {}
    }
  }

  /* -------------------------------------------------
     4. CONTACT PAGE: COPY EMAIL + BRIEF FORM
     ------------------------------------------------- */
  var copyBtn = document.getElementById("copy-email-btn");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var email = copyBtn.dataset.email || "ogait2003@gmail.com";
      var label = copyBtn.querySelector("span");
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(function () {
          if (label) label.textContent = "¡Copiado!";
          setTimeout(function () { if (label) label.textContent = "Copiar email"; }, 2000);
        });
      }
    });
  }

  var contactForm = document.getElementById("contact-form");
  if (contactForm) {
    var statusEl = document.getElementById("form-status");
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var name    = (contactForm.elements["name"].value || "").trim();
      var email   = (contactForm.elements["email"].value || "").trim();
      var service = (contactForm.elements["service"].value || "").trim();
      var tracks  = (contactForm.elements["tracks"].value || "").trim();
      var demo    = (contactForm.elements["demo"].value || "").trim();
      var message = (contactForm.elements["message"].value || "").trim();

      var subject = "Consulta " + service + " — " + name;
      var body = [
        "Hola Tiago,",
        "",
        "Nombre / Proyecto: " + name,
        "Email de contacto: " + email,
        "Servicio: " + service,
        tracks ? "Cantidad de temas: " + tracks : "",
        demo ? "Link a demo / referencia: " + demo : "",
        "",
        "Mensaje:",
        message
      ].filter(function (line, i, arr) {
        return line !== "" || (i > 0 && arr[i - 1] !== "");
      }).join("\n");

      var mailtoUrl = "mailto:ogait2003@gmail.com?subject=" +
        encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);

      window.location.href = mailtoUrl;

      if (statusEl) {
        statusEl.textContent = "Se abrió tu cliente de correo con la consulta lista. Si no se abrió, escribí a ogait2003@gmail.com.";
        statusEl.hidden = false;
      }
    });
  }
})();

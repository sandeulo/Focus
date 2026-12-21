// Focus : agrandit la vidéo principale sur tout l'onglet.
// Injecté à chaque clic sur l'icône ; la valeur finale est renvoyée au background
// (true = agrandi, false = restauré, null = aucune vidéo trouvée).
//
// Méthode : le lecteur est placé dans la « couche supérieure » du navigateur
// (API popover), qui passe toujours au-dessus de toute la page, quels que soient
// les z-index, transformations ou réorganisations du site. Le reste de la page
// n'est pas modifié. Si le navigateur ne le permet pas, on revient à l'ancienne
// méthode (masquer tout le reste de la page).
(() => {
  const VERSION = chrome.runtime.getManifest().version;
  const old = window.__focus;
  if (old) {
    if (old.v === VERSION) return old.toggle();
    // Une ancienne version est restée dans cet onglet après une mise à jour de l'extension :
    // on l'arrête proprement et la nouvelle prend sa place.
    let r = null;
    try { r = old.toggle(); if (r === true) old.toggle(); } catch (_) {}
    window.__focus = null;
    if (r === false) return false; // elle était active : ce clic voulait l'éteindre
  }

  const IGNORE_TAGS = new Set(["SCRIPT", "STYLE", "LINK", "META", "NOSCRIPT", "TEMPLATE", "BASE", "TITLE", "HEAD"]);

  // state = { levels: [{ target, inner, hide, doc, topLayer, addedPopover }], video, saved: Map, observer }
  // Un niveau par document : la page, puis chaque iframe même-origine traversée.
  let state = null;
  let timer = null;

  // ---------- DOM ----------
  const up = (el) => el.parentElement || el.getRootNode()?.host || null;           // même document
  const upAll = (el) => up(el) || el.ownerDocument?.defaultView?.frameElement || null; // traverse les iframes
  const siblingsOf = (el) => {
    const list = el.parentElement ? el.parentElement.children : el.getRootNode()?.children;
    return list ? Array.from(list).filter((s) => s !== el) : [];
  };
  const styleOf = (el) => el.ownerDocument.defaultView.getComputedStyle(el);

  function area(el) {
    const r = el.getBoundingClientRect();
    if (r.width < 80 || r.height < 60) return 0;
    const cs = styleOf(el);
    if (cs.display === "none" || cs.visibility === "hidden" || +cs.opacity === 0) return 0;
    return r.width * r.height;
  }

  function onScreen(el) {
    const r = el.getBoundingClientRect(), w = el.ownerDocument.defaultView;
    return r.bottom > 0 && r.right > 0 && r.top < w.innerHeight && r.left < w.innerWidth;
  }

  function overlap(a, b) {
    const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    return w > 0 && h > 0 ? w * h : 0;
  }

  // Iframes (de la page vers l'intérieur) qui contiennent l'élément.
  function framesOf(el) {
    const frames = [];
    for (let w = el.ownerDocument.defaultView; w && w.frameElement; w = w.frameElement.ownerDocument.defaultView) {
      frames.unshift(w.frameElement);
    }
    return frames;
  }

  // Iframe d'un autre site qui ressemble à un lecteur vidéo (pas une pub, un bandeau cookies, des commentaires...).
  const PLAYER_URL = /embed|player|video|youtu\.be|streamable\.com\/[eo]\//i;
  function looksLikePlayer(f) {
    const allow = f.getAttribute("allow") || "";
    if (f.hasAttribute("allowfullscreen") || f.hasAttribute("webkitallowfullscreen") ||
      /fullscreen|encrypted-media|picture-in-picture/.test(allow)) return true;
    try {
      const u = new URL(f.src, location.href);
      return PLAYER_URL.test(u.hostname + u.pathname); // on ignore ?query (bandeaux cookies, pubs...)
    } catch (_) { return false; }
  }

  // Toutes les vidéos et iframes-lecteurs : page, shadow DOM ouverts, iframes même-origine.
  function collect(root, out) {
    for (const el of root.querySelectorAll("*")) {
      if (el.tagName === "VIDEO") out.push({ el, isVideo: true });
      else if (el.tagName === "IFRAME") {
        let doc = null;
        try { doc = el.contentDocument; } catch (_) {}
        if (doc && doc.documentElement) collect(doc, out);
        else if (looksLikePlayer(el)) out.push({ el, isVideo: false });
      }
      if (el.shadowRoot) collect(el.shadowRoot, out);
    }
    return out;
  }

  function pickBest() {
    let best = null, bestScore = 0;
    for (const c of collect(document, [])) {
      c.frames = framesOf(c.el);
      if (c.frames.some((f) => !area(f))) continue; // dans une iframe invisible
      let score = area(c.el);
      if (!score) continue;
      if (![...c.frames, c.el].every(onScreen)) score *= 0.2; // hors de l'écran (aperçus, pubs cachées...)
      if (!c.isVideo) score *= 0.7;
      else {
        if (!c.el.paused) score *= 3;
        if (c.el.readyState > 0) score *= 1.5;
        if (c.el.duration > 0) score *= 1.2;
        if (!c.el.muted) score *= 1.5; // les pubs tournent souvent en muet
      }
      if (score > bestScore) { bestScore = score; best = c; }
    }
    return best;
  }

  // Remonte de la vidéo jusqu'à son lecteur (conteneur de même taille, avec les contrôles du site).
  function playerContainer(video) {
    const a = area(video) || 1;
    const doc = video.ownerDocument;
    const vr = video.getBoundingClientRect();
    let el = video;
    for (let p = up(el); p && p !== doc.body && p !== doc.documentElement; p = up(p)) {
      const r = p.getBoundingClientRect();
      if (r.width * r.height > a * 1.3) break;
      // Le parent contient aussi un vrai morceau de page à côté de la vidéo (infos de la chaîne,
      // colonne, bannière…) : ce n'est plus le lecteur, c'est la mise en page du site.
      if (siblingsOf(el).some((s) => isBeside(s, vr, 60))) break;
      el = p;
    }
    return el;
  }

  // Élément dans le flux de la page, posé à côté de la vidéo et pas par-dessus
  // (les contrôles du lecteur, eux, sont en position absolue par-dessus la vidéo).
  function isBeside(s, vr, minSize = 0) {
    if (IGNORE_TAGS.has(s.tagName)) return false;
    const cs = styleOf(s);
    if (cs.display === "none" || cs.visibility === "hidden" || cs.position === "absolute" || cs.position === "fixed") return false;
    const r = s.getBoundingClientRect();
    if (r.width * r.height === 0 || r.width < minSize || r.height < minSize) return false;
    return overlap(r, vr) < r.width * r.height * 0.5;
  }

  // Dans le lecteur, les éléments posés à côté de la vidéo (barre d'actions, titre...)
  // seraient déplacés quand la vidéo est agrandie : on les masque.
  function besideVideo(video, target, inner) {
    const vr = video.getBoundingClientRect();
    const out = [];
    for (const el of inner) {
      if (el === target) continue;
      for (const s of siblingsOf(el)) if (isBeside(s, vr)) out.push(s);
    }
    return out;
  }

  // ---------- styles inline (marchent aussi dans les shadow DOM) ----------
  function css(el, props) {
    if (!state.saved.has(el)) state.saved.set(el, el.getAttribute("style"));
    for (const [k, v] of Object.entries(props)) el.style.setProperty(k, v, "important");
  }

  const FULL = {
    position: "fixed", inset: "0", top: "0", left: "0", right: "auto", bottom: "auto",
    width: "100vw", height: "100vh", "min-width": "0", "min-height": "0",
    "max-width": "none", "max-height": "none", margin: "0", padding: "0",
    border: "none", "border-radius": "0", transform: "none", translate: "none", scale: "none", rotate: "none",
    "z-index": "2147483647", background: "#000", visibility: "visible", opacity: "1",
    "box-sizing": "border-box", "aspect-ratio": "auto", overflow: "hidden",
    outline: "none", // pas de contour blanc (style par défaut du navigateur / contour de focus)
  };
  const FILL = {
    position: "absolute", top: "0", left: "0", right: "auto", bottom: "auto",
    width: "100%", height: "100%", "min-width": "0", "min-height": "0",
    "max-width": "none", "max-height": "none", margin: "0", padding: "0",
    transform: "none", translate: "none", scale: "none", rotate: "none",
    visibility: "visible", opacity: "1", "box-sizing": "border-box", "aspect-ratio": "auto",
    "background-color": "#000", outline: "none",
  };
  const HIDDEN = { visibility: "hidden", opacity: "0" };
  // Ancienne méthode seulement : les ancêtres ne doivent pas piéger le lecteur.
  const NEUTRAL = {
    transform: "none", translate: "none", scale: "none", rotate: "none", filter: "none",
    perspective: "none", contain: "none", "backdrop-filter": "none", "clip-path": "none",
    "will-change": "auto", overflow: "visible", visibility: "visible", opacity: "1",
    isolation: "auto", "mix-blend-mode": "normal", "z-index": "auto",
  };

  // Place l'élément dans la couche supérieure du navigateur. false si impossible.
  function toTopLayer(l) {
    const el = l.target;
    if (typeof el.showPopover !== "function") return false;
    try {
      if (!el.hasAttribute("popover")) { el.setAttribute("popover", "manual"); l.addedPopover = true; }
      if (!el.matches(":popover-open")) el.showPopover();
      return el.matches(":popover-open");
    } catch (_) {
      return false;
    }
  }

  function applyAll() {
    for (const l of state.levels) {
      const { target, inner, hide, doc } = l;
      css(target, { ...FULL, color: l.color }); // le navigateur impose sinon sa couleur de texte par défaut
      if (l.topLayer !== false) l.topLayer = toTopLayer(l);
      for (const el of inner) css(el, el.tagName === "VIDEO" ? { ...FILL, "object-fit": "contain" } : FILL);
      if (target.tagName === "VIDEO") css(target, { "object-fit": "contain" });
      for (const el of hide) css(el, HIDDEN);

      if (!l.topLayer) {
        // Ancienne méthode : on masque tout ce qui n'est pas le lecteur.
        let el = target;
        for (let p = up(el); p; el = p, p = up(p)) {
          css(p, NEUTRAL);
          for (const s of siblingsOf(el)) if (!IGNORE_TAGS.has(s.tagName)) css(s, HIDDEN);
        }
      }
      css(doc.documentElement, { overflow: "hidden" });
      if (doc.body) css(doc.body, { overflow: "hidden" });
    }
  }

  // Prévient les lecteurs que la taille a changé, juste APRÈS l'affichage : le changement
  // est visible tout de suite, le site recalcule ensuite ses contrôles.
  function fireResize(levels) {
    const wins = new Set([window, ...levels.map((l) => l.doc.defaultView)]);
    let done = false;
    const fire = () => {
      if (done) return;
      done = true;
      for (const w of wins) try { w.dispatchEvent(new Event("resize")); } catch (_) {}
    };
    requestAnimationFrame(() => setTimeout(fire));
    setTimeout(fire, 100); // onglet en arrière-plan : pas d'affichage, on n'attend pas
  }

  // ---------- curseur masqué après 2 s sans bouger ----------
  const IDLE_MS = 2000;
  const IDLE_CSS = "[data-focus-idle], [data-focus-idle] * { cursor: none !important; }";
  const ACTIVITY = ["pointermove", "pointerdown", "keydown", "wheel"];

  function idleSetup() {
    const s = state;
    s.idleStyles = [];
    s.idleWins = [...new Set(s.levels.map((l) => l.doc.defaultView))];
    for (const l of s.levels) {
      const root = l.target.getRootNode();
      const host = root.nodeType === 11 ? root : root.head || root.documentElement; // document ou shadow DOM
      const st = (l.doc || document).createElement("style");
      st.textContent = IDLE_CSS;
      host.appendChild(st);
      s.idleStyles.push(st);
    }
    const setIdle = (on) => {
      for (const l of s.levels) {
        if (on) l.target.setAttribute("data-focus-idle", "");
        else l.target.removeAttribute("data-focus-idle");
      }
    };
    s.onActivity = () => {
      if (state !== s) return;
      setIdle(false);
      clearTimeout(s.idleTimer);
      s.idleTimer = setTimeout(() => state === s && setIdle(true), IDLE_MS);
    };
    s.setIdle = setIdle;
    for (const w of s.idleWins) for (const e of ACTIVITY) w.addEventListener(e, s.onActivity, { capture: true, passive: true });
    s.onActivity();
  }

  function idleTeardown(s) {
    clearTimeout(s.idleTimer);
    for (const w of s.idleWins || []) for (const e of ACTIVITY) try { w.removeEventListener(e, s.onActivity, { capture: true }); } catch (_) {}
    for (const st of s.idleStyles || []) st.remove();
    if (s.setIdle) s.setIdle(false);
  }

  // ---------- on / off ----------
  function setup(best) {
    const levels = best.frames.map((f) => ({ target: f, inner: [], hide: [], doc: f.ownerDocument }));
    const doc = best.el.ownerDocument;
    if (best.isVideo) {
      const target = playerContainer(best.el);
      const inner = [];
      for (let el = best.el; el && el !== target; el = up(el)) inner.push(el);
      levels.push({ target, inner, hide: besideVideo(best.el, target, [...inner, target]), doc });
    } else {
      levels.push({ target: best.el, inner: [], hide: [], doc });
    }

    for (const l of levels) l.color = styleOf(l.target).color;
    state = { levels, video: best.isVideo ? best.el : null, saved: new Map() };
    applyAll();

    // Les sites réécrivent souvent leurs styles (ex. YouTube recalcule la taille de sa vidéo) :
    // on réapplique tout de suite, avant l'affichage, pour éviter une image de travers.
    // Garde-fou : si un site se bat avec nous en boucle, on ralentit (au plus toutes les 50 ms).
    let burst = 0, since = 0, pending = false;
    const reapply = () => { if (state) { state.observer.takeRecords(); applyAll(); state.observer.takeRecords(); } };
    state.observer = new MutationObserver(() => {
      const now = performance.now();
      if (now - since > 100) { since = now; burst = 0; }
      if (burst++ < 20) return reapply();
      if (pending) return;
      pending = true;
      setTimeout(() => { pending = false; reapply(); }, 50);
    });
    for (const l of levels) {
      for (const el of [l.target, ...l.inner, ...l.hide]) {
        state.observer.observe(el, { attributes: true, attributeFilter: ["style", "popover", "class"] });
      }
      if (!l.topLayer) {
        for (let p = up(l.target); p; p = up(p)) {
          state.observer.observe(p, { attributes: true, attributeFilter: ["style", "class"], childList: true });
        }
      }
    }
    idleSetup();
    fireResize(levels);
  }

  function teardown() {
    const s = state;
    state = null;
    s.observer.disconnect();
    idleTeardown(s);
    for (const l of s.levels) {
      try { if (l.target.matches(":popover-open")) l.target.hidePopover(); } catch (_) {}
      if (l.addedPopover) l.target.removeAttribute("popover");
    }
    for (const [el, style] of s.saved) {
      if (style === null) el.removeAttribute("style");
      else el.setAttribute("style", style);
    }
    fireResize(s.levels);
  }

  // La vidéo est-elle toujours à l'intérieur de tout ce qu'on a agrandi ?
  function stillInPlace() {
    const deepest = state.video || state.levels[state.levels.length - 1].target;
    if (!deepest.isConnected) return false;
    const chain = new Set();
    for (let e = deepest; e; e = upAll(e)) chain.add(e);
    return state.levels.every((l) => l.target.isConnected && chain.has(l.target));
  }

  // Le site a déplacé ou remplacé la vidéo (redimensionnement, vidéo suivante...) : on suit.
  function watch() {
    if (!state) return;
    if (stillInPlace()) {
      // Le site a pu sortir le lecteur de la couche supérieure (ex. fermeture d'un popover) : on le remet.
      if (state.levels.some((l) => l.topLayer && !l.target.matches(":popover-open"))) applyAll();
      return;
    }
    const v = state.video;
    teardown();
    const best = v && v.isConnected ? { el: v, isVideo: true, frames: framesOf(v) } : pickBest();
    if (best) setup(best);
    else {
      clearInterval(timer);
      try { chrome.runtime.sendMessage("focus-off")?.catch?.(() => {}); } catch (_) {}
    }
  }

  function start() {
    const best = pickBest();
    if (!best) return null;
    setup(best);
    timer = setInterval(watch, 500);
    return true;
  }

  function stop() {
    if (!state) return false;
    clearInterval(timer);
    teardown();
    return false;
  }

  window.__focus = { v: VERSION, toggle: () => (state ? stop() : start()) };
  return window.__focus.toggle();
})();

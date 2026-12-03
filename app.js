/* Chispali — on-device talking AAC board with Chispi, a listening helper.
   All data lives in this browser's localStorage. Nothing is sent anywhere
   (unless an adult turns on the optional AI hook in Adult mode). */
(function () {
  "use strict";
  const V = window.TB_VOCAB, BRAIN = window.TB_BRAIN;
  const KEY = "chispali:v1";
  const APP_VERSION = "0.13.0";
  const CTX = window.TB_CTX, VOICE = window.TB_VOICE;
  const T = k => window.TB_I18N.t(k);
  const $ = (s, r = document) => r.querySelector(s);

  // ---------- tiny DOM helper ----------
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "style") el.style.cssText = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (k === "html") el.innerHTML = v;
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false)
      el.appendChild(typeof kid === "string" || typeof kid === "number" ? document.createTextNode(String(kid)) : kid);
    return el;
  }
  const add = (el, ...k) => k.flat().forEach(x => { if (x != null && x !== false) el.appendChild(typeof x === "string" ? document.createTextNode(x) : x); });
  const COLORS = ["#2c5d78", "#7a3fa0", "#b5532a", "#2f7d4f", "#a3324f", "#3d4fb0", "#8a6a12", "#0f7d86"];
  const colorFor = n => { let x = 0; for (const ch of String(n)) x = (x * 31 + ch.charCodeAt(0)) >>> 0; return COLORS[x % COLORS.length]; };
  const avatar = (p, cls) => p.photo ? h("img", { class: cls, src: p.photo, alt: "" }) : h("div", { class: cls, style: "background:" + colorFor(p.name) + ";color:#fff" }, (p.name || "?")[0].toUpperCase());
  const esc = s => String(s == null ? "" : s);

  // ---------- storage ----------
  function blankProfile(name) {
    return {
      id: "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name: name || "Friend", photo: "", level: 2, lang: "en",
      voiceURI: "", rate: VOICE.NATURAL.rate, pitch: VOICE.NATURAL.pitch, voiceOn: true, voiceVer: 2, place: "", placeDay: "", placeCounts: {}, recent: [], schedule: JSON.parse(JSON.stringify(CTX.DEFAULT_SCHEDULE)), strip: false, greet: true, chime: true, celebrate: true,
      hidden: [], custom: [], edits: {}, counts: {}, log: [], created: Date.now(), levelHintDismissed: 0,
      typeOn: true, kb: "abc", typeSound: "name", speakWords: true, scan: false, typed: {}, bigram: {}, qa: {},
      age: "", grade: "", comm: "", reading: "", tapSize: "large", biggerTargets: false,
      hiContrast: false, bigSymbols: false, volume: 1, calmColors: false, reduceMotion: false,
      favoritesText: "", knownWords: "", goals: [], bilingual: false, setupDone: false, stripMax: 0
    };
  }
  let S = load();
  function ensure(p) {
    const oldVer = p.voiceVer || 0, d = blankProfile(p.name); Object.keys(d).forEach(k => { if (p[k] === undefined) p[k] = d[k]; });
    // v0.13: old robotic defaults (0.9 speed, 1.1 pitch) become the natural delivery once
    if (oldVer < 2) { if (p.rate === 0.9 && p.pitch === 1.1) { p.rate = VOICE.NATURAL.rate; p.pitch = VOICE.NATURAL.pitch; } p.voiceVer = 2; }
    return p;
  }
  S.profiles.forEach(ensure);
  S.ai = Object.assign({ enabled: false, endpoint: "", model: "gpt-4o-mini", key: "", hints: false }, S.ai || {});
  if (!S.uiLang) S.uiLang = "en";
  window.TB_I18N.set(S.uiLang);
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && s.profiles) return s; } catch (e) {}
    return { profiles: [], current: null, uiLang: "en", ai: { enabled: false, endpoint: "", model: "gpt-4o-mini", key: "" } };
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); }
    catch (e) { toast(T("storageFull")); }
  }
  const P = () => S.profiles.find(p => p.id === S.current) || null;
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

  function setUiLang(lang) {
    window.TB_I18N.set(lang);
    S.uiLang = window.TB_I18N.lang;
    save();
    if ($("#setup")) renderSetup(P());
    else if ($("#adm")) renderAdmin(admTab);
    else if (!S.profiles.length) renderWelcome();
    else if ($(".tiles") && !$("#grid")) renderPicker();
  }
  function langToggle() {
    const cur = window.TB_I18N.lang;
    return h("div", { class: "lang-toggle", "aria-label": T("uiLang") },
      h("button", { class: "lt" + (cur === "en" ? " on" : ""), onclick: () => setUiLang("en") }, "EN"),
      h("button", { class: "lt" + (cur === "es" ? " on" : ""), onclick: () => setUiLang("es") }, "ES"));
  }
  const FAV_E = { car:"🚗", cars:"🚗", carro:"🚗", cookie:"🍪", cookies:"🍪", galletas:"🍪", galleta:"🍪", takis:"🌶️", pizza:"🍕", music:"🎵", musica:"🎵", book:"📖", libro:"📖", ipad:"📱", ball:"⚽", pelota:"⚽", soccer:"⚽", dog:"🐶", perro:"🐶", cat:"🐱", gato:"🐱", water:"💧", agua:"💧", juice:"🧃", jugo:"🧃", chips:"🍟", movie:"🎬", swim:"🏊", park:"🛝", parque:"🛝", lego:"🧱", dino:"🦕", dinosaur:"🦕", train:"🚂", bus:"🚌", bike:"🚲", bicicleta:"🚲", game:"🎮", tablet:"📱", grape:"🍇", grapes:"🍇", uvas:"🍇", apple:"🍎", manzana:"🍎", orange:"🍊", oranges:"🍊", naranjas:"🍊", strawberry:"🍓", strawberries:"🍓", fresas:"🍓", banana:"🍌", platano:"🍌", candy:"🍬", dulce:"🍬", chocolate:"🍫", milk:"🥛", leche:"🥛", hello:"👋", hi:"👋", hola:"👋", bye:"👋", goodbye:"👋", adios:"👋" };
  function parseList(s) { return String(s || "").split(/[,;]+/).map(x => x.trim()).filter(Boolean); }
  function matchButton(p, word) {
    const w = String(word || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    return allButtons(p).find(b => [b.id, b.en, b.es, b.label].some(x => String(x || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") === w));
  }
  function syncFavorites(p) {
    const parts = parseList(p.favoritesText);
    p.favList = parts;
    const keep = new Set();
    parts.forEach(word => {
      if (matchButton(p, word)) return;
      const existing = (p.custom || []).find(c => c.fromFav && (c.en || "").toLowerCase() === word.toLowerCase());
      if (existing) { keep.add(existing.id); return; }
      if ((p.custom || []).length >= 10) return;
      const id = "fav_" + word.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 16) + Date.now().toString(36).slice(-3);
      p.custom.push({ id, en: word, es: word, e: FAV_E[word.toLowerCase()] || "⭐", cat: "noun", lvl: 1, fromFav: true });
      keep.add(id);
    });
    p.custom = (p.custom || []).filter(c => !c.fromFav || keep.has(c.id));
  }
  function syncGreetings(p) {
    const want = (p.goals || []).includes("greetings");
    const has = (p.custom || []).some(c => c.fromGoal === "greet");
    if (want && !has && (p.custom || []).length < 9) {
      p.custom.push({ id: "g_hello", en: "hello", es: "hola", e: "👋", cat: "social", lvl: 1, fromGoal: "greet" });
      p.custom.push({ id: "g_bye", en: "goodbye", es: "adiós", e: "👋", cat: "social", lvl: 1, fromGoal: "greet" });
    }
    if (!want) p.custom = (p.custom || []).filter(c => c.fromGoal !== "greet");
  }
  function applyComm(p, comm) {
    p.comm = comm || "";
    if (comm === "pre") { p.level = 1; p.strip = false; p.stripMax = 1; p.typeOn = false; if (!p.reading) p.reading = "pictures"; p.biggerTargets = true; }
    else if (comm === "words") { p.level = 1; p.strip = false; p.stripMax = 1; if (!p.reading) p.reading = "some"; }
    else if (comm === "phrases") { p.level = 2; p.strip = true; p.stripMax = 3; }
    else if (comm === "sentences") { p.level = 3; p.strip = true; p.stripMax = 8; p.typeOn = true; }
  }
  function favIds(p) {
    const ids = [];
    parseList(p.favoritesText).forEach(w => { const b = matchButton(p, w); if (b) ids.push(b.id); });
    (p.custom || []).forEach(c => { if (c.fromFav) ids.push(c.id); });
    return ids;
  }
  function knownIds(p) {
    const ids = [];
    parseList(p.knownWords).forEach(w => { const b = matchButton(p, w); if (b) ids.push(b.id); });
    return ids;
  }
  function homePageFor(p) {
    if ((p.goals || []).includes("requesting")) return "fav";
    return "fav";
  }
  function adaptClass(p) {
    const c = [];
    if (p.tapSize === "xl" || p.biggerTargets) c.push("adapt-xl");
    if (p.reading === "pictures") c.push("adapt-pics");
    if (p.reading === "reads") c.push("adapt-reads");
    if (p.hiContrast) c.push("adapt-contrast");
    if (p.bigSymbols) c.push("adapt-bigsym");
    if (p.calmColors) c.push("adapt-calm");
    if (p.reduceMotion) c.push("adapt-still");
    return c.join(" ");
  }
  function autoSave(p) {
    try { syncFavorites(p); syncGreetings(p); } catch (e) {}
    save();
  }
  function chispiSvg(mood) { return (window.CHISPI && window.CHISPI.svg(mood || "happy")) || ""; }
  function setChispiMood(mood) {
    const b = $(".buddy"); if (!b) return;
    b.innerHTML = chispiSvg(mood);
    b.dataset.mood = mood || "happy";
  }


  // ---------- vocabulary helpers ----------
  function allButtons(p) {
    const list = [...V.needs, ...V.yesno];
    V.pages.forEach(pg => pg.cells.forEach(c => c && list.push(Object.assign({ page: pg.id }, c))));
    (p.custom || []).forEach(c => list.push(Object.assign({ page: "mine", cat: c.cat || "noun", lvl: 1 }, c)));
    CTX.hereCells(CTX.current(p)).forEach(c => list.push(Object.assign({ page: "here" }, c)));
    return list.map(b => applyEdit(p, b));
  }
  function applyEdit(p, b) {
    const e = p && p.edits && p.edits[b.id];
    return e ? Object.assign({}, b, e) : b;
  }
  const label = (p, b) => (p.lang === "es" ? (b.es || b.en) : b.en) || b.label || "";
  const prettyWord = w => String(w || "").replace(/\bi\b/gi, "I");
  function prettyLabel(p, b) {
    const en = prettyWord((b.en || b.label || ""));
    const es = prettyWord((b.es || b.en || b.label || ""));
    if (p.bilingual && en && es && en.toLowerCase() !== es.toLowerCase()) return en + " / " + es;
    return prettyWord(label(p, b));
  }
  const spoken = (p, b) => (b.say && b.say[p.lang]) || (b.sayText) || label(p, b).toLowerCase().replace(" / ", " or ");
  const placeRank = p => { const pc = (p.placeCounts || {})[CTX.current(p)] || {}; return pc; };
  // Pages: core pages are fixed and always the first tabs. Fringe pages and fringe words are ordered by the place and by use.
  function pagesFor(p) {
    const place = CTX.current(p), pl = CTX.byId(place);
    const pages = V.pages.map(pg => ({ id: pg.id, e: pg.e, en: pg.en, es: pg.es, cells: pg.cells.slice(), cols: pg.cols }));
    if (p.custom && p.custom.length) {
      const cells = p.custom.slice(0, 10);
      while (cells.length < 10) cells.push(null);
      pages.push({ id: "mine", e: "🧡", en: "My words", es: "Mis palabras", cells });
    }
    pages.push({ id: "here", e: pl.e, en: pl.en.split(" / ")[0], es: pl.es.split(" / ")[0], cells: CTX.hereCells(place), here: true });
    const cnt = p.counts || {}, rank = placeRank(p);
    pages.forEach(pg => { if (CTX.FRINGE_PAGES.includes(pg.id) || pg.id === "here") pg.cells = CTX.orderCells(pg.cells, (pl.pri || {})[pg.id], cnt, c => visible(p, c), rank); });
    const order = CTX.pageOrder(place, pages.map(x => x.id));
    return order.map(id => pages.find(x => x.id === id));
  }
  // level masking keeps every button in its place (motor plan never moves)
  const TAB_LEVEL = { here: 1, core: 2, feel: 1, fav: 1, places: 1, mine: 1, core1: 3, core2: 3 };
  const visible = (p, b) => b && !(p.hidden || []).includes(b.id) && (b.lvl || 1) <= p.level;

  // ---------- voice ----------
  let voices = [];
  function loadVoices() { voices = (window.speechSynthesis && speechSynthesis.getVoices()) || []; }
  if (window.speechSynthesis) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
  function pickVoice(p) {
    if (!voices.length) loadVoices();
    if (p.voiceURI) { const v = voices.find(v => v.voiceURI === p.voiceURI); if (v) return v; }
    return VOICE.best(voices, p.lang === "es" ? "es" : "en");   // most natural voice the device has
  }
  let lastSpoken = "";
  function showBig(text) {
    const old = $("#bigtext"); old && old.remove();
    const b = h("div", { class: "bigtext", id: "bigtext", role: "status", onclick: () => b.remove() }, h("div", { class: "bt" }, prettyWord(text)));
    document.body.appendChild(b); setTimeout(() => b.remove(), 5000);
  }
  // opt.key = a letter or typing sound (no big text when voice is off); opt.force = speak even if voice is off (Test voice)
  function say(text, p, opt) {
    p = p || P(); lastSpoken = text; opt = opt || {};
    if (p && p.voiceOn === false && !opt.force) {   // Voice OFF: no speech, the message still shows as large text
      window.__tbSilent = (window.__tbSilent || []).concat(text);
      if (text && !opt.key) showBig(text);
      return false;
    }
    window.__tbSpoken = (window.__tbSpoken || []).concat(text); // test hook
    if (!window.speechSynthesis || !text) return false;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const v = pickVoice(p); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = p.lang === "es" ? "es-MX" : "en-US";
      u.rate = p.rate || VOICE.NATURAL.rate; u.pitch = p.pitch || VOICE.NATURAL.pitch; u.volume = (p.volume == null ? 1 : Math.max(0, Math.min(1, +p.volume)));
      window.__tbLastUtter = { text, voice: v ? v.name : "", lang: u.lang, rate: u.rate, pitch: u.pitch };
      speechSynthesis.speak(u); return true;
    } catch (e) { return false; }
  }
  function setVoiceOn(p, on) { p.voiceOn = !!on; save(); if (!on && window.speechSynthesis) { try { speechSynthesis.cancel(); } catch (e) {} } const b = $("#voiceBtn"); if (b) renderBoard(); }

  // ---------- soft sounds (no files, very quiet) ----------
  let actx = null;
  function chime(kind) {
    const p = P(); if (!p || !p.chime) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const notes = kind === "big" ? [523.25, 659.25, 783.99] : [659.25, 880];
      notes.forEach((f, i) => {
        const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * 0.11;
        o.type = "sine"; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.06, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
        o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.55);
      });
    } catch (e) {}
  }

  // ---------- buddy ----------
  const BUDDY_SVG = () => chispiSvg("happy");
  let bubbleTimer = 0;
  function buddySay(text, mood) {
    const b = $(".buddy"), bb = $(".bubble"); if (!b || !bb) return;
    if (!b.dataset.mood || b.dataset.mood === "thinking" || b.dataset.mood === "listening") setChispiMood("happy");
    b.classList.remove("hop", "party"); void b.offsetWidth; b.classList.add(mood === "party" ? "party" : "hop");
    bb.textContent = text; bb.classList.add("show");
    clearTimeout(bubbleTimer); bubbleTimer = setTimeout(() => bb.classList.remove("show"), 2600);
  }
  const PRAISE_EN = ["You told me!", "Great talking!", "I hear you!", "Nice!", "You did it!"];
  const PRAISE_ES = ["¡Me dijiste!", "¡Muy bien!", "¡Te escucho!", "¡Bien hecho!"];
  const praise = p => { const a = p.lang === "es" ? PRAISE_ES : PRAISE_EN; return a[Math.floor(Math.random() * a.length)]; };
  function sparkle(el) {
    const p = P(); if (!p || !p.celebrate || p.reduceMotion || !el) return;
    const r = el.getBoundingClientRect();
    ["✨", "⭐", "✨"].forEach((s, i) => {
      const d = h("div", { class: "spark emoji" }, s);
      d.style.left = (r.left + r.width / 2 - 15) + "px"; d.style.top = (r.top + r.height / 2 - 15) + "px";
      d.style.setProperty("--dx", ((i - 1) * 60) + "px"); d.style.setProperty("--dy", (-50 - (i % 2) * 20) + "px");
      document.body.appendChild(d); setTimeout(() => d.remove(), 1100);
    });
  }

  // ---------- state for the board ----------
  let prevPage = "fav", lastPlace = "", page = "fav", sentence = [], glowIds = [], askedQ = "", askedAt = 0, glowTimer = 0, askedIntent = "", askedWhy = "", modelMode = false;

  // ---------- long press ----------
  function holdable(el, ms, fn) {
    let t = 0, start = 0, raf = 0;
    const fill = h("div", { class: "holdfill" }); el.appendChild(fill);
    const tick = () => { const k = Math.min(1, (Date.now() - start) / ms); fill.style.width = (k * 100) + "%"; if (k < 1) raf = requestAnimationFrame(tick); };
    const down = e => { e.preventDefault(); start = Date.now(); tick(); t = setTimeout(() => { cancel(); fn(); }, ms); };
    const cancel = () => { clearTimeout(t); cancelAnimationFrame(raf); fill.style.width = "0"; };
    el.addEventListener("pointerdown", down); ["pointerup", "pointerleave", "pointercancel"].forEach(ev => el.addEventListener(ev, cancel));
    el.addEventListener("contextmenu", e => e.preventDefault());
    return el;
  }

  // ---------- render: button cell ----------
  function cell(p, b, extraClass) {
    if (!b) return h("div", { class: "cell empty" });
    const vis = visible(p, b);
    const c = h("button", {
      class: "cell c-" + (b.cat || "noun") + (vis ? "" : " masked") + (glowIds.includes(b.id) ? " glow" : "") + (extraClass ? " " + extraClass : ""),
      "data-id": b.id, "aria-label": prettyLabel(p, b)
    },
      b.img ? h("img", { class: "pic", src: b.img, alt: "" }) : h("span", { class: "emoji" }, b.e || "⬜"),
      h("span", { class: "lb" }, prettyLabel(p, b)));
    c.addEventListener("click", () => tap(p, b, c));
    return c;
  }

  function tap(p, b, el) {
    const word = spoken(p, b);
    say(word, p);
    el && (el.classList.remove("said"), void el.offsetWidth, el.classList.add("said"));
    if (modelMode) { modelFlash(el); return; }
    const answered = glowIds.length && askedQ && (Date.now() - askedAt < 60000);
    const answeredGlow = answered && glowIds.includes(b.id);
    if (answeredGlow && askedIntent) { const q = (p.qa[askedIntent] = p.qa[askedIntent] || {}); q[b.id] = (q[b.id] || 0) + 1; }
    p.counts[b.id] = (p.counts[b.id] || 0) + 1;
    { const pl = CTX.current(p); p.placeCounts = p.placeCounts || {}; const pc = (p.placeCounts[pl] = p.placeCounts[pl] || {}); pc[b.id] = (pc[b.id] || 0) + 1; }
    pushRecent(p, label(p, b).toLowerCase());
    p.log.push({ t: Date.now(), id: b.id, w: label(p, b), pg: b.page || (V.needs.some(n => n.id === b.id) ? "needs" : "yesno"),
      q: answered ? askedQ : "", m: answered ? (answeredGlow ? "lit" : "other") : "" });
    if (p.log.length > 8000) p.log.splice(0, p.log.length - 8000);
    save();
    if (p.strip || p.level >= 3) {
      sentence.push(b);
      const max = p.stripMax || (p.comm === "phrases" ? 3 : 0);
      if (max && sentence.length > max) sentence = sentence.slice(-max);
      renderStrip(p);
    }
    if (answered) {
      chime("big"); sparkle(el); buddySay(praise(p), "party"); clearGlow();
    } else {
      chime("small"); buddySay(label(p, b), "hop");
    }
    renderOften(p);
  }

  function clearGlow() {
    glowIds = []; askedQ = ""; askedIntent = ""; clearTimeout(glowTimer);
    document.querySelectorAll(".cell.glow").forEach(c => c.classList.remove("glow"));
    document.querySelectorAll(".tab.hint").forEach(c => c.classList.remove("hint"));
    const a = $(".asked"); a && a.classList.remove("show");
  }

  // ---------- render: board ----------
  function renderBoard() {
    const p = P(); const app = $("#app"); app.innerHTML = "";
    app.className = adaptClass(p);
    const pages = pagesFor(p);
    if (!(page === "type") && !pages.some(pg => pg.id === page && (TAB_LEVEL[pg.id] || 1) <= p.level)) page = homePageFor(p);

    // top bar
    const who = h("button", { class: "who", "aria-label": "Student (hold to switch)" },
      avatar(p, "ph"),
      h("span", { class: "nm" }, p.name));
    holdable(who, 1200, renderPicker);
    const es = p.lang === "es", plc = CTX.byId(CTX.current(p));
    const top = h("div", { class: "top" + (modelMode ? " model" : "") },
      who,
      h("div", { class: "buddy", html: BUDDY_SVG(), onclick: () => { setChispiMood("happy"); buddySay(p.lang === "es" ? "¡Hola " + p.name + "!" : "Hi " + p.name + "!", "hop"); } }),
      h("div", { class: "bubble" }),
      h("div", { class: "spacer" }),
      h("button", { class: "tbtn place", id: "placeBtn", onclick: openPlace, "aria-label": "Where are we? " + plc.en }, h("span", { class: "emoji" }, plc.e), h("span", { class: "t" }, (es ? plc.es : plc.en).split(" / ")[0])),
      h("button", { class: "tbtn kb" + (page === "type" ? " on" : ""), id: "kbBtn", onclick: toggleKeyboard, "aria-label": "Keyboard ABC", "aria-pressed": page === "type" ? "true" : "false" }, h("span", { class: "abc" }, "ABC"), h("span", { class: "emoji" }, "⌨️")),
      h("button", { class: "tbtn vbtn" + (p.voiceOn === false ? " off" : ""), id: "voiceBtn", onclick: () => setVoiceOn(p, p.voiceOn === false), "aria-label": p.voiceOn === false ? "Voice off" : "Voice on", "aria-pressed": p.voiceOn === false ? "false" : "true" }, h("span", { class: "emoji" }, p.voiceOn === false ? "🔇" : "🔊"), h("span", { class: "t" }, p.voiceOn === false ? (es ? "Sin voz" : "Voice off") : (es ? "Con voz" : "Voice on"))),
      h("button", { class: "tbtn listen", id: "listenBtn", onclick: openListen, "aria-label": "Listen" }, h("span", { class: "emoji" }, "👂"), h("span", { class: "t" }, es ? "Escuchar" : "Listen")),
      p.scan ? h("button", { class: "tbtn", onclick: startScan, "aria-label": "Partner scanning" }, h("span", { class: "emoji" }, "👆")) : null,
      h("button", { class: "tbtn model" + (modelMode ? " on" : ""), onclick: toggleModel, "aria-label": "Model mode", "aria-pressed": modelMode ? "true" : "false" }, h("span", { class: "emoji" }, "🧑‍🏫"), h("span", { class: "t" }, modelMode ? "MODEL ON" : "")),
      h("button", { class: "tbtn helper", onclick: openHelper, "aria-label": "Chispi helper" }, h("span", { class: "emoji" }, "💡"), h("span", { class: "t" }, "Helper")),
      holdable(h("button", { class: "tbtn lock", "aria-label": "Adult (hold 2 seconds)" }, h("span", { class: "emoji" }, levelHint(p) ? "🔔" : "🔒")), 2000, () => renderAdmin("student"))
    );
    app.appendChild(top);
    // message bar: always visible. Typed text and tapped words land here, large, and are spoken (or shown big when voice is off).
    app.appendChild(h("div", { class: "msgbar", id: "msgbar" }, h("div", { class: "tdisp", id: "tdisp" }),
      h("button", { class: "tbtn speak tt", id: "tSpeak", onclick: () => speakMsg(p), "aria-label": "Speak" }, h("span", { class: "emoji" }, p.voiceOn === false ? "🔇" : "🔊"), h("span", { class: "t" }, es ? "Decir" : (p.voiceOn === false ? "Show" : "Speak"))),
      h("button", { class: "tbtn tt dark", id: "tBack", onclick: () => { if (typed) typed = typed.slice(0, -1); else sentence.pop(); drawType(p); }, "aria-label": "Backspace" }, "⌫"),
      h("button", { class: "tbtn tt dark", id: "tClear", onclick: () => { typed = ""; sentence = []; drawType(p); }, "aria-label": "Clear" }, "✕")));

    // needs strip
    app.appendChild(h("div", { class: "needs" }, V.needs.map(b => cell(p, applyEdit(p, b)))));

    // main
    const yn = h("div", { class: "yn" }, V.yesno.map(b => cell(p, applyEdit(p, b))));
    const tabs = h("div", { class: "tabs" }, [...pages, ...(p.typeOn ? [{ id: "type", e: "⌨️", en: "Type", es: "Escribir", cells: [] }] : [])].map(pg => {
      const t = h("button", { class: "tab" + (pg.id === page ? " on" : "") + ((TAB_LEVEL[pg.id] || 1) <= p.level ? "" : " masked"), "data-tab": pg.id,
        onclick: () => { if (pg.id !== "type") prevPage = pg.id; page = pg.id; renderGrid(p); } }, h("span", { class: "emoji" }, pg.e), p.lang === "es" ? pg.es : pg.en);
      return t;
    }));
    const asked = h("div", { class: "asked" }, h("span", { class: "emoji", style: "font-size:28px" }, "👂"), h("span", { class: "q" }), h("span", { class: "why" }), h("button", { class: "x", onclick: clearGlow }, "✕"));
    const often = h("div", { class: "often", id: "often" });
    const grid = h("div", { class: "grid", id: "grid" });
    app.appendChild(h("div", { class: "main" }, yn, h("div", { class: "right" }, tabs, asked, often, grid)));
    lastPlace = CTX.current(p); renderGrid(p); renderStrip(p); renderOften(p);
  }
  function renderGrid(p) {
    const pages = pagesFor(p), pg = pages.find(x => x.id === page) || pages[0];
    document.querySelectorAll(".tab").forEach(t => t.classList.toggle("on", t.dataset.tab === (page === "type" ? "type" : pg.id)));
    const g = $("#grid"); g.innerHTML = "";
    $("#app").classList.toggle("kbopen", page === "type");
    if (page === "type") { g.className = "grid typepane"; renderType(p, g); renderOften(p); markHints(p); return; }
    g.className = "grid" + (pg.cols ? " core" : "");
    pg.cells.forEach(c => g.appendChild(cell(p, c ? applyEdit(p, Object.assign({ page: pg.id }, c)) : null)));
    renderOften(p); markHints(p);
  }
  function renderStrip(p) { drawType(p); }
  function speakMsg(p) { if (typed.trim()) typeSpeak(p); else speakSentence(p); }
  function toggleKeyboard() { if (page === "type") page = prevPage && prevPage !== "type" ? prevPage : "fav"; else { prevPage = page; page = "type"; } renderBoard(); }
  function pushRecent(p, w) { w = String(w || "").toLowerCase().trim(); if (!w || w.length > 24) return; p.recent = (p.recent || []).filter(x => x !== w); p.recent.push(w); if (p.recent.length > 30) p.recent.shift(); }
  function openPlace() {
    const p = P(), es = p.lang === "es", cur = CTX.current(p), sug = CTX.suggest(p), manual = CTX.hasManual(p);
    const old = $("#placeSheet"); old && old.remove();
    const pick = id => { p.place = id; p.placeDay = CTX.dayKey(); save(); ov.remove(); page = "here"; renderBoard(); };
    const ps = CTX.byId(sug);
    const ov = h("div", { class: "ov", id: "placeSheet", onclick: e => { if (e.target === ov) ov.remove(); } }, h("div", { class: "sheet placesheet" },
      h("div", { class: "row", style: "justify-content:space-between;margin:0" }, h("h2", { style: "margin:0" }, es ? "¿Dónde estamos?" : "Where are we?"), h("button", { class: "btn pri", id: "placeClose", onclick: () => ov.remove() }, "✕")),
      h("div", { class: "placegrid" }, CTX.PLACES.map(pl => h("button", { class: "placebtn" + (pl.id === cur ? " on" : ""), "data-place": pl.id, onclick: () => pick(pl.id) }, h("span", { class: "emoji" }, pl.e), h("span", { class: "pn" }, es ? pl.es : pl.en)))),
      h("button", { class: "btn placeauto" + (!manual ? " on" : ""), id: "placeAuto", onclick: () => { p.place = ""; p.placeDay = ""; save(); ov.remove(); renderBoard(); } },
        "🕒 " + (es ? "Automático: " : "Auto: ") + ps.e + " " + (es ? ps.es : ps.en)),
      h("p", { class: "note" }, es ? "Las palabras de núcleo nunca se mueven. Solo cambian las palabras y páginas de este lugar." : "Core words never move. Only the words and pages for this place change first.")));
    document.body.appendChild(ov);
  }
  function speakSentence(p) {
    if (!sentence.length) return;
    const text = prettyWord(sentence.map(b => spoken(p, b)).join(" "));
    say(text, p);
    p.log.push({ t: Date.now(), id: "_sentence", w: text, pg: "strip", q: "", m: "" }); save();
    buddySay(praise(p), "party"); chime("big");
  }
  // "Often" row: his most-used words (learned). Dedicated row, so the board itself never moves.
  function renderOften(p) {
    const o = $("#often"); if (!o) return;
    o.innerHTML = "";
    if (page === "type") { o.classList.add("hidden"); return; }
    if (p.level < 2) { o.classList.add("hidden"); return; }
    const fixed = new Set([...V.needs, ...V.yesno].map(b => b.id));
    const all = allButtons(p).filter(b => !fixed.has(b.id) && visible(p, b));
    const top = all.filter(b => (p.counts[b.id] || 0) >= 2).sort((a, b) => (p.counts[b.id] || 0) - (p.counts[a.id] || 0)).slice(0, 5);
    if (!top.length) { o.classList.add("hidden"); return; }
    o.classList.remove("hidden");
    o.appendChild(h("div", { class: "tag" }, p.lang === "es" ? "Mis favoritas" : "My top words"));
    top.forEach(b => o.appendChild(cell(p, b)));
    for (let i = top.length; i < 5; i++) o.appendChild(h("div", { class: "cell empty" }));
  }
  function markHints(p) {
    document.querySelectorAll(".tab").forEach(t => {
      const pg = pagesFor(p).find(x => x.id === t.dataset.tab);
      const hit = glowIds.length && pg && pg.id !== page && pg.cells.some(c => c && glowIds.includes(c.id));
      t.classList.toggle("hint", !!hit);
    });
  }

  // =====================================================================
  // TYPE mode: big ABC keyboard + picture word prediction
  // =====================================================================
  const PHON = { a: "ah", b: "buh", c: "kuh", d: "duh", e: "eh", f: "fff", g: "guh", h: "huh", i: "ih", j: "juh", k: "kuh", l: "lll", m: "mmm", n: "nnn", o: "aw", p: "puh", q: "kwuh", r: "rrr", s: "sss", t: "tuh", u: "uh", v: "vvv", w: "wuh", x: "ks", y: "yuh", z: "zzz" };
  const EXTRA = [{ w: "please", e: "🙏", cat: "social" }, { w: "thank you", e: "💛", cat: "social" }, { w: "hello", e: "👋", cat: "social" }, { w: "goodbye", e: "👋", cat: "social" }, { w: "again", e: "🔁", cat: "social" }, { w: "now", e: "⏱️", cat: "social" }];
  const START = ["i", "want", "help", "more", "stop"];
  const NEXT = { i: ["want", "feel", "see", "like", "go"], want: ["more", "help", "go", "eat", "play"], feel: ["happy", "sad", "mad", "tired", "sick"], like: ["ipad", "computer", "music", "book", "grapes"],
    see: ["mom", "dad", "teacher", "friend", "book"], go: ["outside", "home", "classroom", "park", "bathroom"], more: ["grapes", "oranges", "music", "please", "eat"],
    help: ["please", "now", "bathroom", "break", "more"], not: ["want", "like", "go", "feel", "more"], you: ["want", "like", "help", "see", "go"], yo: ["quiero", "siento", "veo", "voy"], quiero: ["más", "agua", "ir", "jugar"] };
  let typed = "", aiPreds = [], aiTimer = 0;

  function lexicon(p) {
    const m = new Map();
    allButtons(p).forEach(b => {
      if ((p.hidden || []).includes(b.id)) return;
      let w = label(p, b).toLowerCase(); if (w.includes(" / ")) w = w.split(" / ")[0];
      if (!w) return;
      const n = p.counts[b.id] || 0;
      if (m.has(w)) { m.get(w).n += n; return; }
      m.set(w, { w, e: b.e, img: b.img, cat: b.cat || "noun", id: b.id, n });
    });
    EXTRA.forEach(x => { if (!m.has(x.w)) m.set(x.w, Object.assign({ n: 0, id: "x_" + x.w }, x)); });
    Object.entries(p.typed || {}).forEach(([w, n]) => { if (m.has(w)) m.get(w).n += n; else m.set(w, { w, e: "✏️", cat: "social", n, id: "t_" + w }); });
    return m;
  }
  function predict(p, text) {
    const lex = lexicon(p);
    const ends = !text || text.endsWith(" ");
    const words = text.trim().split(/\s+/).filter(Boolean).map(x => x.toLowerCase());
    const cur = ends ? "" : words[words.length - 1];
    const prev = ends ? words[words.length - 1] : words[words.length - 2];
    const bi = (p.bigram && p.bigram[prev]) || {};
    const rec = p.recent || [];
    const score = e => (e.n || 0) * 2 + (bi[e.w] || 0) * 4 + (rec.lastIndexOf(e.w) >= 0 ? 4 + 4 * (rec.lastIndexOf(e.w) + 1) / rec.length : 0);
    let out = [];
    if (cur) out = [...lex.values()].filter(e => e.w.startsWith(cur)).sort((a, b) => score(b) - score(a) || a.w.localeCompare(b.w));
    else {
      const add = w => { const e = lex.get(w); if (e && !out.includes(e)) out.push(e); };
      Object.entries(bi).sort((a, b) => b[1] - a[1]).forEach(([w]) => add(w));
      rec.slice().reverse().slice(0, 3).forEach(add);
      (prev ? (NEXT[prev] || []) : START).forEach(add);
      [...lex.values()].filter(e => e.n > 0).sort((a, b) => b.n - a.n).forEach(e => { if (out.length < 5) add(e.w); });
      if (!out.length) START.forEach(add);
    }
    const ai = aiPreds.map(w => lex.get(w) || { w, e: "💡", cat: "social", id: "ai_" + w, n: 0 }).filter(e => !cur || e.w.startsWith(cur));
    return [...new Set([...ai, ...out])].slice(0, 5);
  }
  function learnWord(p, w) {
    w = (w || "").toLowerCase().replace(/[^a-záéíóúñü' ]/g, ""); if (w.length < 2) return;
    const e = lexicon(p).get(w);
    if (!e || String(e.id).startsWith("t_")) { p.typed[w] = (p.typed[w] || 0) + 1; if (Object.keys(p.typed).length > 300) { const k = Object.entries(p.typed).sort((a, b) => a[1] - b[1])[0][0]; delete p.typed[k]; } }
  }
  function trackType(p, id, w, extra) {
    if (modelMode) return;
    p.log.push(Object.assign({ t: Date.now(), id, w, pg: "type", q: "", m: "" }, extra || {}));
    if (p.log.length > 8000) p.log.splice(0, p.log.length - 8000);
  }
  function renderType(p, g) {
    const es = p.lang === "es";
    const kb = h("div", { class: "tkb " + p.kb, id: "tkb" });
    const key = (ch, cls, text, fn) => h("button", { class: "key " + cls, "data-k": ch, onclick: fn }, text);
    const letter = ch => key(ch, "ltr " + ("aeiou".includes(ch) ? "vow" : "con"), ch.toUpperCase(), () => typeKey(p, ch));
    if (p.kb === "qwerty") {
      ["qwertyuiop", "asdfghjkl", "zxcvbnm"].forEach(row => kb.appendChild(h("div", { class: "krow" }, [...row].map(letter))));
    } else {
      [..."abcdefghijklmnopqrstuvwxyz"].forEach(c => kb.appendChild(letter(c)));
    }
    const bottom = h("div", { class: "kbottom" },
      h("button", { class: "key kbt", id: "kbToggle", onclick: () => { p.kb = p.kb === "abc" ? "qwerty" : "abc"; save(); renderGrid(p); }, "aria-label": "Switch keyboard layout" }, p.kb === "abc" ? "QWERTY" : "ABC"),
      key(" ", "spc", es ? "espacio" : "space", () => typeSpace(p)),
      key("bs", "bks", "⌫", () => { if (typed) typed = typed.slice(0, -1); else sentence.pop(); drawType(p); }),
      h("button", { class: "key kspeak", id: "kSpeak", onclick: () => speakMsg(p), "aria-label": "Speak" }, h("span", { class: "emoji" }, p.voiceOn === false ? "🔇" : "🔊"), es ? "Decir" : (p.voiceOn === false ? "Show" : "Speak")));
    add(g, h("div", { class: "tpred", id: "tpred" }), kb, bottom);
    drawType(p);
  }
  function drawType(p) {
    const d = $("#tdisp"); if (!d) return;
    const lex = lexicon(p); d.innerHTML = "";
    sentence.forEach(b => d.appendChild(h("span", { class: "tw sent" }, b.img ? h("img", { src: b.img, style: "height:36px" }) : h("span", { class: "emoji" }, b.e), prettyLabel(p, b))));
    const parts = typed.split(" ");
    parts.forEach((w, i) => {
      const last = i === parts.length - 1;
      if (!w && !last) return;
      const e = lex.get(w.toLowerCase());
      if (!last && e) d.appendChild(h("span", { class: "tw" }, e.img ? h("img", { src: e.img, style: "height:36px" }) : h("span", { class: "emoji" }, e.e), prettyWord(w)));
      else if (w) d.appendChild(h("span", { class: "tw plain" }, prettyWord(w)));
    });
    d.appendChild(h("span", { class: "caret" }));
    if (!typed && !sentence.length) d.appendChild(h("span", { class: "ph2" }, p.lang === "es" ? "Toca ABC o una palabra…" : "Tap ABC or a word…"));
    d.scrollLeft = d.scrollWidth;
    const pr = $("#tpred"); if (!pr) return;
    pr.innerHTML = "";
    predict(p, typed).forEach(e => {
      const c = h("button", { class: "cell c-" + (e.cat || "noun"), "aria-label": prettyWord(e.w), "data-w": e.w },
        e.img ? h("img", { class: "pic", src: e.img, alt: "" }) : h("span", { class: "emoji" }, e.e || "✏️"), h("span", { class: "lb" }, prettyWord(e.w)));
      c.addEventListener("click", () => pickPred(p, e)); pr.appendChild(c);
    });
    clearTimeout(aiTimer);
    if (S.ai.enabled && S.ai.hints && S.ai.key && typed.trim()) {
      aiTimer = setTimeout(() => aiNext(typed, p).then(a => { if (a.length) { aiPreds = a; helperMode = "online"; const pr2 = $("#tpred"); if (pr2) { aiPreds = a; const keep = typed; if (keep === typed) { drawTypeNoAI(p); } } } }).catch(() => {}), 700);
    }
  }
  function drawTypeNoAI(p) { const save = S.ai.hints; S.ai.hints = false; drawType(p); S.ai.hints = save; }
  function typeKey(p, ch) {
    typed += ch; aiPreds = [];
    if (p.typeSound === "name") say(ch.toUpperCase(), p, { key: true }); else if (p.typeSound === "sound") say(PHON[ch] || ch, p, { key: true });
    el_press(ch); drawType(p);
  }
  function el_press(ch) { const k = document.querySelector('.key[data-k="' + ch + '"]'); if (k) { k.classList.add("said"); setTimeout(() => k.classList.remove("said"), 400); } }
  function typeSpace(p) {
    if (!typed || typed.endsWith(" ")) return;
    const w = typed.split(" ").pop();
    if (p.speakWords) say(prettyWord(w), p, { key: true });
    pushRecent(p, w);
    if (!modelMode) { learnWord(p, w); trackType(p, "_word", w); save(); }
    typed += " "; aiPreds = []; drawType(p);
  }
  function pickPred(p, e) {
    const base = (!typed || typed.endsWith(" ")) ? typed : typed.slice(0, typed.lastIndexOf(" ") + 1);
    typed = base + e.w + " "; aiPreds = [];
    say(e.w, p, { key: true }); pushRecent(p, e.w);
    if (!modelMode) {
      if (e.id && !/^(t_|x_|ai_)/.test(e.id)) p.counts[e.id] = (p.counts[e.id] || 0) + 1; else learnWord(p, e.w);
      trackType(p, e.id || "_pred", e.w, { pg: "type-pred" }); save();
    }
    chime("small"); drawType(p);
  }
  function msgText(p) { return prettyWord([...sentence.map(b => spoken(p, b)), typed.trim()].filter(Boolean).join(" ")); }
  function typeSpeak(p) {
    const text = msgText(p); if (!text) return;
    say(text, p);
    if (!modelMode) {
      const ws = text.toLowerCase().split(/\s+/);
      typed.trim().toLowerCase().split(/\s+/).filter(Boolean).forEach(w => pushRecent(p, w));
      sentence = [];
      ws.forEach((w, i) => { learnWord(p, w); const pv = i ? ws[i - 1] : ""; if (pv) { const b = (p.bigram[pv] = p.bigram[pv] || {}); b[w] = (b[w] || 0) + 1; } });
      trackType(p, "_typed", text); save();
    }
    drawType(p); buddySay(praise(p), "party"); chime("big"); sparkle($("#tSpeak"));
  }

  // =====================================================================
  // MODEL mode (aided language modeling) + partner-assisted scanning
  // =====================================================================
  function toggleModel() { modelMode = !modelMode; clearGlow(); renderBoard(); toast(modelMode ? T("modelOn") : T("modelOff")); }
  function modelFlash(el) { if (!el) return; el.classList.add("modeled"); setTimeout(() => el.classList.remove("modeled"), 1800); }
  let scanList = [], scanI = -1;
  function stopScan() { document.querySelectorAll(".scanning").forEach(x => x.classList.remove("scanning")); const b = $(".scanbar"); b && b.remove(); scanList = []; scanI = -1; }
  function startScan() {
    stopScan();
    let els = [...document.querySelectorAll(".cell.glow")];
    if (!els.length) els = [...document.querySelectorAll(page === "type" ? ".needs .cell, .yn .cell, #tpred .cell" : ".needs .cell, .yn .cell, #grid .cell:not(.empty):not(.masked)")];
    scanList = els.filter(e => !e.classList.contains("masked"));
    const bar = h("div", { class: "scanbar" }, h("span", { class: "sb-t" }, "Partner scanning: the app reads each choice aloud. Watch for his “yes” (look, reach, sound)."),
      h("button", { class: "btn", onclick: scanNext }, "Next ➜"), h("button", { class: "btn ok", onclick: () => { const el = scanList[scanI]; stopScan(); el && el.click(); } }, "✓ That one"), h("button", { class: "btn warn", onclick: stopScan }, "Stop"));
    $(".top").after(bar); scanNext();
  }
  function scanNext() {
    if (!scanList.length) return;
    document.querySelectorAll(".scanning").forEach(x => x.classList.remove("scanning"));
    scanI = (scanI + 1) % scanList.length; const el = scanList[scanI]; el.classList.add("scanning");
    const lb = el.querySelector(".lb"); if (lb) say(lb.textContent, P());
  }

  // =====================================================================
  // BUDDY HELPER sheet: coaching for adults (offline). Online part is optional.
  // =====================================================================
  function levelDownHint(p) { const s = stats(p, 14); return (p.level > 1 && s.taps >= 40 && s.words <= 4 && s.days >= 3) ? p.level - 1 : null; }
  function coachTips(p) {
    const tips = [], nm = p.name, s7 = stats(p, 7), all = allButtons(p);
    const nameOf = id => { const b = all.find(x => x.id === id); return b ? label(p, b).toUpperCase() : id.toUpperCase(); };
    const fixed = new Set(["yes", "no", ...V.needs.map(b => b.id)]);
    const topWord = Object.entries(p.counts).filter(([id]) => !fixed.has(id) && !/^k_/.test(id)).sort((a, b) => b[1] - a[1])[0];
    const c = id => p.counts[id] || 0;
    if (topWord && !c("want") && !c("k_want")) tips.push("Try modeling WANT + " + nameOf(topWord[0]) + ". Tap WANT, then " + nameOf(topWord[0]) + ", and say it. Do not ask " + nm + " to copy.");
    else if (topWord) tips.push("He likes " + nameOf(topWord[0]) + ". Hold it up, wait 5–10 seconds, then model MORE + " + nameOf(topWord[0]) + ".");
    if (!c("break") && !c("help") && !c("stop")) tips.push("Model BREAK, HELP and STOP when " + nm + " looks upset or tired. These are the most important words. Honor every try.");
    if (!c("yes") && !c("no")) tips.push("Model YES and NO with real choices (“Do you want grapes?”) so the answer really happens.");
    const qs = stats(p, 14); if (qs.answered >= 5 && qs.lit / qs.answered < 0.5) tips.push("He is not using the lit-up answers much. Ask fewer, simpler questions and offer just 2 choices.");
    if (s7.taps === 0) tips.push("No taps this week. Pick 3 favorite words and model each one 5 times today during a fun activity.");
    else if (s7.words <= 3) tips.push("Only " + s7.words + " different words this week. Add one new word at a time: model it 5 times in natural play.");
    if (Object.keys(p.typed || {}).length >= 3) tips.push("He is typing words! Pair his typed words with the picture and say them back. Praise the try, not just the spelling.");
    if (s7.taps > 20) tips.push("Describe, don't quiz: “You tapped GRAPES. Grapes are round and purple.” (descriptive teaching).");
    const up = levelHint(p), down = levelDownHint(p);
    if (up) tips.push("He may be ready for Level " + up + ". Use the button below to try it.");
    if (down) tips.push("The board may be too busy. Try Level " + down + " for a while.");
    tips.push("Wait time: after you model or ask, count slowly to 10 in your head. Silence is okay.");
    return tips.slice(0, 5);
  }
  function openHelper() {
    const p = P(); const up = levelHint(p), down = levelDownHint(p);
    let tm = 0; const clock = h("div", { class: "clock" }, "");
    const close = () => { clearInterval(tm); ov.remove(); };
    const startWait = () => { clearInterval(tm); let n = 10; clock.textContent = n; tm = setInterval(() => { n--; clock.textContent = n > 0 ? n : "Now give a hint ✔"; if (n <= 0) clearInterval(tm); }, 1000); };
    const online = S.ai && S.ai.enabled && S.ai.key;
    const ov = h("div", { class: "ov", onclick: e => { if (e.target === ov) close(); } }, h("div", { class: "sheet" },
      h("div", { class: "row", style: "justify-content:space-between;margin-top:0" },
        h("h2", null, "💡 Chispi helper"), h("span", { class: "badge" + (online ? " on" : "") }, online ? "Online helper: ON (optional)" : "Works offline · online AI is OFF (optional)")),
      h("p", { style: "color:#555" }, "For adults. Chispi helper suggests words, lights up answers to questions, coaches you, and adapts levels. Everything below works with no internet and no account."),
      h("h3", null, "Tips for " + p.name + " today"),
      h("ul", { class: "tips", id: "tips" }, coachTips(p).map(t => h("li", null, t))),
      h("div", { class: "row" },
        h("button", { class: "btn" + (modelMode ? " pri" : ""), onclick: () => { close(); toggleModel(); } }, "🧑‍🏫 Model mode " + (modelMode ? "(ON – tap to turn off)" : "(turn on)")),
        h("button", { class: "btn", onclick: () => { close(); startScan(); } }, "👆 Partner scanning"),
        h("button", { class: "btn", onclick: startWait }, "⏱ Wait-time timer (10 s)"), clock),
      up ? h("p", { class: "note yellow" }, "🔔 Ready to try Level " + up + "? ", h("button", { class: "btn sm ok", onclick: () => { p.level = up; save(); close(); renderBoard(); } }, "Yes, level up")) : null,
      down ? h("p", { class: "note" }, "Board may be too busy. ", h("button", { class: "btn sm", onclick: () => { p.level = down; save(); close(); renderBoard(); } }, "Make it simpler (Level " + down + ")")) : null,
      h("h3", null, "Prompt ladder: least to most help"),
      h("ol", { class: "tips" },
        h("li", null, "WAIT 5–10 seconds. Look expectant."),
        h("li", null, "Ask or invite: “Show me.” (Use 👂 Listen so the likely answers light up.)"),
        h("li", null, "Point or tap toward the right area of the board."),
        h("li", null, "MODEL the word on the board (Model mode), no demand to copy."),
        h("li", null, "Hand-under-hand help, only if he accepts it. Stop if he pulls away.")),
      h("p", { style: "color:#777;font-size:15px" }, "Last question answered by: " + helperMode + "."),
      h("div", { class: "row", style: "justify-content:flex-end" }, h("button", { class: "btn", onclick: close }, "Close"))));
    document.body.appendChild(ov);
  }

  // ---------- listen & suggest ----------
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null;
  function openListen() {
    const p = P();
    setChispiMood("listening");
    const quick = p.lang === "es"
      ? ["¿Quieres un descanso?", "¿Qué quieres comer?", "¿Cómo te sientes?", "¿Qué te pasa?", "¿A dónde quieres ir?", "¿Qué quieres hacer?", "¿Terminaste?", "¿Necesitas el baño?"]
      : ["Do you want a break?", "What do you want to eat?", "How do you feel?", "What's wrong?", "Where do you want to go?", "What do you want to play?", "Are you all done?", "Do you need the bathroom?"];
    const live = h("div", { style: "font-size:26px;font-weight:800;min-height:40px;margin:10px 0" });
    const input = h("input", { type: "text", placeholder: T("typeQ"), enterkeyhint: "go", autocomplete: "off" });
    input.addEventListener("keydown", e => { if (e.key === "Enter") { close(); ask(input.value); } });
    const micBtn = h("button", { class: "btn pri", style: "height:76px;font-size:24px" }, h("span", { class: "emoji" }, "🎤"), T("listenMic"));
    const ov = h("div", { class: "ov", onclick: e => { if (e.target === ov) close(); } },
      h("div", { class: "sheet" },
        h("h2", null, T("listenTitle")),
        h("p", null, SR ? T("listenHelp") : T("listenNoMic")),
        SR ? micBtn : null, live,
        h("div", { class: "row" }, h("label", { class: "field", style: "flex:1" }, input), h("button", { class: "btn ok", onclick: () => { close(); ask(input.value); } }, T("showAnswers"))),
        h("h3", null, T("quickQ")),
        h("div", { class: "chips" }, quick.map(q => h("button", { class: "chip", onclick: () => { close(); ask(q); } }, q))),
        h("div", { class: "row", style: "justify-content:flex-end" }, h("button", { class: "btn", onclick: close }, T("close")))));
    document.body.appendChild(ov);
    function close() { try { rec && rec.abort(); } catch (e) {} ov.remove(); $("#listenBtn") && $("#listenBtn").classList.remove("on"); setChispiMood("happy"); }
    micBtn.addEventListener("click", () => {
      try {
        rec = new SR(); rec.lang = p.lang === "es" ? "es-MX" : "en-US"; rec.interimResults = true; rec.maxAlternatives = 1; rec.continuous = false;
        let finalText = "";
        rec.onresult = ev => { let t = ""; for (const r of ev.results) t += r[0].transcript; live.textContent = "“" + t + "”"; finalText = t; };
        rec.onerror = ev => { live.textContent = ev.error === "not-allowed" || ev.error === "service-not-allowed" ? T("micBlocked") : T("micMiss"); };
        rec.onend = () => { $("#listenBtn") && $("#listenBtn").classList.remove("on"); if (finalText.trim()) { setTimeout(() => { close(); ask(finalText); }, 350); } };
        live.textContent = p.lang === "es" ? "Escuchando…" : "Listening…"; $("#listenBtn").classList.add("on");
        rec.start();
      } catch (e) { live.textContent = "Listening could not start. Type the question instead."; }
    });
    setTimeout(() => { if (!SR) input.focus(); }, 50);
  }

  async function ask(q) {
    const p = P(); q = (q || "").trim(); if (!q) return;
    setChispiMood("thinking");
    const availBtns = allButtons(p).filter(b => visible(p, b));
    const avail = availBtns.map(b => b.id);
    const customLex = (p.custom || []).map(c => ({ id: c.id, label: c.en || c.label || "", en: c.en }));
    const ctx = { comm: p.comm, favorites: favIds(p), known: knownIds(p), goals: p.goals || [], maxN: p.comm === "pre" || p.comm === "words" ? 3 : p.comm === "phrases" ? 4 : p.comm === "sentences" ? 6 : 4 };
    let res = BRAIN.suggest(q, { counts: p.counts, qa: p.qa }, avail, customLex, ctx);
    helperMode = "offline";
    lastModelPrompt = res.modelPrompt || "";
    const canOnline = S.ai && S.ai.enabled && (S.ai.key || (S.ai.endpoint && !/api\.openai\.com/i.test(S.ai.endpoint)));
    if (canOnline) {
      const ai = await aiSuggest(q, p, avail, availBtns).catch(() => null);
      if (ai && ai.length) { res = { ids: ai.slice(0, ctx.maxN || 6), intent: "AI", reason: window.TB_I18N.lang === "es" ? "el ayudante en línea las eligió" : "the online Chispi helper picked these", modelPrompt: res.modelPrompt }; helperMode = "online"; }
      else helperMode = "offline (online helper did not answer)";
    }
    showSuggestions(p, q, res.ids, res.intent, res.reason);
    if (res.modelPrompt) setTimeout(() => { const a = $(".asked .why"); if (a && !p.reduceMotion) a.textContent = (a.textContent ? a.textContent + " · " : "💡 ") + res.modelPrompt; }, 50);
    setChispiMood("happy");
  }
  function showSuggestions(p, q, ids, intent, why) {
    glowIds = ids; askedQ = q; askedAt = Date.now(); askedIntent = intent || ""; askedWhy = why || "";
    // jump to the page holding most of the suggested words (needs/yes-no are always on screen)
    const pages = pagesFor(p);
    let best = null, bestN = 0;
    pages.forEach(pg => { const n = pg.cells.filter(c => c && ids.includes(c.id)).length; if (n > bestN && (TAB_LEVEL[pg.id] || 1) <= p.level) { bestN = n; best = pg.id; } });
    if (best) page = best;
    renderGrid(p);
    document.querySelectorAll(".needs .cell, .yn .cell, .often .cell").forEach(c => c.classList.toggle("glow", ids.includes(c.dataset.id)));
    const a = $(".asked"); a.querySelector(".q").textContent = "“" + q + "”"; a.querySelector(".why").textContent = why ? "💡 " + why : ""; a.classList.add("show");
    setChispiMood("happy"); buddySay(T("youCan"), "hop");
    clearTimeout(glowTimer); glowTimer = setTimeout(clearGlow, 60000);
    markHints(p);
  }
  // ---------- OPTIONAL online helper (OFF by default). Any OpenAI-compatible endpoint.
  // Sends ONLY: the question text (or typed words if "next-word hints" is on) + button labels. Student names are replaced with [student].
  let helperMode = "offline";
  let lastModelPrompt = "";
  function scrub(t) {
    let x = String(t || "");
    S.profiles.forEach(pp => { if (pp.name && pp.name.length > 1) x = x.replace(new RegExp("\\b" + pp.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "gi"), "[student]"); });
    return x;
  }
  async function llm(system, user, ms) {
    if (!S.ai || !S.ai.endpoint) throw new Error("no endpoint");
    const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), ms || 5000);
    try {
      const headers = { "Content-Type": "application/json" };
      if (S.ai.key) headers.Authorization = "Bearer " + S.ai.key;
      const r = await fetch(S.ai.endpoint, { method: "POST", signal: ctl.signal, headers,
        body: JSON.stringify({ model: S.ai.model || "gpt-4o-mini", temperature: 0, max_tokens: 120, messages: [{ role: "system", content: system }, { role: "user", content: user }] }) });
      if (!r.ok) throw new Error("HTTP " + r.status);
      const j = await r.json(); return (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || "";
    } finally { clearTimeout(to); }
  }
  const jsonArr = txt => { const m = String(txt).match(/\[[^\]]*\]/); if (!m) return []; try { const a = JSON.parse(m[0]); return Array.isArray(a) ? a.map(String) : []; } catch (e) { return []; } };
  async function aiSuggest(q, p, avail, buttons) {
    const sys = "You are Chispi, a calm child AAC helper. Be short, kind, and concrete. Suggest 3 to 6 board button ids that answer the adult's question. Never collect private information. Never claim to be human. Never use a child's name. Reply with ONLY a JSON array of button ids from the list. For yes/no questions include \"yes\" and \"no\". No other text.";
    const labels = (buttons || []).slice(0, 80).map(b => b.id + ":" + (b.en || b.label || b.id)).join(", ");
    const user = "Communication level: " + (p.comm || "unknown") + "\nBoard level: " + p.level + "\nFavorite things: " + parseList(p.favoritesText).join(", ") + "\nKnown words: " + parseList(p.knownWords).join(", ") + "\nGoals: " + (p.goals || []).join(", ") + "\nButtons: " + labels + "\nQuestion: " + scrub(q);
    const txt = await llm(sys, user, 5000);
    return jsonArr(txt).filter(x => avail.includes(x));
  }
  async function aiNext(text, p) {
    const words = [...lexicon(p).keys()].slice(0, 150).join(", ");
    const txt = await llm("You help a child build a short sentence on a picture board. Given the words typed so far, reply with ONLY a JSON array of 3 to 5 likely NEXT words (or the word being spelled, completed), chosen from the word list. No other text.",
      "Words: " + words + "\nTyped so far: " + scrub(text));
    return jsonArr(txt).map(w => w.toLowerCase());
  }

  // ---------- learning: level suggestions ----------
  function stats(p, days) {
    const since = Date.now() - days * 864e5;
    const L = p.log.filter(x => x.t >= since && x.id[0] !== "_");
    const words = new Set(L.map(x => x.id)); const dayset = new Set(L.map(x => new Date(x.t).toDateString()));
    const asked = L.filter(x => x.q); const lit = asked.filter(x => x.m === "lit");
    return { taps: L.length, words: words.size, days: dayset.size, answered: asked.length, lit: lit.length };
  }
  function levelHint(p) {
    const s = stats(p, 14);
    if (p.levelHintDismissed && Date.now() - p.levelHintDismissed < 7 * 864e5) return null;
    if (p.level === 1 && s.words >= 8 && s.taps >= 60 && s.days >= 3) return 2;
    if (p.level === 2 && s.words >= 18 && s.taps >= 150 && s.days >= 5) return 3;
    return null;
  }

  // ---------- picker ----------
  function renderPicker() {
    clearGlow();
    const app = $("#app"); app.innerHTML = "";
    const addTile = holdable(h("button", { class: "tile add" }, h("div", { class: "ph", style: "background:#ddd;color:#555" }, "+"), h("div", { class: "nm" }, T("addStudentTile")), h("div", { style: "font-size:15px;color:#666" }, T("holdAdult"))), 2000, () => renderAdmin("students"));
    app.appendChild(h("div", { class: "screen" },
      h("h1", null, T("whoToday")),
      h("div", { class: "tiles" },
        S.profiles.map(p => h("button", { class: "tile", onclick: () => { S.current = p.id; save(); sentence = []; page = "fav"; renderBoard(); greet(); } },
          avatar(p, "ph"),
          h("div", { class: "nm" }, p.name))),
        addTile)));
  }
  function greet() {
    const p = P(); if (!p) return;
    setTimeout(() => buddySay(p.lang === "es" ? "¡Hola " + p.name + "! 👋" : "Hi " + p.name + "! 👋", "party"), 300);
  }

  // ---------- welcome (first run) ----------
  function renderWelcome() {
    const app = $("#app"); app.innerHTML = "";
    const hashName = decodeURIComponent((location.hash.match(/name=([^&]+)/) || [])[1] || "");
    const name = h("input", { type: "text", placeholder: T("firstNamePh"), value: hashName, autocomplete: "off", maxlength: "40" });
    const lang = h("select", null, h("option", { value: "en" }, T("langEn")), h("option", { value: "es" }, T("langEs")));
    app.appendChild(h("div", { class: "screen" },
      h("div", { style: "display:flex;flex-direction:column;align-items:center;gap:8px" },
        h("img", { class: "wordmark lg", src: "icons/wordmark.png", alt: "Chispali" }),
        h("div", { style: "width:88px;height:88px", html: chispiSvg("happy") })),
      h("p", { class: "chipi" }, T("welcomeHi")),
      h("p", { style: "font-size:20px;max-width:640px;text-align:center" }, T("welcomeLead")),
      h("div", { class: "sheet", style: "max-width:640px" },
        h("div", { class: "row", style: "justify-content:flex-end;margin:0 0 8px" }, langToggle()),
        h("h2", null, T("addFirst")),
        h("div", { class: "row" }, h("label", { class: "field", style: "flex:1" }, T("firstName"), name), h("label", { class: "field" }, T("boardLang"), lang)),
        h("p", { style: "color:#555" }, T("welcomeNote")),
        h("div", { class: "row" }, h("button", { class: "btn ok", onclick: () => {
          const n = name.value.replace(/\s+/g, " ").trim().slice(0, 40); if (!n) { name.focus(); toast(T("nameNeeded")); return; }
          const prof = blankProfile(n); prof.lang = lang.value; S.profiles.push(prof); S.current = prof.id; save();
          history.replaceState(null, "", location.pathname); unlockAudio();
          renderSetup(prof);
        } }, T("start"))))));
  }
  function renderSetup(p, step) {
    p = p || P(); if (!p) return renderWelcome();
    step = step || 1;
    const app = $("#app"); app.innerHTML = "";
    const body = h("div");
    const ov = h("div", { class: "screen", id: "setup" },
      h("div", { style: "width:84px;height:84px", html: chispiSvg("happy") }),
      h("div", { class: "sheet", style: "max-width:640px" },
        h("div", { class: "row", style: "justify-content:space-between;margin:0 0 8px" }, h("h2", { style: "margin:0" }, T("setupTitle")), langToggle()),
        h("p", { class: "setup-step" }, "• " + step + " / 3"),
        h("p", null, T("setupLead")),
        body,
        h("div", { class: "row", style: "justify-content:space-between" },
          h("button", { class: "btn", id: "setupSkip", onclick: () => finishSetup(p, false) }, T("skip")),
          step < 3 ? h("button", { class: "btn ok", onclick: () => renderSetup(p, step + 1) }, T("next"))
                   : h("button", { class: "btn ok", onclick: () => finishSetup(p, true) }, T("setupGo")))));
    app.appendChild(ov);
    if (step === 1) {
      add(body, h("h3", null, T("setupComm")),
        choiceGrid(p, "comm", [
          ["pre", T("commPre")], ["words", T("commWords")],
          ["phrases", T("commPhrases")], ["sentences", T("commSentences")]
        ], v => { applyComm(p, v); autoSave(p); renderSetup(p, 1); }));
    } else if (step === 2) {
      const bilingual = h("input", { type: "checkbox", style: "width:28px;height:28px" }); bilingual.checked = !!p.bilingual;
      bilingual.onchange = () => { p.bilingual = bilingual.checked; autoSave(p); };
      add(body, h("h3", null, T("setupLang")),
        choiceGrid(p, "lang", [["en", T("langEn")], ["es", T("langEs")]], v => { p.lang = v; autoSave(p); renderSetup(p, 2); }),
        h("label", { class: "row", style: "font-size:18px;font-weight:700" }, bilingual, T("langBoth")));
    } else {
      const fav = h("input", { type: "text", placeholder: T("favoritesPh"), value: p.favoritesText || "", maxlength: "200" });
      fav.onchange = fav.onblur = () => { p.favoritesText = fav.value.trim(); autoSave(p); };
      add(body, h("h3", null, T("setupFav")), fav, h("p", { style: "color:#555" }, T("favoritesNote")));
    }
  }
  function finishSetup(p, filled) {
    p.setupDone = true; autoSave(p); renderBoard(); greet();
    setTimeout(() => say(p.lang === "es" ? "Hola " + p.name : "Hi " + p.name, p), 400);
  }
  function choiceGrid(p, key, opts, onPick) {
    const cur = p[key];
    return h("div", { class: "choice" }, opts.map(([v, lab]) => h("button", {
      class: cur === v ? "on" : "", type: "button",
      onclick: () => onPick(v)
    }, lab)));
  }

  function unlockAudio() { try { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; speechSynthesis.speak(u); } catch (e) {} }

  // ---------- adult mode ----------
  let admTab = "student";
  function renderAdmin(tab) {
    admTab = tab || admTab;
    const old = $("#adm"); old && old.remove();
    const p = P();
    const tabs = [["student", T("tabProfile")], ["students", T("tabStudents")], ["voice", T("tabVoice")], ["places", "📍 Places"], ["board", T("tabBoard")], ["typing", T("tabTyping")], ["data", T("tabData")], ["ai", T("tabAI")], ["about", T("tabAbout")]];
    const body = h("div");
    const ov = h("div", { class: "ov", id: "adm" }, h("div", { class: "sheet" },
      h("div", { class: "row", style: "justify-content:space-between;margin-top:0" },
        h("div", { class: "row", style: "gap:14px;align-items:center;margin:0" },
          h("img", { class: "wordmark md", src: "icons/wordmark.png", alt: "Chispali" }),
          h("h2", { style: "margin:0" }, T("adult")),
          langToggle()),
        h("button", { class: "btn pri", onclick: () => { ov.remove(); p ? renderBoard() : renderPicker(); } }, T("done"))),
      h("div", { class: "adm-tabs" }, tabs.filter(t => p || t[0] === "students" || t[0] === "about").map(t => h("button", { class: "btn sm" + (admTab === t[0] ? " on" : ""), onclick: () => renderAdmin(t[0]) }, t[1]))),
      body));
    document.body.appendChild(ov);
    const fn = { student: admStudent, students: admStudents, voice: admVoice, places: admPlaces, board: admBoard, typing: admTyping, data: admData, ai: admAI, about: admAbout }[admTab];
    fn && fn(body, p);
  }

  function photoInput(onDone, size) {
    const inp = h("input", { type: "file", accept: "image/*", style: "display:none" });
    inp.addEventListener("change", () => {
      const f = inp.files && inp.files[0]; if (!f) return;
      const img = new Image(); const url = URL.createObjectURL(f);
      img.onload = () => {
        const s = size || 240, c = document.createElement("canvas"); c.width = s; c.height = s;
        const k = Math.max(s / img.width, s / img.height), w = img.width * k, hh = img.height * k;
        const ctx = c.getContext("2d"); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, s, s);
        ctx.drawImage(img, (s - w) / 2, (s - hh) / 2, w, hh);
        URL.revokeObjectURL(url); onDone(c.toDataURL("image/jpeg", 0.82));
      };
      img.src = url;
    });
    return inp;
  }
  function admStudent(el, p) {
    if (!p) return;
    const name = h("input", { type: "text", value: p.name, maxlength: "40" });
    name.addEventListener("change", () => { const n = name.value.replace(/\s+/g, " ").trim().slice(0, 40); if (!n) { name.value = p.name; return; } p.name = n; autoSave(p); });
    const age = h("input", { type: "text", inputmode: "numeric", value: p.age || "", placeholder: "4–22", maxlength: "2" });
    age.addEventListener("change", () => {
      const v = age.value.trim();
      if (v && (!/^\d{1,2}$/.test(v) || +v < 1 || +v > 22)) { toast(T("age") + ": 1–22"); age.value = p.age || ""; return; }
      p.age = v; autoSave(p);
    });
    const grade = h("input", { type: "text", value: p.grade || "", maxlength: "20" });
    grade.addEventListener("change", () => { p.grade = grade.value.trim().slice(0, 20); autoSave(p); });
    const pin = photoInput(d => { p.photo = d; autoSave(p); renderAdmin("student"); });
    const fav = h("input", { type: "text", placeholder: T("favoritesPh"), value: p.favoritesText || "", maxlength: "200" });
    fav.addEventListener("change", () => { p.favoritesText = fav.value.trim(); autoSave(p); });
    const known = h("input", { type: "text", placeholder: T("knownPh"), value: p.knownWords || "", maxlength: "200" });
    known.addEventListener("change", () => { p.knownWords = known.value.trim(); autoSave(p); });
    const rate = h("input", { type: "range", min: "0.5", max: "1.3", step: "0.05", value: p.rate });
    const pitch = h("input", { type: "range", min: "0.7", max: "1.6", step: "0.05", value: p.pitch });
    const vol = h("input", { type: "range", min: "0", max: "1", step: "0.05", value: p.volume == null ? 1 : p.volume });
    const slide = (inp, key) => { inp.addEventListener("change", () => { p[key] = +inp.value; autoSave(p); }); return inp; };
    slide(rate, "rate"); slide(pitch, "pitch"); slide(vol, "volume");
    const tog = (key, lab, extra) => {
      const c = h("input", { type: "checkbox", style: "width:28px;height:28px" }); c.checked = !!p[key];
      c.onchange = () => { p[key] = c.checked; if (extra) extra(); autoSave(p); };
      return h("label", { class: "row", style: "font-size:18px;font-weight:700;margin:4px 0" }, c, lab);
    };
    const goalTog = (id, lab) => {
      const c = h("input", { type: "checkbox", style: "width:28px;height:28px" }); c.checked = (p.goals || []).includes(id);
      c.onchange = () => { p.goals = p.goals || []; const i = p.goals.indexOf(id); if (c.checked && i < 0) p.goals.push(id); if (!c.checked && i >= 0) p.goals.splice(i, 1); autoSave(p); };
      return h("label", { class: "row", style: "font-size:18px;font-weight:700;margin:4px 0" }, c, lab);
    };
    const bilingual = h("input", { type: "checkbox", style: "width:28px;height:28px" }); bilingual.checked = !!p.bilingual;
    bilingual.onchange = () => { p.bilingual = bilingual.checked; autoSave(p); };
    add(el,
      h("h3", { style: "margin-top:0" }, T("profileTitle")),
      h("p", { class: "note" }, T("profileLead")),
      h("div", { class: "row" },
        p.photo ? h("img", { src: p.photo, style: "width:110px;height:110px;border-radius:50%;object-fit:cover" }) : h("div", { class: "ph", style: "width:110px;height:110px;border-radius:50%;background:#2c5d78;color:#fff;display:flex;align-items:center;justify-content:center;font-size:50px;font-weight:900" }, (p.name || "?")[0]),
        h("div", null, pin, h("button", { class: "btn", onclick: () => pin.click() }, T("addPhoto")), " ",
          p.photo ? h("button", { class: "btn warn sm", onclick: () => { p.photo = ""; autoSave(p); renderAdmin("student"); } }, T("removePhoto")) : null,
          h("p", { style: "color:#555;font-size:15px" }, T("photoNote")))),
      h("div", { class: "row" },
        h("label", { class: "field", style: "flex:1" }, T("firstName"), name),
        h("label", { class: "field" }, T("age"), age),
        h("label", { class: "field" }, T("grade"), grade)),
      h("h3", null, T("comm")),
      choiceGrid(p, "comm", [["pre", T("commPre")], ["words", T("commWords")], ["phrases", T("commPhrases")], ["sentences", T("commSentences")]], v => { applyComm(p, v); autoSave(p); renderAdmin("student"); }),
      h("h3", null, T("reading")),
      choiceGrid(p, "reading", [["pictures", T("readPics")], ["some", T("readSome")], ["reads", T("readReads")]], v => { p.reading = v; autoSave(p); renderAdmin("student"); }),
      h("h3", null, T("motor")),
      choiceGrid(p, "tapSize", [["large", T("tapLarge")], ["xl", T("tapXl")]], v => { p.tapSize = v; autoSave(p); renderAdmin("student"); }),
      tog("biggerTargets", T("bigger")),
      tog("scan", T("scanning")),
      h("h3", null, T("vision")),
      tog("hiContrast", T("hiContrast")), tog("bigSymbols", T("bigSymbols")),
      h("h3", null, T("voiceSec")),
      h("div", { class: "row" }, h("label", { class: "field", style: "flex:1" }, T("speed"), rate), h("label", { class: "field", style: "flex:1" }, T("pitch"), pitch), h("label", { class: "field", style: "flex:1" }, T("volume"), vol)),
      h("h3", null, T("sensory")),
      tog("calmColors", T("calmColors")), tog("reduceMotion", T("reduceMotion")),
      tog("chime", T("chime")), tog("celebrate", T("celebrate")), tog("greet", T("greet")),
      h("h3", null, T("favorites")),
      fav, h("p", { style: "color:#555" }, T("favoritesNote")),
      h("h3", null, T("known")),
      known, h("p", { style: "color:#555" }, T("knownNote")),
      h("h3", null, T("goals")),
      goalTog("requesting", T("goalAsk")), goalTog("yesno", T("goalYn")), goalTog("greetings", T("goalHi")),
      h("h3", null, T("languages")),
      h("p", { style: "color:#555" }, T("boardLang")),
      choiceGrid(p, "lang", [["en", T("langEn")], ["es", T("langEs")]], v => { p.lang = v; p.voiceURI = ""; autoSave(p); renderAdmin("student"); }),
      h("label", { class: "row", style: "font-size:18px;font-weight:700" }, bilingual, T("langBoth")),
      h("p", { class: "saved-dot", id: "profSaved" }, "✓ " + T("saved")));
  }

  function admStudents(el) {
    const name = h("input", { type: "text", placeholder: "First name" });
    add(el, 
      h("p", null, "Each student has their own board settings, words, and data. Switch students any time: hold the student's name (top left) for 1 second."),
      h("div", { class: "btngrid" }, S.profiles.map(p => h("div", { class: "mini" },
        p.photo ? h("img", { src: p.photo, style: "width:44px;height:44px;border-radius:50%;object-fit:cover" }) : h("span", { class: "emoji" }, "🙂"),
        h("span", { style: "flex:1" }, p.name + (p.id === S.current ? " ✓" : "")),
        h("button", { class: "btn sm", onclick: () => { S.current = p.id; save(); sentence = []; renderAdmin("student"); } }, "Open")))),
      h("h3", null, "Add a student"),
      h("div", { class: "row" }, h("label", { class: "field", style: "flex:1" }, name),
        h("button", { class: "btn ok", onclick: () => { const n = name.value.trim(); if (!n) return; const np = blankProfile(n); S.profiles.push(np); S.current = np.id; save(); renderAdmin("student"); toast("Added " + n); } }, "+ Add")),
      P() ? h("div", null, h("h3", null, "Remove " + P().name),
        h("button", { class: "btn warn", onclick: () => { if (!confirm(T("deleteConfirm"))) return; S.profiles = S.profiles.filter(x => x.id !== S.current); S.current = S.profiles[0] ? S.profiles[0].id : null; save(); if (!S.current) { $("#adm").remove(); renderWelcome(); } else renderAdmin("students"); } }, "Delete this student")) : null);
  }
  function admVoice(el, p) {
    loadVoices();
    const lang = p.lang === "es" ? "es" : "en";
    const ranked = VOICE.rank(voices, lang);
    const onBtn = h("button", { class: "bigtoggle" + (p.voiceOn === false ? " off" : " on"), id: "voiceToggle", "aria-pressed": p.voiceOn === false ? "false" : "true",
      onclick: () => { setVoiceOn(p, p.voiceOn === false); renderAdmin("voice"); } },
      h("span", { class: "emoji" }, p.voiceOn === false ? "🔇" : "🔊"), p.voiceOn === false ? "Voice is OFF — messages show as big text" : "Voice is ON");
    const vsel = h("select", { id: "voiceSel" }, h("option", { value: "" }, "Automatic — most natural voice" + (ranked[0] ? " (" + ranked[0].name + ")" : "")),
      ranked.map((v, i) => h("option", { value: v.voiceURI }, (i === 0 ? "★ " : "") + v.name + " (" + v.lang + ")")));
    vsel.value = p.voiceURI || "";
    const rate = h("input", { type: "range", min: "0.5", max: "1.3", step: "0.05", value: p.rate });
    const pitch = h("input", { type: "range", min: "0.7", max: "1.6", step: "0.05", value: p.pitch });
    const apply = () => { p.voiceURI = vsel.value; p.rate = +rate.value; p.pitch = +pitch.value; save(); };
    const tog = (k, txt) => { const c = h("input", { type: "checkbox", style: "width:28px;height:28px" }); c.checked = !!p[k]; c.onchange = () => { p[k] = c.checked; save(); }; return h("label", { class: "row", style: "font-size:19px;font-weight:700" }, c, txt); };
    add(el,
      onBtn,
      h("div", { class: "row" }, h("label", { class: "field", style: "flex:1" }, "Voice (best first)", vsel)),
      h("div", { class: "row" }, h("button", { class: "btn ok", id: "testVoice", onclick: () => { apply(); say(p.lang === "es" ? "Hola, quiero uvas, por favor." : "Hi, I want grapes, please.", p, { force: true }); } }, "▶ Test voice")),
      h("div", { class: "row" }, h("label", { class: "field", style: "flex:1" }, "Speed (slower is clearer)", rate), h("label", { class: "field", style: "flex:1" }, "Pitch", pitch)),
      h("div", { class: "row" }, h("button", { class: "btn", id: "voiceNatural", onclick: () => { rate.value = VOICE.NATURAL.rate; pitch.value = VOICE.NATURAL.pitch; vsel.value = ""; apply(); } }, "Reset to natural"), h("button", { class: "btn", onclick: apply }, "Save")),
      tog("chime", "Soft chime when he talks"), tog("celebrate", "Gentle sparkles when he answers a question"), tog("greet", "Chispi says hi when the board opens"),
      h("p", { class: "note" }, "Chispali picks the most natural voice on this device: Enhanced, Premium, Neural or Siri voices on iPad and iPhone, and Google or Microsoft natural voices on Android and computers. For Spanish it prefers es-US or es-MX. On the iPad you can download better voices: Settings › Accessibility › Spoken Content › Voices › pick a voice › Enhanced. Then raise the volume and turn off the silent switch."));
  }
  function admPlaces(el, p) {
    const sc = CTX.schedule(p); p.schedule = p.schedule || {};
    const set = (k, v) => { p.schedule = Object.assign({}, CTX.schedule(p), { [k]: v }); save(); };
    const tm = (label, get, put) => h("label", { class: "field", style: "min-width:130px" }, label, h("input", { type: "time", value: get, onchange: e => put(e.target.value) }));
    const rng = (k, label) => [tm(label + " start", sc[k][0], v => set(k, [v, CTX.schedule(p)[k][1]])), tm(label + " end", sc[k][1], v => set(k, [CTX.schedule(p)[k][0], v]))];
    add(el,
      h("p", { class: "note" }, "The board suggests a place from the clock (Classroom, Recess, Lunch, Bus, Home). Anyone can change it with the 📍 button, or tap Auto. Core words never move."),
      h("div", { class: "row" }, tm("School starts", sc.schoolStart, v => set("schoolStart", v)), tm("School ends", sc.schoolEnd, v => set("schoolEnd", v))),
      h("div", { class: "row" }, ...rng("recess", "Recess"), ...rng("lunch", "Lunch")),
      h("p", { style: "color:#555" }, "Right now: " + CTX.byId(CTX.suggest(p)).en + " (suggested)."));
  }
  function admBoard(el, p) {
    const hint = levelHint(p);
    const lv = n => h("button", { class: "btn" + (p.level === n ? " pri" : ""), onclick: () => { p.level = n; save(); renderAdmin("board"); } },
      n === 1 ? "Level 1 · fewer, big choices" : n === 2 ? "Level 2 · more words" : "Level 3 · full board + sentences");
    const stripC = h("input", { type: "checkbox", style: "width:28px;height:28px" }); stripC.checked = p.strip || p.level >= 3; stripC.disabled = p.level >= 3;
    stripC.onchange = () => { p.strip = stripC.checked; save(); };
    // add custom button
    const lbl = h("input", { type: "text", placeholder: "Word (ex: Takis)" }), emo = h("input", { type: "text", placeholder: "Emoji (ex: 🌶️)", style: "width:160px" });
    const cat = h("select", null, [["noun", "Thing (orange)"], ["verb", "Action (green)"], ["feel", "Feeling (blue)"], ["people", "Person (yellow)"], ["place", "Place"], ["social", "Social (pink)"]].map(o => h("option", { value: o[0] }, o[1])));
    let pic = "";
    const pin = photoInput(d => { pic = d; toast("Picture added"); }, 200);
    const all = allButtons(p).filter(b => !["yes", "no"].includes(b.id));
    add(el, 
      hint ? h("p", { class: "note yellow" }, "🔔 " + p.name + " is using lots of words. Ready to try Level " + hint + "? ",
        h("button", { class: "btn sm ok", onclick: () => { p.level = hint; save(); renderAdmin("board"); } }, "Yes, level up"), " ",
        h("button", { class: "btn sm", onclick: () => { p.levelHintDismissed = Date.now(); save(); renderAdmin("board"); } }, "Not yet")) : null,
      h("h3", null, "Level"), h("div", { class: "row" }, lv(1), lv(2), lv(3)),
      h("p", { style: "color:#555" }, "Buttons never move. Levels only hide or show buttons in their same spots, so he keeps his motor memory."),
      h("label", { class: "row", style: "font-size:19px;font-weight:700" }, stripC, "Sentence strip (taps build “I want grapes”, then Speak)"),
      h("h3", null, "Hide or show buttons"), h("p", { style: "color:#555" }, "Tap to hide a button for " + p.name + " (it leaves an empty space)."),
      h("div", { class: "btngrid" }, all.map(b => h("button", { class: "mini" + ((p.hidden || []).includes(b.id) ? " off" : ""),
        onclick: () => { const i = p.hidden.indexOf(b.id); i >= 0 ? p.hidden.splice(i, 1) : p.hidden.push(b.id); save(); renderAdmin("board"); } },
        b.img ? h("img", { src: b.img, style: "width:30px;height:30px" }) : h("span", { class: "emoji" }, b.e), label(p, b)))),
      h("h3", null, "Add a word (goes on the “My words” page)"),
      h("div", { class: "row" }, h("label", { class: "field", style: "flex:1" }, "Word", lbl), h("label", { class: "field" }, "Emoji", emo), h("label", { class: "field" }, "Color", cat)),
      h("div", { class: "row" }, pin, h("button", { class: "btn", onclick: () => pin.click() }, "📷 Use a real photo instead"),
        h("button", { class: "btn ok", onclick: () => {
          const w = lbl.value.trim(); if (!w) return;
          if ((p.custom || []).length >= 10) { toast("My words is full (10). Remove one first."); return; }
          p.custom.push({ id: "c" + Date.now().toString(36), en: w, es: w, e: emo.value.trim() || "⭐", img: pic, cat: cat.value, lvl: 1 });
          save(); toast("Added " + w); renderAdmin("board");
        } }, "+ Add word")),
      (p.custom || []).length ? h("div", { class: "btngrid" }, p.custom.map(c => h("div", { class: "mini" },
        c.img ? h("img", { src: c.img, style: "width:30px;height:30px" }) : h("span", { class: "emoji" }, c.e), h("span", { style: "flex:1" }, c.en),
        h("button", { class: "btn sm warn", onclick: () => { p.custom = p.custom.filter(x => x.id !== c.id); save(); renderAdmin("board"); } }, "✕")))) : null);
  }
  function admData(el, p) {
    const s7 = stats(p, 7), s30 = stats(p, 30);
    const fixedOrder = allButtons(p);
    const top = Object.entries(p.counts).sort((a, b) => b[1] - a[1]).slice(0, 12);
    const max = top.length ? top[0][1] : 1;
    const nameOf = id => { const b = fixedOrder.find(x => x.id === id); return b ? (b.e || "") + " " + label(p, b) : id; };
    const recent = p.log.slice(-40).reverse();
    add(el, 
      h("p", { class: "note" }, "Data stays on this iPad. Export CSV for IEP notes (it includes first name only)."),
      h("div", { class: "row" },
        h("div", { class: "mini", style: "flex-direction:column;align-items:flex-start;font-size:18px" }, h("b", null, "Last 7 days"), s7.taps + " taps · " + s7.words + " different words · " + s7.days + " days"),
        h("div", { class: "mini", style: "flex-direction:column;align-items:flex-start;font-size:18px" }, h("b", null, "Answered questions (7 days)"), s7.answered + " answers · " + s7.lit + " used a lit-up button"),
        h("div", { class: "mini", style: "flex-direction:column;align-items:flex-start;font-size:18px" }, h("b", null, "Last 30 days"), s30.taps + " taps · " + s30.words + " words")),
      h("h3", null, "Most used words"),
      top.length ? h("div", null, top.map(([id, n]) => h("div", { class: "barrow" }, h("span", { style: "width:190px" }, nameOf(id)), h("div", { class: "bar", style: "width:" + Math.max(8, 420 * n / max) + "px" }), h("b", null, n)))) : h("p", null, "No taps yet."),
      h("div", { class: "row" },
        h("button", { class: "btn ok", onclick: () => exportCSV(p) }, "⬇️ " + T("exportCsv")),
        h("button", { class: "btn", onclick: exportBackup }, "💾 " + T("backup")),
        importBtn(),
        h("button", { class: "btn warn", onclick: () => { if (confirm("Clear all usage data for " + p.name + "?")) { p.log = []; p.counts = {}; save(); renderAdmin("data"); } } }, "Clear " + p.name + "'s data")),
      h("h3", null, "Recent (newest first)"),
      h("table", { class: "log" }, h("tr", null, h("th", null, "When"), h("th", null, "Word"), h("th", null, "Question asked")),
        recent.map(x => h("tr", null, h("td", null, new Date(x.t).toLocaleString([], { month: "numeric", day: "numeric", hour: "numeric", minute: "2-digit" })), h("td", null, x.w), h("td", null, x.q ? x.q + (x.m === "lit" ? " ✓" : "") : "")))));
  }
  function download(name, text, type) {
    const blob = new Blob([text], { type });
    const a = h("a", { href: URL.createObjectURL(blob), download: name }); document.body.appendChild(a); a.click(); setTimeout(() => a.remove(), 500);
  }
  function exportCSV(p) {
    const rows = [["date", "time", "student", "word", "page", "question_asked", "answered_with_lit_button"]];
    const q = s => '"' + String(s || "").replace(/"/g, '""') + '"';
    p.log.forEach(x => { const d = new Date(x.t); rows.push([d.toLocaleDateString(), d.toLocaleTimeString(), p.name, x.w, x.pg, x.q, x.q ? (x.m === "lit" ? "yes" : "no") : ""]); });
    download("Chispali_" + p.name + "_" + new Date().toISOString().slice(0, 10) + ".csv", rows.map(r => r.map(q).join(",")).join("\n"), "text/csv");
  }
  function exportBackup() { download("Chispali_backup_" + new Date().toISOString().slice(0, 10) + ".json", JSON.stringify(Object.assign({}, S, { ai: Object.assign({}, S.ai, { key: "" }) })), "application/json"); }
  function importBtn() {
    const inp = h("input", { type: "file", accept: ".json,application/json", style: "display:none" });
    inp.onchange = () => { const f = inp.files[0]; if (!f) return; f.text().then(t => { try { const d = JSON.parse(t); if (!d.profiles) throw 0; if (!confirm(T("replaceBackup"))) return; d.ai = S.ai; S = d; save(); renderAdmin("students"); toast(T("restored")); } catch (e) { toast(T("notBackup")); } }); };
    return h("span", null, inp, h("button", { class: "btn", onclick: () => inp.click() }, "📂 " + T("restore")));
  }
  function admTyping(el, p) {
    const chk = (k, txt, extra) => { const c = h("input", { type: "checkbox", style: "width:28px;height:28px" }); c.checked = !!p[k]; c.onchange = () => { p[k] = c.checked; save(); if (extra) extra(); }; return h("label", { class: "row", style: "font-size:19px;font-weight:700" }, c, txt); };
    const sel = (k, opts) => { const x = h("select", null, opts.map(o => h("option", { value: o[0] }, o[1]))); x.value = p[k]; x.onchange = () => { p[k] = x.value; save(); }; return x; };
    add(el,
      h("p", { class: "note" }, "A “Type” tab with a big keyboard. Letters, words and sentences speak. Picture word prediction: type “gr” and GRAPES 🍇 appears. It learns the words " + p.name + " types and what he types after each word."),
      chk("typeOn", "Show the Type tab for " + p.name, () => { if (!p.typeOn && page === "type") page = "fav"; }),
      h("div", { class: "row" },
        h("label", { class: "field" }, "Keyboard layout", sel("kb", [["abc", "ABC order (default, easiest to find letters)"], ["qwerty", "QWERTY (like a computer)"]])),
        h("label", { class: "field" }, "When he taps a letter", sel("typeSound", [["name", "Say the letter name"], ["sound", "Say the letter sound (approximate)"], ["off", "Silent"]]))),
      chk("speakWords", "Speak each word when he taps space"),
      chk("scan", "Show the Partner scanning button (👆) on the board"),
      h("p", { style: "color:#555" }, "Vowels are yellow so they are easy to spot. Taps in Model mode are never counted as his. Learned typed words: " + (Object.keys(p.typed).length ? Object.keys(p.typed).slice(0, 30).join(", ") : "none yet")),
      Object.keys(p.typed).length ? h("button", { class: "btn warn sm", onclick: () => { p.typed = {}; p.bigram = {}; save(); renderAdmin("typing"); } }, "Forget learned typed words") : null);
  }
  function admAI(el) {
    const en = h("input", { type: "checkbox", style: "width:28px;height:28px" }); en.checked = !!S.ai.enabled;
    const hints = h("input", { type: "checkbox", style: "width:28px;height:28px" }); hints.checked = !!S.ai.hints;
    const ep = h("input", { type: "text", value: S.ai.endpoint || "", placeholder: "https://your-proxy.example/v1/chat/completions", autocomplete: "off" });
    const md = h("input", { type: "text", value: S.ai.model || "gpt-4o-mini" });
    const key = h("input", { type: "password", value: S.ai.key || "", placeholder: T("aiKey"), autocomplete: "off" });
    const out = h("p", { class: "note", style: "display:none" });
    const grab = () => { S.ai = { enabled: en.checked, hints: hints.checked, endpoint: ep.value.trim(), model: md.value.trim(), key: key.value.trim() }; save(); };
    add(el,
      h("h3", { style: "margin-top:0" }, T("aiOfflineTitle")),
      h("p", { class: "note" }, T("aiOfflineNote")),
      h("h3", null, T("aiOnlineTitle")),
      h("p", null, T("aiOnlineNote")),
      h("p", { class: "note yellow" }, T("aiWarn")),
      h("label", { class: "row", style: "font-size:19px;font-weight:700" }, en, T("aiUse")),
      h("label", { class: "row", style: "font-size:19px;font-weight:700" }, hints, T("aiHints")),
      h("div", { class: "row" }, h("label", { class: "field", style: "flex:1" }, T("aiEndpoint"), ep)),
      h("div", { class: "row" }, h("label", { class: "field", style: "flex:1" }, T("aiModel"), md)),
      h("div", { class: "row" }, h("label", { class: "field", style: "flex:1" }, T("aiKey"), key)),
      h("div", { class: "row" },
        h("button", { class: "btn ok", onclick: () => { grab(); toast(T("saved")); } }, T("save")),
        h("button", { class: "btn", onclick: async () => { grab(); out.style.display = ""; out.textContent = "…"; try { const r = await aiSuggest("Do you want grapes or a break?", P() || { comm: "", level: 1, favoritesText: "", knownWords: "", goals: [] }, ["yes", "no", "grapes", "break", "water"], [{ id: "yes", en: "yes" }, { id: "no", en: "no" }, { id: "grapes", en: "grapes" }, { id: "break", en: "break" }, { id: "water", en: "water" }]); out.textContent = r.length ? "✅ " + T("aiWorks") + " " + r.join(", ") : T("aiBad"); } catch (e) { out.textContent = "❌ " + T("aiFail") + " (" + (e.message || e) + ")"; } } }, T("aiTest"))),
      out);
  }

  function admAbout(el) {
    add(el,
      h("h3", { style: "margin-top:0" }, T("aboutTitle")),
      h("ul", { style: "font-size:18px;line-height:1.5" },
        h("li", null, T("about1")),
        h("li", null, T("about2")),
        h("li", null, T("about3")),
        h("li", null, T("about4")),
        h("li", null, T("about5")),
        h("li", null, T("about6")),
        h("li", null, T("about7"))),
      h("p", { class: "note" }, T("aboutPrivacy")),
      h("p", { style: "color:#666" }, "Chispali " + APP_VERSION + " · test version"));
  }

  // ---------- toast ----------
  function toast(msg) {
    const t = h("div", { style: "position:fixed;left:50%;bottom:30px;transform:translateX(-50%);background:#111;color:#fff;padding:14px 22px;border-radius:14px;font-size:20px;font-weight:700;z-index:999" }, msg);
    document.body.appendChild(t); setTimeout(() => t.remove(), 2200);
  }

  // ---------- boot ----------
  document.addEventListener("gesturestart", e => e.preventDefault());
  document.addEventListener("dblclick", e => e.preventDefault(), { passive: false });
  window.TB = { ask, typed: () => typed, state: () => S, say, renderBoard, renderAdmin, renderPicker, renderSetup, version: APP_VERSION, helperMode: () => helperMode, applyComm, adaptClass, setUiLang, openKeyboard: () => { if (page !== "type") toggleKeyboard(); }, openPlace, setPlace: id => { const p = P(); p.place = id; p.placeDay = CTX.dayKey(); save(); renderBoard(); }, pagesFor: () => pagesFor(P()), setVoiceOn: on => setVoiceOn(P(), on), _page: n => { page = n; renderGrid(P()); } };
  setInterval(() => { const p = P(); if (p && lastPlace && CTX.current(p) !== lastPlace && !document.querySelector(".ov") && page !== "type") renderBoard(); }, 60000);
  if (!S.profiles.length) renderWelcome();
  else { if (!P()) S.current = S.profiles[0].id; renderBoard(); if (P().greet) greet(); }

  if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
})();

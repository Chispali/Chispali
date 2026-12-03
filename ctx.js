/* Chispali v0.13 — "Where are we?" places, importance order, frequency promotion.
   Pure logic (no DOM) so it can be tested in Node and the browser.
   RULE: core words (pages core/core1/core2, the needs strip, YES/NO) NEVER move.
   Only fringe pages and fringe cells are reordered by place and by use. */
(function (root) {
  "use strict";
  const CORE_PAGES = ["core", "core1", "core2"];          // fixed motor-plan positions, always the first tabs
  const FRINGE_PAGES = ["feel", "fav", "places", "mine"]; // reorderable
  const C = (id, e, en, es, cat, lvl) => ({ id, e, en, es, cat: cat || "noun", lvl: lvl || 1 });
  // Place pages: 10 fringe cells per place (page id "here"). ids are generic, no student data.
  const HERE = {
    classroom: [C("pl_cl_work", "📝", "work", "trabajo"), C("pl_cl_pencil", "✏️", "pencil", "lápiz"), C("pl_cl_paper", "📄", "paper", "papel"), C("pl_cl_read", "📖", "read", "leer", "verb"), C("pl_cl_color", "🖍️", "color", "colorear", "verb"),
      C("pl_cl_cut", "✂️", "cut", "cortar", "verb", 2), C("pl_cl_sit", "🪑", "sit", "sentarme", "verb"), C("pl_cl_line", "🚪", "line up", "hacer fila", "verb", 2), C("pl_cl_turn", "🙋", "my turn", "mi turno", "social"), C("pl_cl_question", "❓", "question", "pregunta", "social", 2)],
    lunch: [C("pl_lu_hungry", "🤤", "hungry", "hambre", "feel"), C("pl_lu_milk", "🥛", "milk", "leche"), C("pl_lu_sandwich", "🥪", "sandwich", "sándwich"), C("pl_lu_fruit", "🍎", "fruit", "fruta"), C("pl_lu_juice", "🧃", "juice", "jugo"),
      C("pl_lu_napkin", "🧻", "napkin", "servilleta", "noun", 2), C("pl_lu_spoon", "🥄", "spoon", "cuchara", "noun", 2), C("pl_lu_snack", "🍪", "snack", "botana"), C("pl_lu_hot", "🔥", "too hot", "caliente", "feel", 2), C("pl_lu_yummy", "😋", "yummy", "rico", "feel")],
    recess: [C("pl_re_swing", "🪢", "swing", "columpio"), C("pl_re_slide", "🛝", "slide", "resbaladilla"), C("pl_re_ball", "⚽", "ball", "pelota"), C("pl_re_run", "🏃", "run", "correr", "verb"), C("pl_re_tag", "🏷️", "tag", "atrapadas", "noun", 2),
      C("pl_re_myturn", "🙋", "my turn", "mi turno", "social"), C("pl_re_yourturn", "👉", "your turn", "tu turno", "social", 2), C("pl_re_shade", "🌳", "shade", "sombra", "place", 2), C("pl_re_water", "🚰", "drink", "beber", "verb"), C("pl_re_line", "🚪", "line up", "hacer fila", "verb")],
    bathroom: [C("pl_ba_wash", "🧼", "wash hands", "lavar manos", "verb"), C("pl_ba_soap", "🫧", "soap", "jabón"), C("pl_ba_towel", "🧺", "towel", "toalla"), C("pl_ba_flush", "🚽", "flush", "jalar", "verb", 2), C("pl_ba_paper", "🧻", "toilet paper", "papel", "noun", 2),
      C("pl_ba_wait", "✋", "wait", "esperar", "social"), C("pl_ba_done", "✅", "I'm done", "ya terminé", "social"), C("pl_ba_helpme", "🙋", "help me", "ayúdame", "social"), C("pl_ba_privacy", "🚪", "privacy", "privacidad", "social", 3), C("pl_ba_clean", "✨", "clean", "limpio", "feel", 2)],
    home: [C("pl_ho_bed", "🛏️", "bed", "cama"), C("pl_ho_tv", "📺", "TV", "tele"), C("pl_ho_snack", "🍪", "snack", "botana"), C("pl_ho_bath", "🛁", "bath", "bañarme"), C("pl_ho_dinner", "🍝", "dinner", "cena"),
      C("pl_ho_toys", "🧸", "toys", "juguetes"), C("pl_ho_hug", "🤗", "hug", "abrazo", "social"), C("pl_ho_sleep", "😴", "sleep", "dormir", "verb"), C("pl_ho_yard", "🏡", "yard", "patio", "place", 2), C("pl_ho_story", "📚", "story", "cuento", "noun", 2)],
    speech: [C("pl_sp_talk", "🗣️", "talk", "hablar", "verb"), C("pl_sp_again", "🔁", "again", "otra vez", "social"), C("pl_sp_slow", "🐢", "slow", "despacio", "feel"), C("pl_sp_listen", "👂", "listen", "escuchar", "verb"), C("pl_sp_sound", "🔤", "sound", "sonido"),
      C("pl_sp_word", "💬", "word", "palabra"), C("pl_sp_mouth", "👄", "mouth", "boca", "noun", 2), C("pl_sp_good", "🌟", "good job", "buen trabajo", "social"), C("pl_sp_try", "💪", "try", "intentar", "verb"), C("pl_sp_turn", "🙋", "my turn", "mi turno", "social")],
    bus: [C("pl_bu_bus", "🚌", "bus", "autobús"), C("pl_bu_belt", "🪢", "seat belt", "cinturón"), C("pl_bu_window", "🪟", "window", "ventana"), C("pl_bu_sit", "🪑", "sit down", "sentarme", "verb"), C("pl_bu_driver", "🧑‍✈️", "driver", "chofer", "people"),
      C("pl_bu_home", "🏠", "going home", "ir a casa", "place"), C("pl_bu_school", "🏫", "school", "escuela", "place"), C("pl_bu_store", "🛒", "store", "tienda", "place", 2), C("pl_bu_wait", "✋", "wait", "esperar", "social"), C("pl_bu_loud", "🙉", "too loud", "mucho ruido", "feel")]
  };
  const PLACES = [
    { id: "classroom", e: "🏫", en: "Classroom", es: "Salón", order: ["here", "places", "feel", "fav", "mine"], pri: { places: ["classroom", "teacher", "aide", "friend"], feel: ["calm", "tired", "loud"], fav: ["computer", "ipad", "book"] } },
    { id: "lunch", e: "🍽️", en: "Lunch / Cafeteria", es: "Almuerzo", order: ["here", "fav", "places", "feel", "mine"], pri: { fav: ["oranges", "grapes", "strawberries", "apple"], places: ["friend", "aide"], feel: ["sick", "happy"] } },
    { id: "recess", e: "🛝", en: "Recess / Playground", es: "Recreo", order: ["here", "places", "feel", "fav", "mine"], pri: { places: ["friend", "park", "aide"], feel: ["happy", "mad", "tired"], fav: ["outside", "sensory", "music"] } },
    { id: "bathroom", e: "🚽", en: "Bathroom", es: "Baño", order: ["here", "feel", "places", "fav", "mine"], pri: { feel: ["hurts", "sick", "scared"], places: ["aide", "teacher"] } },
    { id: "home", e: "🏠", en: "Home", es: "Casa", order: ["here", "places", "fav", "feel", "mine"], pri: { places: ["mom", "dad", "home", "car"], fav: ["ipad", "music", "book", "grapes"], feel: ["happy", "tired", "hug"] } },
    { id: "speech", e: "🗣️", en: "Speech", es: "Terapia de habla", order: ["here", "feel", "fav", "places", "mine"], pri: { feel: ["happy", "calm", "scared"], fav: ["book", "music"], places: ["teacher", "friend"] } },
    { id: "bus", e: "🚌", en: "Bus / Community", es: "Autobús / Comunidad", order: ["here", "places", "feel", "fav", "mine"], pri: { places: ["car", "home", "classroom", "friend", "aide"], feel: ["scared", "loud", "calm"] } }
  ];
  const DEFAULT_ORDER = ["feel", "fav", "places", "mine"]; // no place chosen: original J.G.-board order
  // Default school schedule (Jefferson): recess 10:15–10:35, lunch 12:00. Editable per profile.
  const DEFAULT_SCHEDULE = { schoolStart: "08:00", schoolEnd: "14:30", recess: ["10:15", "10:35"], lunch: ["12:00", "12:30"], busMinutes: 30 };
  const PROMOTE_MIN = 3, PROMOTE_MAX = 3;

  const byId = id => PLACES.find(p => p.id === id) || null;
  const mins = s => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(s || "")); return m ? (+m[1]) * 60 + (+m[2]) : null; };
  function schedule(p) { return Object.assign({}, DEFAULT_SCHEDULE, (p && p.schedule) || {}); }
  // Suggest a place from the clock and the profile's schedule.
  function suggest(p, date) {
    const d = date || new Date(), s = schedule(p), t = d.getHours() * 60 + d.getMinutes(), wd = d.getDay();
    if (wd === 0 || wd === 6) return "home";
    const inr = r => { const a = mins(r && r[0]), b = mins(r && r[1]); return a != null && b != null && t >= a && t < b; };
    const st = mins(s.schoolStart), en = mins(s.schoolEnd), bm = +s.busMinutes || 30;
    if (inr(s.recess)) return "recess";
    if (inr(s.lunch)) return "lunch";
    if (st != null && en != null) {
      if (t >= st - bm && t < st) return "bus";
      if (t >= en && t < en + bm) return "bus";
      if (t < st - bm || t >= en + bm) return "home";
    }
    return "classroom";
  }
  const dayKey = d => { d = d || new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
  // The place in effect: a manual choice lasts until the end of that day or until "Auto" is tapped.
  function current(p, date) {
    if (p && p.place && p.placeDay === dayKey(date) && byId(p.place)) return p.place;
    return suggest(p, date);
  }
  const hasManual = (p, date) => !!(p && p.place && p.placeDay === dayKey(date) && byId(p.place));
  function hereCells(place) { return (HERE[place] || HERE.classroom).map(c => Object.assign({}, c)); }

  // Order the cells of one FRINGE page: place-priority words, then up to 3 often-used words, then the rest in original order.
  // Empty cells always stay at the end. Never call this for core pages.
  function orderCells(cells, pri, counts, isVisible, rank) {
    rank = rank || {};
    const vis = isVisible || (() => true);
    const real = cells.filter(Boolean), nulls = cells.length - real.length;
    const used = new Set(), out = [];
    (pri || []).forEach(id => { const c = real.find(x => x.id === id); if (c && vis(c) && !used.has(id)) { used.add(id); out.push(c); } });
    real.filter(c => !used.has(c.id) && vis(c) && (counts[c.id] || 0) >= PROMOTE_MIN)
      .map((c, i) => ({ c, i })).sort((a, b) => ((counts[b.c.id] || 0) + (rank[b.c.id] || 0)) - ((counts[a.c.id] || 0) + (rank[a.c.id] || 0)) || a.i - b.i)
      .slice(0, PROMOTE_MAX).forEach(x => { used.add(x.c.id); out.push(x.c); });
    real.forEach(c => { if (!used.has(c.id)) out.push(c); });
    for (let i = 0; i < nulls; i++) out.push(null);
    return out;
  }
  // Tab order: core tabs first and fixed, then fringe tabs by place (or original order when no place is used).
  function pageOrder(placeId, available) {
    const pl = byId(placeId);
    const fr = pl ? pl.order : DEFAULT_ORDER;
    const ids = [...CORE_PAGES, ...fr, ...FRINGE_PAGES, "here"];
    const seen = new Set(), out = [];
    ids.forEach(id => { if (available.includes(id) && !seen.has(id)) { seen.add(id); out.push(id); } });
    available.forEach(id => { if (!seen.has(id)) { seen.add(id); out.push(id); } });
    return out;
  }
  const api = { PLACES, HERE, CORE_PAGES, FRINGE_PAGES, DEFAULT_SCHEDULE, DEFAULT_ORDER, PROMOTE_MIN, PROMOTE_MAX, byId, suggest, current, hasManual, dayKey, hereCells, orderCells, pageOrder, schedule, mins };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.TB_CTX = api;
})(typeof window !== "undefined" ? window : globalThis);

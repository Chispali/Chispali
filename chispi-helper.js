/* Chispali v0.14 — Chispi's suggestions. Offline, rule-based (a simple sentence model + place phrases + usage).
   Not real AI: the UI calls them "suggestions". Pure logic, testable in Node. */
(function (root) {
  "use strict";
  // words (lowercase) the suggester knows: [word, emoji, kind]
  // kind: pron | want | need | feelv | modal | verb | obj | food | feel | social | place | q
  const K = {
    // pronouns
    i: ["🙂", "pron"], you: ["👉", "pron"], he: ["👦", "pron"], she: ["👧", "pron"], we: ["👫", "pron"],
    // starters
    want: ["🤲", "want"], need: ["❗", "need"], feel: ["💗", "feelv"], can: ["💪", "modal"], like: ["❤️", "want"],
    // verbs
    eat: ["🍽️", "verb"], drink: ["🥤", "verb"], play: ["🧩", "verb"], go: ["🚶", "verb"], see: ["👀", "verb"], get: ["🫴", "verb"], open: ["📂", "verb"],
    help: ["🙋", "verb"], stop: ["🛑", "verb"], look: ["👀", "verb"], make: ["🔨", "verb"], put: ["🫳", "verb"], read: ["📖", "verb"], run: ["🏃", "verb"], sleep: ["😴", "verb"],
    break: ["🛋️", "obj"], more: ["➕", "more"],
    // things
    water: ["💧", "food"], milk: ["🥛", "food"], juice: ["🧃", "food"], food: ["🍱", "food"], snack: ["🍪", "snack"], cookie: ["🍪", "snack"], sandwich: ["🥪", "food"],
    grapes: ["🍇", "snack"], oranges: ["🍊", "snack"], apple: ["🍎", "snack"], strawberries: ["🍓", "snack"], fruit: ["🍎", "snack"], lunch: ["🍽️", "food"], dinner: ["🍝", "food"],
    ipad: ["📱", "obj"], music: ["🎵", "obj"], book: ["📖", "obj"], ball: ["⚽", "obj"], toy: ["🧸", "obj"], toys: ["🧸", "obj"], pencil: ["✏️", "obj"], swing: ["🪢", "obj"], slide: ["🛝", "obj"],
    bathroom: ["🚽", "place"], home: ["🏠", "place"], outside: ["🌳", "place"], classroom: ["🏫", "place"], park: ["🛝", "place"], bus: ["🚌", "place"], store: ["🛒", "place"],
    mom: ["👩", "people"], dad: ["👨", "people"], teacher: ["🧑‍🏫", "people"], friend: ["🧒", "people"],
    // feelings
    happy: ["😀", "feel"], sad: ["😢", "feel"], mad: ["😠", "feel"], sick: ["🤒", "feel"], tired: ["😴", "feel"], hurt: ["🤕", "feel"], scared: ["😨", "feel"], calm: ["😌", "feel"], hungry: ["🤤", "feel"], thirsty: ["🥤", "feel"], cold: ["🥶", "feel"], hot: ["🥵", "feel"],
    // social
    please: ["🙏", "social"], "thank you": ["💛", "social"], hello: ["👋", "social"], goodbye: ["👋", "social"], yes: ["👍", "social"], no: ["✋", "social"], done: ["🙌", "social"],
    "all done": ["🙌", "social"], again: ["🔁", "social"], wait: ["✋", "social"], "help me": ["🙋", "social"]
  };
  const KIND = w => (K[w] || [null, "other"])[1];
  // grammar facts per word: [takesArticle?, ing-form, past-form]
  const ART = new Set(["cookie", "snack", "sandwich", "ipad", "book", "ball", "toy", "pencil", "break", "story", "song", "apple", "apple slices"]);

  // ---------- sentence starters (built-in) ----------
  const STARTERS = [
    { w: "I want", e: "🤲", kind: "want" }, { w: "I need", e: "❗", kind: "need" }, { w: "I feel", e: "💗", kind: "feelv" },
    { w: "Can I", e: "💪", kind: "modal" }, { w: "I like", e: "❤️", kind: "want" }, { w: "I don't want", e: "🚫", kind: "want" }
  ];
  // what follows each starter (by kind)
  const AFTER = {
    want: ["eat", "drink", "play", "go", "more", "help", "break", "snack", "cookie", "ipad", "music", "book"],
    need: ["help", "break", "bathroom", "water", "more"],
    feelv: ["happy", "sad", "mad", "tired", "sick", "scared", "hungry", "thirsty", "hurt"],
    modal: ["go", "play", "eat", "help", "see", "get"],
    verb: ["cookie", "snack", "grapes", "water", "milk", "juice", "ipad", "book", "ball", "outside", "home", "music"],
    pron: ["want", "need", "feel", "like"],
    obj: ["please", "more", "again"], snack: ["please", "more"], food: ["please", "more"],
    feel: ["please", "help me"], social: [], place: ["please"], more: ["snack", "grapes", "water", "play", "music"],
    other: ["please"]
  };
  const VERB_AFTER = ["cookie", "snack", "grapes", "water", "milk", "juice", "ipad", "book", "ball", "music", "outside", "home"];
  // ---------- quick phrases per place ----------
  const PHRASES = {
    classroom: [["I need help", "🙋"], ["I'm all done", "🙌"], ["Can I go to the bathroom?", "🚽"], ["I need a break", "🛋️"], ["My turn", "🙋"], ["I have a question", "❓"]],
    lunch: [["I'm hungry", "🤤"], ["I want more", "➕"], ["I want milk", "🥛"], ["I want water", "💧"], ["Can I have a snack?", "🍪"], ["All done", "🙌"]],
    recess: [["Can I play?", "🧩"], ["My turn", "🙋"], ["I want to swing", "🪢"], ["I need a break", "🛋️"], ["I'm thirsty", "🥤"], ["Come play with me", "🧒"]],
    bathroom: [["I need to go to the bathroom", "🚽"], ["Help me", "🙋"], ["I'm done", "✅"], ["I want to wash my hands", "🧼"], ["Wait", "✋"], ["Can I go now?", "🚪"]],
    home: [["I want to eat", "🍽️"], ["I want to sleep", "😴"], ["I want a hug", "🤗"], ["I want my iPad", "📱"], ["I'm tired", "😴"], ["I love you", "❤️"]],
    speech: [["Say it again", "🔁"], ["I can try", "💪"], ["My turn", "🙋"], ["Help me", "🙋"], ["Good job", "🌟"], ["I want to listen", "👂"]],
    bus: [["I want to go home", "🏠"], ["I'm ready", "✅"], ["I need help", "🙋"], ["Too loud", "🙉"], ["Stop", "🛑"], ["I'm okay", "👍"]]
  };
  // things the place makes likely (for next-word suggestions)
  const PLACE_NEXT = {
    classroom: ["break", "help", "pencil", "book", "ipad", "work"], lunch: ["milk", "water", "snack", "sandwich", "juice", "fruit"],
    recess: ["swing", "slide", "ball", "play", "friend", "water"], bathroom: ["help", "wash", "all done", "wait"], home: ["mom", "dad", "ipad", "snack", "sleep", "hug"],
    speech: ["again", "listen", "try"], bus: ["home", "stop", "help"]
  };

  const wordsOf = t => { const x = norm(t); return x ? x.split(" ") : []; };
  const PARTIAL_EXCLUDE = new Set(["can", "not", "yes", "no", "to", "a", "the", "and", "is"]);
  const norm = s => String(s || "").toLowerCase().replace(/[^a-záéíóúñü' ]/g, " ").replace(/\s+/g, " ").trim();
  const sym = w => (K[w] || ["💬"])[0];

  // ---------- grammar smoothing (simple sequences -> natural sentence) ----------
  // verb/action words that follow "want/need/like" as "want TO eat"
  const ACTION = new Set(["eat", "drink", "play", "go", "see", "get", "open", "read", "run", "sleep", "look", "make", "put", "wash", "swing", "draw", "write", "watch", "listen", "talk", "color", "cut", "sit", "jump", "hug"]);
  const WANT = new Set(["want", "need", "like"]);
  const PRON = new Set(["i", "you", "he", "she", "we", "they"]);
  const AN = new Set(["apple", "oranges", "ipad", "apple slices", "egg", "ice cream", "animal", "orange"]);
  const PLACES_TO = new Set(["bathroom", "classroom", "home", "park", "store", "outside", "recess", "speech", "school", "yard", "library", "office", "bus"]);
  const PLACE_WITH_THE = new Set(["bathroom", "classroom", "park", "store", "library", "office", "bus", "speech"]);
  const NEEDS_NO_TO = new Set(["help", "break", "more", "water"]);     // "I need help", never "I need to help"
  function joinMulti(w) {
    const o = [];
    for (let i = 0; i < w.length; i++) { const two = w[i] + " " + (w[i + 1] || ""); if (two === "all done" || two === "thank you" || two === "help me" || two === "apple slices") { o.push(two); i++; } else o.push(w[i]); }
    return o;
  }
  function article(w) { return AN.has(w) || /^[aeiou]/.test(w) ? (/^[aeiou]/.test(w) ? "an" : "a") : "a"; }
  // Grammar-smooth a simple sequence. Returns { text, changed }.
  function smooth(input) {
    let w = joinMulti(wordsOf(input));
    if (!w.length) return { text: "", changed: false };
    const raw = w.join(" ");
    let out = w.slice();
    // 1) subject "I"
    if (!PRON.has(out[0]) && (WANT.has(out[0]) || out[0] === "feel" || out[0] === "can")) out.unshift("i");
    // 2) want/need/like + action verb -> + to   (not for "need help", "need break", "like music")
    for (let i = 0; i < out.length - 1; i++) {
      if (WANT.has(out[i]) && ACTION.has(out[i + 1]) && !(out[i] === "need" && NEEDS_NO_TO.has(out[i + 1])) && !(out[i] === "like" && !["play", "eat", "go", "see", "read"].includes(out[i + 1]))) {
        out.splice(i + 1, 0, "to"); i++;
      }
    }
    // 3) "go bathroom" -> "go to the bathroom"; "go home" -> "go home"
    for (let i = 0; i < out.length - 1; i++) {
      if (out[i] === "go" && PLACES_TO.has(out[i + 1]) && out[i + 1] !== "home" && out[i + 1] !== "outside") {
        const ins = PLACE_WITH_THE.has(out[i + 1]) ? ["to", "the"] : ["to"]; out.splice(i + 1, 0, ...ins); i += ins.length;
      }
    }
    // 4) article before countable object right after a verb
    for (let i = 0; i < out.length - 1; i++) {
      const nx = out[i + 1];
      if (ART.has(nx) && (ACTION.has(out[i]) || WANT.has(out[i]) || out[i] === "to") && !(WANT.has(out[i]) && ACTION.has(nx) && nx !== "swing")) out.splice(i + 1, 0, article(nx));
    }
    let text = out.join(" ");
    text = text.charAt(0).toUpperCase() + text.slice(1);
    text = text.replace(/\bi\b/g, "I");
    return { text, changed: norm(text) !== raw };
  }

  // ---------- next-word suggestions ----------
  // state: { text: message text, place, counts:{word->n}, recent:[words], hour, typed partial? }
  function suggest(state, n) {
    n = n || 4;
    const text = String(state.text || "");
    const endsSpace = !text || /\s$/.test(text);
    const ws = norm(text).split(" ").filter(Boolean);
    let partial = endsSpace ? "" : (ws.pop() || "");
    // a tapped/finished word ("I want") is not a half-typed word; only letters that no known word matches exactly count as partial
    if (partial && !state.partial && (K[partial] || PARTIAL_EXCLUDE.has(partial))) { ws.push(partial); partial = ""; }
    if (partial && state.partial && ws.length === 0 && STARTERS.some(x => x.w.toLowerCase() === partial)) partial = "";
    const last = ws[ws.length - 1] || "", prev = ws[ws.length - 2] || "";
    const out = [];
    const push = (w, why, kind) => {
      w = String(w || "").toLowerCase();
      if (!w || out.some(o => o.w === w)) return;
      if (partial && !w.startsWith(partial)) return;
      out.push({ w, e: sym(w), why: why || "", kind: kind || KIND(w) });
    };
    // typed a partial word -> completion from vocab lists
    if (partial) {
      Object.keys(K).forEach(k => push(k, "word"));
      Object.entries(state.counts || {}).forEach(([k]) => push(k, "history"));
      const score = w => (state.counts && state.counts[w]) || 0;
      out.sort((a, b) => score(b.w) - score(a.w) || a.w.localeCompare(b.w));
      return out.slice(0, n);
    }
    if (!ws.length) {
      STARTERS.forEach(s => { if (!out.some(o => o.w === s.w)) out.push({ w: s.w, e: s.e, why: "starter", kind: "starter" }); });
      // top used words from history
      Object.entries(state.counts || {}).sort((a, b) => b[1] - a[1]).forEach(([k]) => { if (out.length < n + 2) push(k, "history"); });
      return out.slice(0, n + 1);
    }
    // last word kind
    const lk = KIND(last);
    let base = [];
    if (lk === "pron") base = AFTER.pron;
    else if (lk === "want" || lk === "need" || lk === "feelv" || lk === "modal") base = AFTER[lk];
    else if (lk === "verb") base = VERB_AFTER;
    else base = AFTER[lk] || ["please"];
    base.forEach(w => push(w, "grammar"));
    (PLACE_NEXT[state.place] || []).forEach(w => { if (out.length < n + 2) push(w, "place"); });
    // usage-learned: what this student said after `last`
    const bi = (state.bigram && state.bigram[last]) || {};
    Object.entries(bi).sort((a, b) => b[1] - a[1]).slice(0, 3).forEach(([w]) => push(w, "history"));
    return out.slice(0, n);
  }
  function phrases(place) { return (PHRASES[place] || PHRASES.classroom).map(([t, e]) => ({ w: t, e })); }
  // a suggestion ready to speak: complete sentence starter or continuation
  const api = { K, STARTERS, PHRASES, PLACE_NEXT, smooth, suggest, phrases, norm, sym };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.TB_CHISPI_HELP = api;
})(typeof window !== "undefined" ? window : globalThis);

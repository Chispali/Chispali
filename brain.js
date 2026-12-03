/* Chispali "brain": on-device question understanding. No network, no API key.
   suggest(question, profileStats) -> { ids: [...2-4 button ids], intent, reason } */
(function () {
  const norm = s => (" " + (s || "").toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim() + " ");
  const has = (q, words) => words.some(w => q.includes(" " + w + " "));

  // words that point straight at a button (EN + ES)
  const LEX = {
    break: ["break", "rest", "descanso", "descansar"],
    help: ["help", "ayuda", "ayudar"],
    stop: ["stop", "para", "parar", "alto"],
    bathroom: ["bathroom", "potty", "restroom", "toilet", "pee", "bano"],
    alldone: ["all done", "finished", "done", "termine", "terminaste", "terminar"],
    hurt: ["hurt", "hurts", "pain", "ouch", "owie", "duele", "dolor"],
    water: ["water", "drink", "thirsty", "agua", "sed", "tomar"],
    eat: ["eat", "hungry", "snack", "lunch", "breakfast", "food", "comer", "hambre", "comida", "lonche"],
    yes: [], no: [],
    i: [], want: [], more: ["more", "again", "mas", "otra vez"], go: [], feel: [], see: [], like: [], not: [],
    play: ["play", "jugar"], you: [],
    happy: ["happy", "feliz", "contento"], sad: ["sad", "triste", "crying", "cry", "llorar"],
    mad: ["mad", "angry", "upset", "enojado"], sick: ["sick", "enfermo"], tired: ["tired", "sleepy", "cansado", "sueno"],
    hurts: ["hurt", "pain", "dolor"], scared: ["scared", "afraid", "miedo"], calm: ["calm", "tranquilo", "okay", "ok"],
    loud: ["loud", "noise", "ruido"], hug: ["hug", "abrazo"],
    ipad: ["ipad", "tablet"], computer: ["computer", "computadora", "chromebook", "laptop"],
    oranges: ["orange", "oranges", "naranja", "naranjas"], grapes: ["grape", "grapes", "uva", "uvas"],
    strawberries: ["strawberry", "strawberries", "fresa", "fresas"], apple: ["apple", "apples", "manzana", "manzanas"],
    music: ["music", "song", "songs", "musica", "cancion"], book: ["book", "books", "read", "libro", "leer"],
    outside: ["outside", "recess", "playground", "afuera", "recreo"], sensory: ["sensory", "sensorial"],
    classroom: ["classroom", "class", "salon", "clase"], home: ["home", "house", "casa"],
    mom: ["mom", "mommy", "mama", "mother"], dad: ["dad", "daddy", "papa", "father"],
    teacher: ["teacher", "maestro", "maestra"], aide: ["aide", "helper", "asistente"],
    friend: ["friend", "friends", "amigo", "amiga"], car: ["car", "carro"], park: ["park", "parque"],
    hello: ["hello", "hi", "hola"], goodbye: ["goodbye", "bye", "adios"]
  };

  const GROUPS = {
    food: ["grapes", "strawberries", "oranges", "apple", "eat", "water"],
    drink: ["water", "yes", "no"],
    feelings: ["happy", "sad", "mad", "tired", "sick", "calm", "scared", "hurts"],
    problem: ["hurt", "sick", "bathroom", "help", "break", "mad", "sad", "tired", "loud"],
    fun: ["ipad", "computer", "music", "book", "outside", "sensory", "play"],
    places: ["outside", "sensory", "bathroom", "home", "classroom", "park"],
    people: ["mom", "dad", "teacher", "aide", "friend"],
    finish: ["alldone", "more"],
    needs: ["break", "help", "bathroom", "water", "eat", "alldone", "hurt", "stop"],
    yesno: ["yes", "no"],
    greet: ["hello", "goodbye", "friend", "teacher"]
  };

  const YN_START = ["do", "does", "did", "are", "is", "can", "could", "will", "would", "want", "should",
    "have", "has", "was", "were", "shall", "may", "wanna", "you want", "need",
    "quieres", "puedes", "tienes", "estas", "es", "te", "necesitas", "vas"];

  function mentioned(q, available) {
    const out = [];
    for (const id of Object.keys(LEX)) {
      if (!available.has(id)) continue;
      if (LEX[id].some(w => q.includes(" " + w + " "))) out.push(id);
    }
    return out;
  }

  const REASON = { "yes/no": "a yes/no question", "yes/no (guess)": "sounds like a yes/no question", choice: "a choice question (these are the choices)",
    feelings: "a feelings question", "something wrong": "a what's-wrong question", food: "a food question", drink: "a drink question",
    "play / choice": "a what-to-do question", where: "a where question", who: "a who question", "done / more": "a done-or-more question",
    needs: "a needs question", "words heard": "the words I heard", "not sure — showing needs": "not sure, so I show the most important needs" };
  function suggest(question, stats, availableIds, customLex, profile) {
    const avail = new Set(availableIds || []);
    const q = norm(question);
    const counts = (stats && stats.counts) || {};
    const qa = (stats && stats.qa) || {};
    const prof = profile || {};
    const comm = prof.comm || "";
    const maxN = prof.maxN || (comm === "pre" || comm === "words" ? 3 : comm === "phrases" ? 4 : comm === "sentences" ? 6 : 4);
    const fav = new Set(prof.favorites || []);
    const known = new Set(prof.known || []);
    const goals = prof.goals || [];
    const lex = Object.assign({}, LEX);
    (customLex || []).forEach(c => {
      const lab = String(c.label || c.en || "").toLowerCase();
      lex[c.id] = [lab].concat(lab ? lab.split(/\s+/) : []);
    });
    if (!q.trim()) return { ids: [], intent: "none", reason: "", modelPrompt: "" };

    const first = q.trim().split(" ")[0];
    const firstTwo = q.trim().split(" ").slice(0, 2).join(" ");
    const isWh = has(q, ["what", "which", "where", "who", "how", "why", "when", "que", "cual", "donde", "quien", "como", "por que"]);
    const ynStart = YN_START.includes(first) || YN_START.includes(firstTwo);
    const isOr = has(q, ["or", "o"]);
    let ment = [];
    for (const id of Object.keys(lex)) {
      if (!avail.has(id)) continue;
      let pos = -1;
      (lex[id] || []).forEach(w => { if (!w) return; const k = q.indexOf(" " + w + " "); if (k >= 0 && (pos < 0 || k < pos)) pos = k; });
      if (pos >= 0) ment.push([pos, id]);
    }
    ment = ment.sort((a, b) => a[0] - b[0]).map(x => x[1]);

    let pool = [], intent = "", fixed = [];
    const want = (...g) => g.forEach(name => pool.push(...(GROUPS[name] || [])));

    if (isOr && ment.length >= 2) { fixed = ment.slice(0, 4); intent = "choice"; }
    else if (ynStart && !isWh) {
      fixed = ["yes", "no"]; intent = "yes/no";
      if (ment.length) fixed.push(...ment.slice(0, 2));
    }
    else if (has(q, ["feel", "feeling", "sientes", "siente"]) || /how are you|como estas|are you ok/.test(q)) { want("feelings"); intent = "feelings"; }
    else if (has(q, ["wrong", "matter", "happened", "pasa", "paso", "tienes"]) || has(q, ["hurt", "hurts", "pain", "duele", "cry", "crying", "upset", "sick"])) { want("problem"); intent = "something wrong"; }
    else if (has(q, ["eat", "hungry", "snack", "lunch", "food", "comer", "hambre", "comida", "fruit", "fruta"])) { want("food"); intent = "food"; }
    else if (has(q, ["drink", "thirsty", "tomar", "beber", "sed"])) { want("drink"); intent = "drink"; }
    else if (has(q, ["where", "donde"])) { want("places"); intent = "where"; }
    else if (has(q, ["play", "fun", "choose", "pick", "jugar", "hacer", "choice", "earn", "reward", "work for"]) || /what (do )?you want to do|que quieres hacer/.test(q)) { want("fun"); intent = "play / choice"; }
    else if (has(q, ["go", "ir"])) { want("places"); intent = "where"; }
    else if (has(q, ["who", "quien", "with"])) { want("people"); intent = "who"; }
    else if (has(q, ["hi", "hello", "hola", "bye", "goodbye", "adios"])) { want("greet"); intent = "greet"; }
    else if (has(q, ["done", "finished", "more", "terminaste", "mas"])) { want("finish"); intent = "done / more"; }
    else if (has(q, ["need", "necesitas"])) { want("needs"); intent = "needs"; }
    else if (ment.length) { fixed = ment.slice(0, 4); intent = "words heard"; }
    else if (/\?\s*$/.test(question || "")) { fixed = ["yes", "no"]; intent = "yes/no (guess)"; }
    else { want("needs"); intent = "not sure — showing needs"; }

    // Goal-aware defaults when the question is open
    if (intent === "not sure — showing needs" || intent === "yes/no (guess)") {
      if (goals.includes("requesting")) want("fun", "food");
      if (goals.includes("yesno") && !fixed.includes("yes")) fixed = ["yes", "no"].concat(fixed);
      if (goals.includes("greetings")) want("greet");
    }
    if (pool.length) ment = ment.filter(m => !["eat", "play", "help", "hurts"].includes(m) || intent === "needs");

    // Favorites and known words boost ranks, but only join the pool on open/unclear questions
    const openIntent = !intent || intent === "not sure — showing needs" || intent === "words heard";
    const extra = openIntent ? [...fav, ...known] : [];
    const ranked = [...new Set([...ment.filter(m => pool.includes(m)), ...pool, ...extra])]
      .filter(id => avail.has(id))
      .map((id, i) => {
        let score = (counts[id] || 0) * 1.0
          + 3 * (((qa[intent] || {})[id]) || 0)
          + (ment.includes(id) ? 100 : 0)
          + (fav.has(id) ? 25 : 0)
          + (known.has(id) ? 18 : 0)
          + (id === "eat" && intent === "food" ? -50 : 0)
          - i * 0.01;
        return { id, score };
      })
      .sort((a, b) => b.score - a.score)
      .map(x => x.id);

    // Pre-symbolic / single-word: keep suggestions very short and concrete (no extra yes/no unless it's a yes/no question)
    let ids = [...new Set([...fixed.filter(id => avail.has(id)), ...ranked])];
    if (comm === "pre" || comm === "words") {
      if (intent !== "yes/no" && intent !== "yes/no (guess)" && intent !== "choice") {
        ids = ids.filter(id => id !== "yes" && id !== "no" || ment.includes(id));
      }
    }
    ids = ids.slice(0, Math.max(2, Math.min(6, maxN)));

    const REASON2 = Object.assign({}, REASON, { greet: "a greeting" });
    const top = ids[0];
    let modelPrompt = "";
    if (top && (comm === "pre" || comm === "words")) modelPrompt = "Model just " + String(top).toUpperCase() + ". Then wait 10 seconds.";
    else if (ids.length >= 2 && (intent === "food" || intent === "play / choice")) modelPrompt = "Model WANT + " + String(ids[0]).toUpperCase() + ". Then wait 10 seconds.";
    else if (top) modelPrompt = "Model " + String(top).toUpperCase() + ". Then wait 10 seconds.";

    return { ids, intent, reason: REASON2[intent] || intent, modelPrompt };
  }

  window.TB_BRAIN = { suggest, norm, LEX, GROUPS };
})();

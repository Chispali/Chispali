/* Chispali AAC — default vocabulary (generic, no student data).
   Colors follow a modified Fitzgerald Key.
   Positions are FIXED: the order here is the motor plan. Never reorder at runtime. */
window.TB_VOCAB = {
  version: 1,
  // cat: need | social | verb | feel | noun | place | people | yesno | stop
  needs: [ // always-visible top strip, in order of need
    { id: "break",    e: "🛋️", en: "break",     es: "descanso",  cat: "need" },
    { id: "help",     e: "🙋", en: "help",      es: "ayuda",     cat: "need" },
    { id: "stop",     e: "🛑", en: "stop",      es: "para",      cat: "stop" },
    { id: "bathroom", e: "🚽", en: "bathroom",  es: "baño",      cat: "need" },
    { id: "alldone",  e: "🙌", en: "all done",  es: "terminé",   cat: "social" },
    { id: "hurt",     e: "🤕", en: "hurt / sick", es: "me duele", cat: "feel", say: { en: "I feel hurt or sick", es: "me duele, estoy enfermo" } },
    { id: "water",    e: "💧", en: "water",     es: "agua",      cat: "noun" },
    { id: "eat",      e: "🍽️", en: "eat",       es: "comer",     cat: "verb" }
  ],
  yesno: [
    { id: "yes", e: "👍", en: "YES", es: "SÍ", cat: "yes", say: { en: "yes", es: "sí" } },
    { id: "no",  e: "✋", en: "NO",  es: "NO", cat: "stop", say: { en: "no", es: "no" } }
  ],
  // each page = 10 fixed cells (5 x 2). null = empty cell (keeps positions).
  pages: [
    { id: "core", e: "💬", en: "Words", es: "Palabras", cells: [
      { id: "i",     e: "🙂", en: "I",     es: "yo",     cat: "people", lvl: 2 },
      { id: "want",  e: "🤲", en: "want",  es: "quiero", cat: "verb",   lvl: 1 },
      { id: "more",  e: "➕", en: "more",  es: "más",    cat: "social", lvl: 1 },
      { id: "go",    e: "🚶", en: "go",    es: "ir",     cat: "verb",   lvl: 2 },
      { id: "feel",  e: "💗", en: "feel",  es: "siento", cat: "verb",   lvl: 2 },
      { id: "see",   e: "👀", en: "see",   es: "ver",    cat: "verb",   lvl: 3 },
      { id: "like",  e: "😍", en: "like",  es: "me gusta", cat: "verb", lvl: 2 },
      { id: "not",   e: "🚫", en: "not",   es: "no",     cat: "stop",   lvl: 3 },
      { id: "play",  e: "🧩", en: "play",  es: "jugar",  cat: "verb",   lvl: 2 },
      { id: "you",   e: "👉", en: "you",   es: "tú",     cat: "people", lvl: 3 }
    ]},
    { id: "feel", e: "😊", en: "Feelings", es: "Sentimientos", cells: [
      { id: "happy",  e: "😀", en: "happy",  es: "feliz",    cat: "feel", lvl: 1 },
      { id: "sad",    e: "😢", en: "sad",    es: "triste",   cat: "feel", lvl: 1 },
      { id: "mad",    e: "😠", en: "mad",    es: "enojado",  cat: "feel", lvl: 1 },
      { id: "sick",   e: "🤒", en: "sick",   es: "enfermo",  cat: "feel", lvl: 2 },
      { id: "tired",  e: "😴", en: "tired",  es: "cansado",  cat: "feel", lvl: 2 },
      { id: "hurts",  e: "🩹", en: "hurt",   es: "dolor",    cat: "feel", lvl: 2 },
      { id: "scared", e: "😨", en: "scared", es: "miedo",    cat: "feel", lvl: 3 },
      { id: "calm",   e: "😌", en: "calm",   es: "tranquilo", cat: "feel", lvl: 2 },
      { id: "loud",   e: "🙉", en: "too loud", es: "mucho ruido", cat: "feel", lvl: 3 },
      { id: "hug",    e: "🤗", en: "hug",    es: "abrazo",   cat: "social", lvl: 3 }
    ]},
    { id: "fav", e: "⭐", en: "Favorites", es: "Favoritos", cells: [
      { id: "ipad",       e: "📱", en: "iPad",        es: "iPad",          cat: "noun", lvl: 1 },
      { id: "computer",   e: "💻", en: "computer",    es: "computadora",   cat: "noun", lvl: 1 },
      { id: "oranges",    e: "🍊", en: "oranges",     es: "naranjas",      cat: "noun", lvl: 1, food: 1 },
      { id: "grapes",     e: "🍇", en: "grapes",      es: "uvas",          cat: "noun", lvl: 1, food: 1 },
      { id: "strawberries", e: "🍓", en: "strawberries", es: "fresas",     cat: "noun", lvl: 1, food: 1 },
      { id: "apple",      e: "🍎", en: "apple slices", es: "manzana",      cat: "noun", lvl: 1, food: 1 },
      { id: "music",      e: "🎵", en: "music",       es: "música",        cat: "noun", lvl: 2 },
      { id: "book",       e: "📖", en: "book",        es: "libro",         cat: "noun", lvl: 2 },
      { id: "outside",    e: "🌳", en: "outside",     es: "afuera",        cat: "place", lvl: 2 },
      { id: "sensory",    e: "🫧", en: "sensory room", es: "cuarto sensorial", cat: "place", lvl: 2 }
    ]},
    { id: "places", e: "🏠", en: "People & Places", es: "Gente y lugares", cells: [
      { id: "classroom", e: "🏫", en: "classroom", es: "salón",    cat: "place",  lvl: 2 },
      { id: "home",      e: "🏠", en: "home",      es: "casa",     cat: "place",  lvl: 1 },
      { id: "mom",       e: "👩", en: "mom",       es: "mamá",     cat: "people", lvl: 1 },
      { id: "dad",       e: "👨", en: "dad",       es: "papá",     cat: "people", lvl: 1 },
      { id: "teacher",   e: "🧑‍🏫", en: "teacher",  es: "maestro",  cat: "people", lvl: 2 },
      { id: "aide",      e: "🧑", en: "aide",      es: "asistente", cat: "people", lvl: 2 },
      { id: "friend",    e: "🧒", en: "friend",    es: "amigo",    cat: "people", lvl: 2 },
      { id: "car",       e: "🚗", en: "car",       es: "carro",    cat: "noun",   lvl: 3 },
      { id: "park",      e: "🛝", en: "park",      es: "parque",   cat: "place",  lvl: 3 },
      null
    ]}
  ]
};

// Universal core (Project Core, 36 words). 2 pages x 18 fixed cells. Added after the original pages: no existing button moves.
(function(){
  const K=(id,e,en,es,cat)=>({id:"k_"+id,e,en,es,cat,lvl:3});
  const c1=[K("like","❤️","like","me gusta","verb"),K("want","🤲","want","quiero","verb"),K("get","🫴","get","conseguir","verb"),
    K("not","🚫","not","no","stop"),K("go","🚶","go","ir","verb"),K("look","👀","look","mirar","verb"),
    K("turn","🔄","turn","girar","verb"),K("help","🙋","help","ayuda","verb"),K("different","🔀","different","diferente","feel"),
    K("i","🙂","I","yo","people"),K("you","👉","you","tú","people"),K("he","👦","he","él","people"),
    K("she","👧","she","ella","people"),K("it","🔷","it","eso","people"),K("here","📍","here","aquí","place"),
    K("where","🗺️","where","dónde","social"),K("in","📥","in","en","place"),K("on","🔛","on","sobre","place")];
  const c2=[K("can","💪","can","puedo","verb"),K("what","❔","what","qué","social"),K("all","🌎","all","todo","feel"),
    K("some","🥣","some","algo","feel"),K("more","➕","more","más","social"),K("that","👈","that","eso","people"),
    K("open","📂","open","abrir","verb"),K("do","🛠️","do","hacer","verb"),K("finished","✅","finished","terminé","social"),
    K("put","🫳","put","poner","verb"),K("make","🔨","make","hacer","verb"),K("up","⬆️","up","arriba","place"),
    K("same","👯","same","igual","feel"),K("stop","🛑","stop","para","stop"),K("who","🕵️","who","quién","social"),
    K("when","⏰","when","cuándo","social"),K("why","🤔","why","por qué","social"),null];
  window.TB_VOCAB.pages.push({id:"core1",e:"🧠",en:"Core 1",es:"Núcleo 1",cols:6,cells:c1});
  window.TB_VOCAB.pages.push({id:"core2",e:"🧠",en:"Core 2",es:"Núcleo 2",cols:6,cells:c2});
})();

/* Chispali v0.13 — choose the most natural voice the device has. Pure logic, testable in Node. */
(function (root) {
  "use strict";
  const NOVELTY = /\b(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Deranged|Good News|Hysterical|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Fred|Ralph|Junior|Kathy|Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley)\b/i;
  const NATURAL_NAMES = {
    en: ["Samantha", "Ava", "Allison", "Susan", "Nicky", "Zoe", "Evan", "Tom", "Aria", "Jenny", "Guy", "Michelle", "Libby", "Sonia", "Google US English", "Google UK English Female"],
    es: ["Paulina", "Mónica", "Monica", "Marisol", "Angélica", "Angelica", "Juan", "Jorge", "Dalia", "Sabina", "Elvira", "Google español de Estados Unidos", "Google español"]
  };
  const isLang = (v, lang) => new RegExp("^" + lang + "([-_]|$)", "i").test(v.lang || "");
  function score(v, lang) {
    const n = v.name || "", l = (v.lang || "").replace("_", "-");
    let s = 0;
    if (NOVELTY.test(n)) return -1000;
    if (/premium/i.test(n)) s += 60;
    if (/enhanced/i.test(n)) s += 55;
    if (/neural|natural|online/i.test(n)) s += 55;
    if (/siri/i.test(n)) s += 50;
    if (/google/i.test(n)) s += 35;
    if (/microsoft/i.test(n)) s += 30;
    if (/compact|eloquence/i.test(n)) s -= 40;
    if ((NATURAL_NAMES[lang] || []).some(x => n.indexOf(x) >= 0)) s += 25;
    if (v.localService) s += 4;
    if (lang === "en") { if (/^en-US$/i.test(l)) s += 10; else if (/^en-(GB|AU|CA)$/i.test(l)) s += 4; }
    else { if (/^es-US$/i.test(l)) s += 14; else if (/^es-MX$/i.test(l)) s += 12; else if (/^es-419$/i.test(l)) s += 10; else if (/^es-ES$/i.test(l)) s -= 4; }
    return s;
  }
  // voices sorted best first, for one language (en or es)
  function rank(voices, lang) {
    return (voices || []).filter(v => isLang(v, lang)).map((v, i) => ({ v, s: score(v, lang), i })).filter(x => x.s > -500)
      .sort((a, b) => b.s - a.s || a.i - b.i).map(x => x.v);
  }
  function best(voices, lang) { return rank(voices, lang)[0] || null; }
  // gentle, natural delivery: a little slower than normal, pitch left alone
  const NATURAL = { rate: 0.86, pitch: 1.0 };
  const api = { score, rank, best, isLang, NATURAL };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.TB_VOICE = api;
})(typeof window !== "undefined" ? window : globalThis);

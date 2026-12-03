/* Chispi — official Option 4 Aqua spark (gold spark, blue-to-aqua glow, kawaii face). */
(function () {
  "use strict";
  function starPath(cx, cy, R, r, rotDeg) {
    const rot = (rotDeg == null ? -90 : rotDeg) * Math.PI / 180;
    const pts = [];
    for (let i = 0; i < 8; i++) {
      const a = rot + i * Math.PI / 4, rad = i % 2 === 0 ? R : r;
      pts.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a)]);
    }
    let d = "";
    for (let i = 0; i < 8; i++) {
      const prev = pts[(i + 7) % 8], cur = pts[i], next = pts[(i + 1) % 8];
      const t = i % 2 === 0 ? 0.16 : 0.28;
      const a1 = [cur[0] + (prev[0] - cur[0]) * t, cur[1] + (prev[1] - cur[1]) * t];
      const a2 = [cur[0] + (next[0] - cur[0]) * t, cur[1] + (next[1] - cur[1]) * t];
      d += (i === 0 ? "M " : "L ") + a1[0].toFixed(2) + " " + a1[1].toFixed(2) + " ";
      d += "Q " + cur[0].toFixed(2) + " " + cur[1].toFixed(2) + " " + a2[0].toFixed(2) + " " + a2[1].toFixed(2) + " ";
    }
    return d + "Z";
  }
  function svg(mood) {
    mood = mood || "happy";
    const tilt = mood === "listening" ? -6 : mood === "thinking" ? 7 : 0;
    const id = "c4-" + mood;
    const cx = 100, cy = 100, s = 1, ey = 102, gap = 22;
    const lx = cx - gap / 2, rx = cx + gap / 2;
    let lookX = 0, lookY = 0;
    if (mood === "thinking") { lookX = 2.8; lookY = -2.6; }
    if (mood === "listening") { lookX = -1.2; lookY = 0.6; }
    const eye = (x) => {
      const px = x + lookX, py = ey + lookY;
      return `<ellipse cx="${px}" cy="${py}" rx="13" ry="18" fill="#1E3340"/>
        <ellipse cx="${px - 4.16}" cy="${py - 6.84}" rx="4.2" ry="5.2" fill="#fff"/>
        <ellipse cx="${px + 2.86}" cy="${py + 3.96}" rx="1.5" ry="1.8" fill="#fff" opacity=".55"/>`;
    };
    const brow = mood === "listening"
      ? `<path d="M ${lx-11.7} ${ey-22.2} Q ${lx} ${ey-25.2} ${lx+11} ${ey-21.6}" fill="none" stroke="#1E3340" stroke-width="2.1" stroke-linecap="round" opacity=".85"/>
         <path d="M ${rx-11} ${ey-21.2} Q ${rx} ${ey-23.4} ${rx+11.7} ${ey-21.8}" fill="none" stroke="#1E3340" stroke-width="2.1" stroke-linecap="round" opacity=".85"/>`
      : mood === "thinking"
      ? `<path d="M ${rx-9} ${ey-24.5} Q ${rx+2} ${ey-27.5} ${rx+13} ${ey-23.2}" fill="none" stroke="#1E3340" stroke-width="2.1" stroke-linecap="round" opacity=".8"/>`
      : "";
    const my = 122;
    const mouth = mood === "listening"
      ? `<ellipse cx="${cx}" cy="${my+1}" rx="5.2" ry="6.2" fill="none" stroke="#1E3340" stroke-width="2.4"/>`
      : mood === "thinking"
      ? `<path d="M ${cx-6} ${my+2} Q ${cx-1} ${my-2.5} ${cx+7} ${my+1.5}" fill="none" stroke="#1E3340" stroke-width="2.4" stroke-linecap="round"/>`
      : `<path d="M ${cx-8.5} ${my} Q ${cx} ${my+8.5} ${cx+8.5} ${my}" fill="none" stroke="#1E3340" stroke-width="2.6" stroke-linecap="round"/>`;
    const extra = mood === "thinking"
      ? `<circle cx="${cx+36}" cy="${cy-48}" r="3.2" fill="#FFE56A" stroke="#E08A10" stroke-width="0.8"/>
         <circle cx="${cx+48}" cy="${cy-64}" r="2.1" fill="#FFE56A" stroke="#E08A10" stroke-width="0.7"/>`
      : mood === "listening"
      ? `<g opacity=".7" fill="none" stroke="#5EB8D0" stroke-width="2" stroke-linecap="round">
           <path d="M ${cx+40} ${cy-8} q 6 -8 0 -16"/><path d="M ${cx+48} ${cy-2} q 9 -12 0 -24"/></g>`
      : "";
    const d = starPath(cx, cy, 84, 30);
    return `<svg viewBox="0 0 200 200" overflow="visible" aria-hidden="true">
      <defs>
        <linearGradient id="halo-${id}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#7EC8DE"/><stop offset=".5" stop-color="#5EB8D0"/><stop offset="1" stop-color="#3DBDB4"/>
        </linearGradient>
        <radialGradient id="core-${id}" cx="45%" cy="40%" r="65%">
          <stop offset="0" stop-color="#FFF6C8"/><stop offset=".4" stop-color="#FFE56A"/>
          <stop offset=".78" stop-color="#FFC43A"/><stop offset="1" stop-color="#3DBDB4"/>
        </radialGradient>
        <filter id="glow-${id}" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="4.5" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <filter id="soft-${id}" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="2.2" flood-color="#c07a10" flood-opacity=".28"/>
        </filter>
      </defs>
      <g transform="rotate(${tilt} ${cx} ${cy})">
        <circle cx="${cx}" cy="${cy}" r="78" fill="url(#halo-${id})" opacity=".22"/>
        <g filter="url(#glow-${id})" opacity=".55"><path d="${d}" fill="#3DBDB4"/></g>
        <path d="${d}" fill="url(#core-${id})" stroke="#2AA9A2" stroke-width="2.4" stroke-linejoin="round" filter="url(#soft-${id})"/>
        <ellipse cx="${cx-28}" cy="116" rx="13" ry="7.5" fill="#FF8B78" opacity=".48"/>
        <ellipse cx="${cx+28}" cy="116" rx="13" ry="7.5" fill="#FF8B78" opacity=".48"/>
        ${eye(lx)}${eye(rx)}${brow}${mouth}${extra}
      </g>
    </svg>`;
  }
  window.CHISPI = { svg, moods: ["happy", "listening", "thinking"] };
})();

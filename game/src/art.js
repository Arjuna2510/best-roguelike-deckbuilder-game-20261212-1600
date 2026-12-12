// art.js — hand-drawn inline SVG art: the keeper, every foe, map icons.
// Geometric lantern-lit shapes, no images, no external assets.

const EYE = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c || '#ffe9a8'}"/><circle cx="${x}" cy="${y}" r="${r * 0.45}" fill="#10131f"/>`;

export function keeperArt(size) {
  return `<svg viewBox="0 0 120 150" width="${size}" height="${size * 1.25}" aria-hidden="true">
    <ellipse cx="60" cy="142" rx="34" ry="6" fill="#000" opacity=".35"/>
    <path d="M38 138 L46 62 Q60 48 74 62 L84 138 Q60 146 38 138Z" fill="#274b63"/>
    <path d="M46 62 Q60 48 74 62 L78 96 Q60 104 43 96Z" fill="#35617f"/>
    <path d="M38 138 L46 62 L54 66 L50 140Z" fill="#1d3a4e"/>
    <circle cx="60" cy="44" r="17" fill="#e8c39a"/>
    <path d="M40 42 Q44 20 60 19 Q77 20 81 42 L74 40 Q72 30 60 29 Q48 30 47 40Z" fill="#c99a2e"/>
    <rect x="38" y="40" width="45" height="5" rx="2.5" fill="#a67c22"/>
    ${EYE(54, 45, 2.6, '#fff')}${EYE(67, 45, 2.6, '#fff')}
    <path d="M55 54 Q60 57 66 54" stroke="#8a5a3b" stroke-width="2" fill="none" stroke-linecap="round"/>
    <path d="M74 70 Q92 76 94 92" stroke="#e8c39a" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="96" cy="104" r="26" fill="#ffd76a" opacity=".22"/>
    <circle cx="96" cy="104" r="15" fill="#ffd76a" opacity=".3"/>
    <rect x="87" y="90" width="18" height="26" rx="4" fill="#2c2c38" stroke="#c99a2e" stroke-width="2.5"/>
    <rect x="91" y="95" width="10" height="16" rx="3" fill="#ffdf8a"/>
    <path d="M96 99 q4 6 0 10 q-4 -4 0 -10Z" fill="#ff9d3c"/>
    <path d="M90 90 q6 -8 12 0" stroke="#c99a2e" stroke-width="2.5" fill="none"/>
    <path d="M48 78 h24" stroke="#c99a2e" stroke-width="3" stroke-linecap="round"/>
    <circle cx="60" cy="86" r="4" fill="#ffd76a"/>
  </svg>`;
}

const FOE_ART = {
  crab: `<ellipse cx="70" cy="86" rx="42" ry="30" fill="#b8543f"/><ellipse cx="70" cy="78" rx="34" ry="22" fill="#cf6a4c"/>
    <path d="M34 96 l-22 14 M40 106 l-18 12 M106 96 l22 14 M100 106 l18 12" stroke="#8f3d2c" stroke-width="6" stroke-linecap="round"/>
    <circle cx="18" cy="66" r="15" fill="#cf6a4c"/><circle cx="122" cy="66" r="15" fill="#cf6a4c"/>
    <path d="M18 52 l6 12 M122 52 l-6 12" stroke="#8f3d2c" stroke-width="4" stroke-linecap="round"/>
    <rect x="60" y="34" width="20" height="26" rx="4" fill="#2c2c38" stroke="#c99a2e" stroke-width="2"/><rect x="64" y="39" width="12" height="15" rx="3" fill="#ffdf8a"/>
    ${EYE(56, 76, 5)}${EYE(84, 76, 5)}<path d="M58 94 q12 7 24 0" stroke="#6e2b1e" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  gull: `<ellipse cx="70" cy="82" rx="34" ry="26" fill="#dfe6ea"/><path d="M44 74 Q8 40 6 18 Q38 30 52 58Z" fill="#b9c8d2"/>
    <path d="M96 74 Q132 40 134 18 Q102 30 88 58Z" fill="#b9c8d2"/><circle cx="70" cy="52" r="19" fill="#eef3f6"/>
    <path d="M84 54 L108 60 L84 66Z" fill="#e8a13c"/>${EYE(74, 48, 4.5)}
    <path d="M56 104 l-4 16 M84 104 l4 16" stroke="#e8a13c" stroke-width="4" stroke-linecap="round"/>
    <path d="M50 84 q20 10 40 0" stroke="#9fb4c0" stroke-width="3" fill="none"/>`,
  eel: `<path d="M20 104 Q40 40 74 66 Q104 88 122 34" stroke="#3f8f7a" stroke-width="21" fill="none" stroke-linecap="round"/>
    <path d="M20 104 Q40 40 74 66 Q104 88 122 34" stroke="#57b394" stroke-width="12" fill="none" stroke-linecap="round"/>
    <circle cx="124" cy="30" r="15" fill="#57b394"/><path d="M136 34 l14 4 l-14 6Z" fill="#3f8f7a"/>
    ${EYE(120, 26, 4)}<circle cx="52" cy="62" r="4" fill="#bff0dc" opacity=".8"/><circle cx="86" cy="78" r="3.4" fill="#bff0dc" opacity=".8"/>
    <path d="M34 84 q-12 2 -16 12 M104 62 q12 -2 16 -12" stroke="#2f6f5e" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  moth: `<ellipse cx="38" cy="62" rx="30" ry="42" fill="#7a6aa8" transform="rotate(-24 38 62)"/>
    <ellipse cx="102" cy="62" rx="30" ry="42" fill="#7a6aa8" transform="rotate(24 102 62)"/>
    <ellipse cx="42" cy="66" rx="17" ry="28" fill="#9a8ac4" transform="rotate(-24 42 66)"/>
    <ellipse cx="98" cy="66" rx="17" ry="28" fill="#9a8ac4" transform="rotate(24 98 66)"/>
    <circle cx="38" cy="52" r="7" fill="#ffd76a"/><circle cx="102" cy="52" r="7" fill="#ffd76a"/>
    <ellipse cx="70" cy="76" rx="13" ry="34" fill="#4c3f73"/><circle cx="70" cy="42" r="13" fill="#5d4d8a"/>
    ${EYE(65, 40, 3.6)}${EYE(76, 40, 3.6)}
    <path d="M62 32 q-10 -16 -22 -18 M78 32 q10 -16 22 -18" stroke="#4c3f73" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
  hermit: `<path d="M28 108 Q16 52 66 34 Q118 44 112 96 Q110 118 84 116 L44 116 Q30 116 28 108Z" fill="#c98a5a"/>
    <path d="M44 104 Q40 62 72 50 Q102 58 98 92" stroke="#a96c40" stroke-width="7" fill="none"/>
    <path d="M60 100 Q60 74 80 68" stroke="#a96c40" stroke-width="6" fill="none"/>
    <circle cx="34" cy="104" r="13" fill="#cf6a4c"/><path d="M96 110 l20 8 M88 116 l16 10" stroke="#8f3d2c" stroke-width="6" stroke-linecap="round"/>
    ${EYE(30, 88, 4.6)}${EYE(46, 84, 4.6)}<circle cx="88" cy="40" r="6" fill="#e8dcc8"/><circle cx="104" cy="56" r="4.6" fill="#e8dcc8"/>`,
  wisp: `<circle cx="70" cy="66" r="38" fill="#7fd4c1" opacity=".28"/><circle cx="70" cy="66" r="27" fill="#9fe8d4" opacity=".75"/>
    <path d="M52 88 q4 22 -4 34 q12 -6 16 -18 q6 14 16 16 q-6 -12 -2 -30Z" fill="#9fe8d4" opacity=".8"/>
    ${EYE(60, 62, 5, '#eafff6')}${EYE(81, 62, 5, '#eafff6')}
    <ellipse cx="70" cy="78" rx="6" ry="8" fill="#1d4a3e"/>
    <circle cx="34" cy="40" r="4" fill="#bff0dc"/><circle cx="108" cy="34" r="3" fill="#bff0dc"/><circle cx="116" cy="82" r="3.6" fill="#bff0dc"/>`,
  angler: `<ellipse cx="66" cy="80" rx="46" ry="34" fill="#3d4a6b"/><ellipse cx="66" cy="88" rx="34" ry="22" fill="#4d5d85"/>
    <path d="M104 66 L132 44 L128 84 L104 92Z" fill="#33405e"/>
    <path d="M62 48 Q66 16 96 12" stroke="#2c3752" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="100" cy="14" r="16" fill="#ffd76a" opacity=".3"/><circle cx="100" cy="14" r="8" fill="#ffdf8a"/>
    ${EYE(44, 70, 5.4)}<path d="M26 92 q22 12 46 4" stroke="#141b2c" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M34 96 l4 9 l5 -8 M50 99 l4 9 l5 -8 M66 99 l4 9 l5 -8" stroke="#e8eef4" stroke-width="3" fill="none"/>`,
  golem: `<rect x="38" y="52" width="64" height="62" rx="12" fill="#5c6670"/><rect x="48" y="24" width="44" height="36" rx="9" fill="#6e7a84"/>
    <rect x="12" y="56" width="24" height="54" rx="11" fill="#4d565f"/><rect x="104" y="56" width="24" height="54" rx="11" fill="#4d565f"/>
    <circle cx="24" cy="116" r="13" fill="#5c6670"/><circle cx="116" cy="116" r="13" fill="#5c6670"/>
    <path d="M44 114 h20 v18 h-20Z M76 114 h20 v18 h-20Z" fill="#4d565f"/>
    ${EYE(60, 40, 4.4, '#ffb35c')}${EYE(81, 40, 4.4, '#ffb35c')}
    <path d="M56 84 q14 8 28 0" stroke="#39414a" stroke-width="4" fill="none"/>
    <path d="M48 62 l14 10 l-8 12 M92 60 l-12 14" stroke="#39414a" stroke-width="3" fill="none"/>
    <circle cx="70" cy="72" r="7" fill="#ffb35c" opacity=".85"/>`,
  siren: `<path d="M52 118 Q46 78 58 56 L84 56 Q96 82 88 118 Q70 128 52 118Z" fill="#3f7d8c"/>
    <path d="M52 118 q18 -14 36 0 l6 16 q-24 -10 -48 0Z" fill="#57a3b3"/>
    <circle cx="70" cy="42" r="17" fill="#cfe3d8"/>
    <path d="M52 40 Q54 16 70 15 Q88 16 89 42 Q96 66 86 78 Q90 48 82 36 Q70 28 58 37 Q50 52 55 78 Q45 64 52 40Z" fill="#2e6b5e"/>
    ${EYE(63, 42, 3.4)}${EYE(78, 42, 3.4)}
    <ellipse cx="70" cy="53" rx="4.4" ry="5.4" fill="#7a3b4d"/>
    <path d="M56 66 Q34 74 28 94 M85 66 Q106 74 112 94" stroke="#cfe3d8" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="70" cy="70" r="5" fill="#ffd76a"/>`,
  boss: `<ellipse cx="70" cy="138" rx="44" ry="7" fill="#000" opacity=".4"/>
    <path d="M34 136 L44 58 Q70 40 96 58 L108 136 Q70 146 34 136Z" fill="#232a3d"/>
    <path d="M44 58 Q70 40 96 58 L100 98 Q70 108 40 98Z" fill="#2f3952"/>
    <circle cx="70" cy="38" r="19" fill="#9fb4a8"/>
    <path d="M48 36 Q52 10 70 9 Q89 10 93 36 L84 33 Q82 21 70 20 Q58 21 57 33Z" fill="#3a465f"/>
    <rect x="46" y="34" width="49" height="6" rx="3" fill="#232a3d"/>
    ${EYE(62, 39, 3.4, '#8ef0d2')}${EYE(79, 39, 3.4, '#8ef0d2')}
    <path d="M62 52 q8 -5 16 0" stroke="#4a6357" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M44 70 Q22 78 20 96" stroke="#9fb4a8" stroke-width="8" fill="none" stroke-linecap="round"/>
    <circle cx="19" cy="110" r="30" fill="#8ef0d2" opacity=".18"/><circle cx="19" cy="110" r="17" fill="#8ef0d2" opacity=".25"/>
    <rect x="9" y="94" width="20" height="30" rx="4" fill="#141926" stroke="#5d7a6e" stroke-width="2.5"/>
    <rect x="13" y="99" width="12" height="19" rx="3" fill="#8ef0d2"/>
    <path d="M96 70 Q116 62 122 44" stroke="#9fb4a8" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M122 44 l4 -26" stroke="#c99a2e" stroke-width="4" stroke-linecap="round"/>
    <circle cx="70" cy="84" r="6" fill="#8ef0d2" opacity=".8"/>
    <path d="M50 118 q20 8 40 0" stroke="#8ef0d2" stroke-width="2.4" fill="none" opacity=".55"/>`,
};

export function foeArt(kind, size) {
  const body = FOE_ART[kind] || FOE_ART.wisp;
  return `<svg viewBox="0 0 140 150" width="${size}" height="${size * 1.07}" aria-hidden="true">${body}</svg>`;
}

// Map node medallions: one glyph + colour per room kind.
export const NODE_STYLE = {
  battle:   { glyph: '⚔', label: 'Battle',   color: '#e07856' },
  elite:    { glyph: '♜', label: 'Elite',    color: '#e04d6b' },
  rest:     { glyph: '♨', label: 'Rest',     color: '#7fc97f' },
  shop:     { glyph: '◍', label: 'Shop',     color: '#ffd76a' },
  event:    { glyph: '?', label: 'Mystery',  color: '#b49ae0' },
  treasure: { glyph: '▣', label: 'Treasure', color: '#ffb35c' },
  boss:     { glyph: '☠', label: 'The Drowned Keeper', color: '#8ef0d2' },
};

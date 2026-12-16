// @ts-check
// Picture cards for this step's questions: little drawings in a 64×44 box.
// Volt's questions name them by key, such as ["higher", "it goes higher"].
{
  const E = "#3d7fd6",
    Y = "#f6c945";
  const outline = 'stroke="currentColor" stroke-width="2"';
  Object.assign(ICON, {
    wire: '<path d="M8 30 Q32 4 56 30" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/><path d="M8 30 Q32 4 56 30" fill="none" stroke="#c98a5a" stroke-width="3" stroke-linecap="round"/>',
    coin: `<circle cx="32" cy="22" r="15" fill="#e2c26b" ${outline}/><circle cx="32" cy="22" r="9" fill="none" stroke="currentColor" stroke-width="1.4" opacity=".6"/>`,
    pencil: `<path d="M6 17h44l8 5-8 5H6z" fill="#f2c94c" ${outline} stroke-linejoin="round"/><path d="M50 17v10" ${outline}/><path d="M55 20l3 2-3 2" fill="#444"/>`,
    eraser: `<rect x="12" y="10" width="40" height="24" rx="5" fill="#f2a6b8" ${outline}/><path d="M24 10v24" ${outline} opacity=".5"/>`,
    back: '<path d="M40 10L26 22l14 12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    rush: `<rect x="4" y="24" width="18" height="14" rx="3" fill="#f3e6c8" ${outline}/><circle cx="32" cy="30" r="4" fill="${E}" ${outline}/><circle cx="44" cy="23" r="4" fill="${E}" ${outline}/><circle cx="56" cy="16" r="4" fill="${E}" ${outline}/>`,
    round: `<rect x="10" y="7" width="44" height="30" rx="12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-dasharray="6 4"/><path d="M42 7l-7-5v10z" fill="currentColor"/><circle cx="10" cy="22" r="4" fill="${E}" ${outline}/><circle cx="54" cy="22" r="4" fill="${E}" ${outline}/>`,
    still: `<g fill="${E}" ${outline}><circle cx="12" cy="22" r="4"/><circle cx="24" cy="22" r="4"/><circle cx="36" cy="22" r="4"/><circle cx="48" cy="22" r="4"/></g>`,
    half: `<g fill="${E}" ${outline}><circle cx="10" cy="22" r="4"/><circle cx="22" cy="22" r="4"/></g><path d="M30 12v20" stroke="#e2602a" stroke-width="3"/><g fill="none" ${outline}><circle cx="40" cy="22" r="4"/><circle cx="52" cy="22" r="4"/></g>`,
    go: `<g fill="${E}" ${outline}><circle cx="12" cy="22" r="4"/><circle cx="26" cy="22" r="4"/><circle cx="40" cy="22" r="4"/></g><path d="M48 22h10m-5-5l5 5-5 5" stroke="currentColor" stroke-width="2.6" fill="none"/>`,
    on: `<path d="M32 4v4M18 10l3 3M46 10l-3 3M12 22h4M48 22h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="32" cy="24" r="10" fill="${Y}" ${outline}/>`,
    off: '<circle cx="32" cy="22" r="10" fill="none" stroke="currentColor" stroke-width="2"/>',
    yes: '<path d="M18 22l9 9 18-18" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round"/>',
    no: '<path d="M20 10l24 24M44 10L20 34" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
    unsure:
      '<text x="32" y="34" text-anchor="middle" font-size="32" font-family="Patrick Hand, cursive" fill="currentColor">?</text>',
    nearbat: `<rect x="4" y="24" width="20" height="14" rx="3" fill="#f3e6c8" ${outline}/><circle cx="30" cy="31" r="4" fill="${E}" ${outline}/><path d="M36 31h4" ${outline}/><g fill="none" ${outline}><circle cx="48" cy="31" r="4"/><circle cx="58" cy="31" r="3"/></g>`,
    allmove: `<rect x="8" y="6" width="48" height="32" rx="10" fill="none" stroke="currentColor" stroke-width="2"/><g fill="${E}" ${outline}><circle cx="8" cy="22" r="4"/><circle cx="32" cy="6" r="4"/><circle cx="56" cy="22" r="4"/><circle cx="32" cy="38" r="4"/></g>`,
    tiny: `<g fill="${E}" ${outline}><circle cx="16" cy="14" r="3.5"/><circle cx="30" cy="28" r="3.5"/><circle cx="44" cy="14" r="3.5"/><circle cx="50" cy="32" r="3.5"/></g>`,
    zap: '<path d="M36 4L22 24h9l-4 16 15-22h-9z" fill="#f6c945" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    dust: '<g fill="#b9b1a4" stroke="currentColor" stroke-width="1.4"><circle cx="18" cy="26" r="5"/><circle cx="32" cy="18" r="3"/><circle cx="44" cy="28" r="6"/></g>',
    push: `<g fill="${E}" ${outline}><circle cx="14" cy="22" r="5"/><circle cx="26" cy="22" r="5"/><circle cx="38" cy="22" r="5"/><circle cx="50" cy="22" r="5"/></g><path d="M4 22h4" ${outline}/>`,
    batoff: `<rect x="12" y="12" width="40" height="20" rx="5" fill="#f3e6c8" ${outline}/><path d="M22 22h20" stroke="currentColor" stroke-width="2.4"/>`,
    signal: `<rect x="4" y="16" width="20" height="14" rx="3" fill="#f3e6c8" ${outline}/><path d="M30 14q6 9 0 18M38 10q9 13 0 26M46 6q12 16 0 34" fill="none" ${outline}/>`,
    sameN: `<g fill="${E}" ${outline}><circle cx="10" cy="22" r="4"/><circle cx="20" cy="22" r="4"/></g><path d="M32 10v24" stroke="currentColor" stroke-dasharray="3 3"/><g fill="${E}" ${outline}><circle cx="44" cy="22" r="4"/><circle cx="54" cy="22" r="4"/></g>`,
    moreIn: `<g fill="${E}" ${outline}><circle cx="8" cy="16" r="4"/><circle cx="18" cy="16" r="4"/><circle cx="8" cy="28" r="4"/><circle cx="18" cy="28" r="4"/></g><path d="M32 10v24" stroke="currentColor" stroke-dasharray="3 3"/><g fill="${E}" ${outline}><circle cx="50" cy="22" r="4"/></g>`,
    moreOut: `<g fill="${E}" ${outline}><circle cx="14" cy="22" r="4"/></g><path d="M32 10v24" stroke="currentColor" stroke-dasharray="3 3"/><g fill="${E}" ${outline}><circle cx="46" cy="16" r="4"/><circle cx="56" cy="16" r="4"/><circle cx="46" cy="28" r="4"/><circle cx="56" cy="28" r="4"/></g>`,
    backwards: `<g fill="${E}" ${outline}><circle cx="40" cy="22" r="4"/><circle cx="52" cy="22" r="4"/></g><path d="M30 22H8m5-5l-5 5 5 5" stroke="currentColor" stroke-width="2.6" fill="none"/>`,
    same: `<g fill="${E}" ${outline}><circle cx="14" cy="22" r="4"/><circle cx="26" cy="22" r="4"/><circle cx="38" cy="22" r="4"/><circle cx="50" cy="22" r="4"/></g>`,
    faster: `<g fill="${E}" ${outline}><circle cx="44" cy="22" r="5"/></g><path d="M8 16h22M4 22h28M8 28h22" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
    fits: '<path d="M18 22l9 9 18-18" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round"/>',
    nofit: `<circle cx="22" cy="22" r="12" fill="none" ${outline}/><rect x="36" y="12" width="20" height="20" fill="none" ${outline}/>`,
    metal:
      '<rect x="10" y="12" width="44" height="20" rx="3" fill="#cfd3d6" stroke="currentColor" stroke-width="2"/><path d="M16 18l8-4M28 26l12-8" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>',
    plastic:
      '<path d="M20 8h24l-3 8v18a6 6 0 0 1-6 6h-6a6 6 0 0 1-6-6V16z" fill="#bfe3f2" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    paper:
      '<path d="M16 6h24l8 8v24H16z" fill="#fff" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M22 20h18M22 26h18M22 32h12" stroke="currentColor" stroke-width="1.4"/>',
    slow: `<g fill="${E}" ${outline}><circle cx="16" cy="22" r="4"/><circle cx="40" cy="22" r="4"/></g><path d="M50 16q6 6 0 12" fill="none" ${outline}/>`,
    usedup: `<g fill="${E}" ${outline}><circle cx="12" cy="22" r="4"/><circle cx="24" cy="22" r="4"/></g><g fill="none" ${outline} stroke-dasharray="2 2"><circle cx="40" cy="22" r="4"/><circle cx="52" cy="22" r="4"/></g>`,
    stuck: `<rect x="10" y="10" width="44" height="24" rx="5" fill="#f2a6b8" ${outline}/><g fill="#9a8f86" ${outline}><circle cx="22" cy="22" r="4"/><circle cx="42" cy="22" r="4"/></g>`,
    gap: '<path d="M6 22h18M40 22h18" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="22" r="11" fill="none" stroke="#e2602a" stroke-width="2" stroke-dasharray="3 3"/>',
  });
}

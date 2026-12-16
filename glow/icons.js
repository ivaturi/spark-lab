// @ts-check
// Picture cards for this step's questions: little drawings in a 64×44 box.
// Volt's questions name them by key, such as ["higher", "it goes higher"].
{
  const E = "#3d7fd6",
    GOLD = "#f2b740",
    LIGHT = "#f6c945",
    WARM = "#ef5b3a";
  const outline = 'stroke="currentColor" stroke-width="2"';
  Object.assign(ICON, {
    likebat: `<rect x="10" y="12" width="40" height="20" rx="3" fill="#f3e6c8" ${outline}/><rect x="14" y="16" width="7" height="12" fill="${GOLD}" ${outline}/><rect x="50" y="18" width="5" height="8" fill="currentColor"/>`,
    likebulb: `<circle cx="32" cy="18" r="11" fill="none" ${outline}/><path d="M27 29h10v7H27z" fill="none" ${outline}/>`,
    likewire: `<path d="M6 30q10-16 20 0t20 0 14-6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>`,
    stay: `<path d="M20 30c-4-4-6-8-6-12a18 18 0 0 1 36 0c0 4-2 8-6 12z" fill="none" ${outline}/><rect x="27" y="14" width="10" height="10" fill="${GOLD}" ${outline}/>`,
    light: `<circle cx="32" cy="22" r="10" fill="${LIGHT}" ${outline}/><path d="M32 2v6M14 22h6M44 22h6M19 9l4 4M45 9l-4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
    both: `<circle cx="32" cy="20" r="10" fill="${LIGHT}" ${outline}/><path d="M32 2v5M19 7l4 4M45 7l-4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M12 42q4-6 0-12q-4-6 0-10M52 42q4-6 0-12q-4-6 0-10" stroke="${WARM}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    vanish: `<rect x="24" y="14" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3"/><path d="M46 8l5-4M48 22h7M46 36l5 4M18 8l-5-4M16 22H9M18 36l-5 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
    electrons: `<g fill="${E}" ${outline}><circle cx="14" cy="22" r="4"/><circle cx="26" cy="22" r="4"/><circle cx="38" cy="22" r="4"/><circle cx="50" cy="22" r="4"/></g>`,
    energy: `<rect x="10" y="12" width="40" height="20" rx="3" fill="#f3e6c8" ${outline}/><rect x="14" y="16" width="7" height="12" fill="${GOLD}" ${outline}/><rect x="50" y="18" width="5" height="8" fill="currentColor"/>`,
    bothran: `<g fill="${E}" ${outline}><circle cx="10" cy="22" r="4"/><circle cx="20" cy="22" r="4"/></g><rect x="30" y="13" width="26" height="18" rx="3" fill="#f3e6c8" ${outline}/>`,
    yes: '<path d="M18 22l9 9 18-18" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round"/>',
    no: '<path d="M20 10l24 24M44 10L20 34" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
    leave: `<path d="M8 30h26" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><g fill="${E}" ${outline}><circle cx="42" cy="22" r="4"/><circle cx="54" cy="14" r="4"/></g>`,
    stayin: `<path d="M6 22h52" stroke="currentColor" stroke-width="9" stroke-linecap="round"/><g fill="${E}" ${outline}><circle cx="16" cy="22" r="3.5"/><circle cx="32" cy="22" r="3.5"/><circle cx="48" cy="22" r="3.5"/></g>`,
    unsure:
      '<text x="32" y="34" text-anchor="middle" font-size="32" font-family="Patrick Hand, cursive" fill="currentColor">?</text>',
  });
}

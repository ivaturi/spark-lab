// @ts-check
// Picture cards for this step's questions: little drawings in a 64×44 box.
// Volt's questions name them by key, such as ["higher", "it goes higher"].
{
  const E = "#3d7fd6",
    GOLD = "#f2b740",
    WARM = "#ef5b3a";
  const outline = 'stroke="currentColor" stroke-width="2"';
  const marble = (x, y) => `<circle cx="${x}" cy="${y}" r="5" fill="${E}" ${outline}/>`;
  Object.assign(ICON, {
    upround: `<path d="M10 40V8h40v30H14" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="4 3"/><path d="M10 14l-4 6h8z" fill="currentColor"/>${marble(10, 30)}${marble(30, 8)}${marble(50, 24)}`,
    uponly: `<path d="M14 40V6" stroke="currentColor" stroke-width="2"/><path d="M14 4l-5 7h10z" fill="currentColor"/>${marble(14, 18)}${marble(14, 32)}`,
    nothing: `<path d="M6 38h52" stroke="currentColor" stroke-width="2.4"/>${marble(18, 32)}${marble(30, 32)}${marble(42, 32)}`,
    unsure:
      '<text x="32" y="34" text-anchor="middle" font-size="32" font-family="Patrick Hand, cursive" fill="currentColor">?</text>',
    forever: `<path d="M12 22a20 12 0 1 0 40 0a20 12 0 1 0-40 0" fill="none" stroke="currentColor" stroke-width="2"/><path d="M52 18l2 6-6-1" fill="none" stroke="currentColor" stroke-width="2"/>${marble(32, 10)}`,
    stop: `<path d="M6 38h52" stroke="currentColor" stroke-width="2.4"/>${marble(40, 32)}${marble(51, 32)}<path d="M14 30h12M10 24h12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" opacity=".5"/>`,
    vanish: `<circle cx="32" cy="22" r="8" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3"/><path d="M46 8l5-4M48 22h7M46 36l5 4M18 8l-5-4M16 22H9M18 36l-5 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
    rub: `<path d="M6 34q5-8 10 0t10 0 10 0 10 0 10 0" fill="none" stroke="currentColor" stroke-width="2.4"/>${marble(30, 24)}<path d="M20 16q3-4 0-8M40 16q3-4 0-8" stroke="${WARM}" stroke-width="2" fill="none"/>`,
    crank: `<circle cx="26" cy="26" r="12" fill="none" ${outline}/><path d="M26 26l10-10" ${outline}/><circle cx="38" cy="14" r="4" fill="${GOLD}" ${outline}/>`,
    air: '<path d="M8 14h30a6 6 0 1 0-6-6M8 24h42a6 6 0 1 1-6 6M8 34h22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    same12: `<text x="32" y="30" text-anchor="middle" font-size="22" font-family="Patrick Hand, cursive" fill="currentColor">12</text>${marble(12, 36)}${marble(52, 36)}`,
    fewer: `${marble(22, 22)}${marble(36, 22)}<g fill="none" ${outline} stroke-dasharray="2 2"><circle cx="50" cy="22" r="5"/></g>`,
    more: `${marble(12, 22)}${marble(24, 22)}${marble(36, 22)}${marble(48, 22)}<path d="M56 16v12M50 22h12" ${outline}/>`,
    marbles: `${marble(20, 22)}${marble(32, 22)}${marble(44, 22)}`,
    crankpower: `<circle cx="22" cy="24" r="10" fill="none" ${outline}/><path d="M22 24l8-8" ${outline}/><rect x="40" y="16" width="14" height="14" fill="${GOLD}" ${outline}/>`,
    none: '<circle cx="32" cy="22" r="13" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M23 31l18-18" stroke="currentColor" stroke-width="2.4"/>',
    drop: `<path d="M6 36q5-8 10 0t10 0 10 0 10 0 10 0" fill="none" stroke="currentColor" stroke-width="2.4"/>${marble(44, 22)}<rect x="22" y="22" width="9" height="9" fill="${GOLD}" ${outline}/>`,
    keep: `${marble(30, 28)}<rect x="25" y="8" width="10" height="10" fill="${GOLD}" ${outline}/><path d="M12 28a18 18 0 0 1 36 0" fill="none" stroke="currentColor" stroke-dasharray="3 3"/>`,
  });
}

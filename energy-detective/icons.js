// @ts-check
// Picture cards for this step's questions: little drawings in a 64×44 box.
// Volt's questions name them by key, such as ["higher", "it goes higher"].
{
  Object.assign(ICON, {
    higher:
      '<path d="M6 38 Q30 -6 54 8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="54" cy="8" r="5" fill="#ef5b3a" stroke="currentColor" stroke-width="2"/>',
    same: '<path d="M6 16 Q30 52 54 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><line x1="2" y1="16" x2="62" y2="16" stroke="#ef5b3a" stroke-width="2" stroke-dasharray="4 3"/><circle cx="54" cy="12" r="5" fill="#ef5b3a" stroke="currentColor" stroke-width="2"/>',
    lower:
      '<path d="M6 10 Q30 54 54 26" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><line x1="2" y1="10" x2="62" y2="10" stroke="#ef5b3a" stroke-width="2" stroke-dasharray="4 3"/><circle cx="52" cy="22" r="5" fill="#ef5b3a" stroke="currentColor" stroke-width="2"/>',
    unsure:
      '<text x="32" y="34" text-anchor="middle" font-size="32" font-family="Patrick Hand, cursive" fill="currentColor">?</text>',
    vanish:
      '<circle cx="32" cy="22" r="10" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 4"/><path d="M46 8l5-4M48 22h7M46 36l5 4M18 8l-5-4M16 22H9M18 36l-5 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    track:
      '<path d="M4 16 Q32 50 60 16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="26" r="6" fill="#ef5b3a" stroke="currentColor" stroke-width="2"/><path d="M24 16q2-4 0-8M32 12q2-4 0-8M40 16q2-4 0-8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    air: '<path d="M8 14h30a6 6 0 1 0-6-6M8 24h42a6 6 0 1 1-6 6M8 34h22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    ball: '<circle cx="30" cy="22" r="11" fill="#ef5b3a" stroke="currentColor" stroke-width="2"/><path d="M46 12l6-4M48 22h7M46 32l6 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    shake:
      '<path d="M6 34 Q32 46 58 34" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M14 26l4-6 4 6 4-6 4 6 4-6 4 6 4-6 4 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    slip: '<path d="M4 18 Q32 50 60 18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M20 22l3 3M30 28l3 3M40 26l3 3" stroke="#6f8fa8" stroke-width="2.4" stroke-linecap="round"/><path d="M50 6l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fff" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>',
    heavy:
      '<circle cx="32" cy="24" r="13" fill="#ef5b3a" stroke="currentColor" stroke-width="2"/><path d="M26 8h12" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    sameN:
      '<g stroke="currentColor" stroke-width="1.6"><rect x="6" y="8" width="10" height="10" fill="#6f8fa8"/><rect x="18" y="8" width="10" height="10" fill="#6f8fa8"/><rect x="36" y="8" width="10" height="10" fill="#6f8fa8"/><rect x="48" y="8" width="10" height="10" fill="#ef5b3a"/><rect x="6" y="26" width="10" height="10" fill="#6f8fa8"/><rect x="18" y="26" width="10" height="10" fill="#6f8fa8"/><rect x="36" y="26" width="10" height="10" fill="#e8b84a"/><rect x="48" y="26" width="10" height="10" fill="#ef5b3a"/></g><path d="M31 8v28" stroke="currentColor" stroke-width="1.4" stroke-dasharray="2 3"/>',
    fewer:
      '<g stroke="currentColor" stroke-width="1.6"><rect x="6" y="16" width="10" height="10" fill="#6f8fa8"/><rect x="18" y="16" width="10" height="10" fill="#6f8fa8"/><rect x="40" y="16" width="10" height="10" fill="#6f8fa8"/></g><path d="M31 8v28" stroke="currentColor" stroke-width="1.4" stroke-dasharray="2 3"/>',
    more: '<g stroke="currentColor" stroke-width="1.6"><rect x="12" y="16" width="10" height="10" fill="#6f8fa8"/><rect x="36" y="8" width="10" height="10" fill="#6f8fa8"/><rect x="48" y="8" width="10" height="10" fill="#e8b84a"/><rect x="36" y="26" width="10" height="10" fill="#ef5b3a"/><rect x="48" y="26" width="10" height="10" fill="#ef5b3a"/></g><path d="M31 8v28" stroke="currentColor" stroke-width="1.4" stroke-dasharray="2 3"/>',
  });
}

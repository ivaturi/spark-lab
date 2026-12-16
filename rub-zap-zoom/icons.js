// @ts-check
// Picture cards for this step's questions: little drawings in a 64×44 box.
// Volt's questions name them by key, such as ["higher", "it goes higher"].
{
  Object.assign(ICON, {
    nothing:
      '<rect x="18" y="30" width="10" height="7" fill="none" stroke="currentColor"/><rect x="34" y="31" width="10" height="7" fill="none" stroke="currentColor"/>',
    jump: '<ellipse cx="32" cy="10" rx="13" ry="8" fill="#c8674a"/><rect x="24" y="22" width="9" height="6" fill="none" stroke="currentColor"/><path d="M40 38 v-12 m-3 3 l3 -3 l3 3" stroke="currentColor" fill="none"/>',
    push: '<ellipse cx="32" cy="10" rx="13" ry="8" fill="#c8674a"/><rect x="4" y="32" width="9" height="6" fill="none" stroke="currentColor"/><rect x="51" y="32" width="9" height="6" fill="none" stroke="currentColor"/>',
    together:
      '<circle cx="22" cy="22" r="10" fill="#c8674a"/><circle cx="42" cy="22" r="10" fill="#c8674a"/>',
    apart:
      '<circle cx="12" cy="22" r="10" fill="#c8674a"/><circle cx="52" cy="22" r="10" fill="#c8674a"/><path d="M26 22 h12" stroke="currentColor"/>',
    stick:
      '<path d="M8 6 h18 v32 h-18z" fill="#d9c7a3"/><ellipse cx="38" cy="22" rx="10" ry="13" fill="#c8674a"/>',
    nada: '<path d="M8 6 h18 v32 h-18z" fill="#d9c7a3"/><ellipse cx="50" cy="22" rx="10" ry="13" fill="#c8674a"/>',
  });
  Object.assign(ICON, {
    air: '<path d="M8 14h30a6 6 0 1 0-6-6M8 24h42a6 6 0 1 1-6 6M8 34h22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    rubbed:
      '<ellipse cx="26" cy="20" rx="12" ry="15" fill="#ef5b3a" stroke="currentColor" stroke-width="2"/><path d="M42 10l5 4-5 4 5 4-5 4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>',
    magnet:
      '<path d="M18 8v14a14 14 0 0 0 28 0V8h-8v14a6 6 0 0 1-12 0V8z" fill="#ef5b3a" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M18 8h8v6h-8zM38 8h8v6h-8z" fill="#ddd" stroke="currentColor" stroke-width="2"/>',
    sticky:
      '<ellipse cx="32" cy="22" rx="12" ry="15" fill="#ef5b3a" stroke="currentColor" stroke-width="2"/><path d="M24 36q2 6 0 8M32 37q2 5-1 7M40 36q-1 5 1 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    tiny: '<g fill="#3d7fd6" stroke="currentColor" stroke-width="1.5"><circle cx="14" cy="14" r="4"/><circle cx="30" cy="26" r="4"/><circle cx="46" cy="12" r="4"/><circle cx="52" cy="32" r="4"/></g><path d="M18 16l8 8M34 24l8-10" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 3"/>',
    jlost:
      '<path d="M6 10l8-5h8l8 5-3 5-2-1v20H11V14l-2 1z" fill="#f3e6c8" stroke="currentColor" stroke-width="2"/><circle cx="44" cy="20" r="5" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3"/><path d="M52 20h8" stroke="currentColor" stroke-width="2"/>',
    bgain:
      '<ellipse cx="22" cy="20" rx="12" ry="15" fill="#ef5b3a" stroke="currentColor" stroke-width="2"/><circle cx="44" cy="14" r="5" fill="#3d7fd6" stroke="currentColor" stroke-width="2"/><circle cx="50" cy="28" r="5" fill="#3d7fd6" stroke="currentColor" stroke-width="2"/>',
    moved:
      '<path d="M6 10l8-5h8l8 5-3 5-2-1v20H11V14l-2 1z" fill="#f3e6c8" stroke="currentColor" stroke-width="2"/><ellipse cx="50" cy="20" rx="9" ry="12" fill="#ef5b3a" stroke="currentColor" stroke-width="2"/><path d="M30 20h10m-4-4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="2.2"/>',
    same: '<g fill="#3d7fd6" stroke="currentColor" stroke-width="1.5"><circle cx="14" cy="22" r="4"/><circle cx="26" cy="22" r="4"/><circle cx="38" cy="22" r="4"/><circle cx="50" cy="22" r="4"/></g>',
    appear:
      '<circle cx="32" cy="22" r="6" fill="#3d7fd6" stroke="currentColor" stroke-width="2"/><path d="M32 4v6M32 34v6M14 22h6M44 22h6M19 9l4 4M45 9l-4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    vanish:
      '<circle cx="32" cy="22" r="7" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3"/><path d="M44 10l6-4M46 22h8M44 34l6 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    paper:
      '<rect x="22" y="26" width="10" height="7" fill="#fff" stroke="currentColor" stroke-width="2"/><rect x="36" y="28" width="10" height="7" fill="#fff" stroke="currentColor" stroke-width="2"/><ellipse cx="34" cy="11" rx="9" ry="8" fill="#ef5b3a" stroke="currentColor" stroke-width="2"/>',
    jumper:
      '<path d="M14 12l10-6h16l10 6-4 7-3-2v21H21V17l-3 2z" fill="#f3e6c8" stroke="currentColor" stroke-width="2"/>',
    twob: '<ellipse cx="20" cy="18" rx="10" ry="13" fill="#ef5b3a" stroke="currentColor" stroke-width="2"/><ellipse cx="44" cy="18" rx="10" ry="13" fill="#ef5b3a" stroke="currentColor" stroke-width="2"/>',
  });
}

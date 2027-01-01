// Iconografía mínima en SVG (trazo), sin dependencias externas.
const P = {
  bolt: '<path d="M13 2 5 13.5h6L10 22l8-11.5h-6L13 2Z"/>',
  brake: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3M6 6l2.1 2.1M15.9 15.9 18 18M18 6l-2.1 2.1M8.1 15.9 6 18"/>',
  weight: '<path d="M6.5 21h11l2-10h-15l2 10Z"/><circle cx="12" cy="6.5" r="3.2"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.6 2.2H4.4L6 16Z"/><path d="M10 21a2.2 2.2 0 0 0 4 0"/><path d="M12 3v2"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/><circle cx="12" cy="15.5" r="1.3"/>',
  cut: '<path d="M4 4l10.5 12.5M20 4 9.5 16.5"/><circle cx="7.2" cy="19" r="2.2"/><circle cx="16.8" cy="19" r="2.2"/>',
  explode: '<path d="M12 3v5M12 16v5M4.2 7.5l4.3 2.5M15.5 14l4.3 2.5M19.8 7.5l-4.3 2.5M8.5 14l-4.3 2.5"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/>',
  rotate: '<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v4.5h-4.5"/>',
  reset: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/><circle cx="12" cy="12" r="1.6"/>',
  fullscreen: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  export: '<path d="M12 3v12M7.5 7.5 12 3l4.5 4.5"/><path d="M5 14v5.5h14V14"/>',
  check: '<path d="M4.5 12.5 9.5 17.5 19.5 6.5"/>',
  arrowRight: '<path d="M4 10h11M11 5l5 5-5 5"/>',
  arrowUp: '<path d="M10 16V5M5.5 9.5 10 5l4.5 4.5"/>',
  arrowDown: '<path d="M10 4v11M5.5 10.5 10 15l4.5-4.5"/>',
  play: '<path d="M7 4.5v15l12-7.5-12-7.5Z"/>',
  external: '<path d="M11 5H5v14h14v-6M14 4h6v6M20 4l-9 9"/>',
  download: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5"/><path d="M5 19h14"/>',
  cube: '<path d="M12 2.8 20 7v10l-8 4.2L4 17V7l8-4.2Z"/><path d="M4 7l8 4.3L20 7M12 11.3v9.9"/>',
  phone: '<path d="M6.5 3.5h3l1.5 4-2 1.5a12 12 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2Z"/>'
};
export function icon(name, cls = '') {
  const body = P[name] || P.cube;
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${cls ? ` class="${cls}"` : ''}>${body}</svg>`;
}

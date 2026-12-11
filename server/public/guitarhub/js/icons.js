// Line icons (original, 24x24, stroke = currentColor).
const svg = (body) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

export const icons = {
  home: svg('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'),
  play: svg('<path d="M3 6h18M3 10h18M3 14h18M3 18h18" opacity=".45"/><rect x="7" y="8" width="4" height="4" rx="1"/><rect x="14" y="12" width="4" height="4" rx="1"/><path d="M5 3v18"/>'),
  library: svg('<rect x="4" y="3" width="5" height="18" rx="1"/><rect x="10" y="3" width="5" height="18" rx="1"/><path d="M17 4l3.5 16"/>'),
  learn: svg('<path d="M2 8l10-5 10 5-10 5z"/><path d="M6 10v5c0 2 3 3.5 6 3.5s6-1.5 6-3.5v-5"/><path d="M22 8v6"/>'),
  theory: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14h18M9 4v16M15 4v16" opacity=".5"/><circle cx="12" cy="11.5" r="1.6" fill="currentColor"/><circle cx="6" cy="16.5" r="1.6" fill="currentColor"/><circle cx="18" cy="6.5" r="1.6" fill="currentColor"/>'),
  practice: svg('<circle cx="12" cy="13" r="8"/><path d="M12 13l4-3"/><path d="M9 2h6"/><path d="M12 2v3"/>'),
  progress: svg('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  settings: svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  tuner: svg('<path d="M4 16a8 8 0 0 1 16 0"/><path d="M12 16l3-6"/><circle cx="12" cy="16" r="1.4" fill="currentColor"/><path d="M4 20h16"/>'),
  wrench: svg('<path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L3 17.8V21h3.2l6.3-6.3a4 4 0 0 0 5.2-5.4l-2.6 2.6-2.4-.4-.4-2.4z"/>'),
  chord: svg('<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M5 7h14M5 11h14M5 15h14M9 3v18M13 3v18M17 3v18" opacity=".45"/><circle cx="9" cy="9" r="1.7" fill="currentColor"/><circle cx="13" cy="13" r="1.7" fill="currentColor"/><circle cx="17" cy="13" r="1.7" fill="currentColor"/>'),
  upload: svg('<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v4h16v-4"/>'),
};

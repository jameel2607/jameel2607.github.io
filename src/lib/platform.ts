const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

/** The keyboard shortcut label for the command menu on this platform. */
export const paletteShortcut = isMac ? '⌘K' : 'Ctrl K';

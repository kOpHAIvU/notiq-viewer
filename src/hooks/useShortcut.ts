import { useEffect, useEffectEvent } from 'react';

interface Shortcut {
  /** Physical key (`KeyN`): with Option held, macOS reports another character in `event.key`. */
  code: string;
  shift?: boolean;
  alt?: boolean;
}

const isMac = () => /Mac|iPhone|iPad/.test(navigator.platform);

/** Label for menus: `⌘⇧L` on a Mac, `Ctrl+Shift+L` elsewhere. */
export function getShortcutLabel({ code, shift, alt }: Shortcut): string {
  const key = code.replace('Key', '');
  if (isMac()) return `⌘${alt ? '⌥' : ''}${shift ? '⇧' : ''}${key}`;
  return ['Ctrl', alt && 'Alt', shift && 'Shift', key].filter(Boolean).join('+');
}

/** Runs `handler` on Cmd/Ctrl + the given keys, instead of the browser's own shortcut. */
export function useShortcut({ code, shift = false, alt = false }: Shortcut, handler: () => void) {
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.code !== code || event.shiftKey !== shift || event.altKey !== alt) return;
    // AltGr reports Ctrl + Alt on Windows, but it's typing a character.
    if (!(event.metaKey || event.ctrlKey) || event.getModifierState('AltGraph')) return;
    event.preventDefault();
    if (!event.repeat) handler();
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKeyDown(event);
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);
}

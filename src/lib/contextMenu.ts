// Where the browser's own right-click menu is more useful than ours: links (open in a new tab),
// images and canvases (save image), text fields (paste, spellcheck), and Shift as an escape hatch.
const NATIVE_TARGETS = 'a[href], img, video, audio, canvas, input, textarea, select, [contenteditable=""], [contenteditable="true"], [data-native-menu]';

interface MenuEvent {
  shiftKey: boolean;
  target: EventTarget | null;
}

export function keepNativeMenu(event: MenuEvent): boolean {
  if (event.shiftKey) return true;
  const target = event.target as Element | null;
  return Boolean(target && typeof target.closest === 'function' && target.closest(NATIVE_TARGETS));
}

/** Keep the menu inside the window with a small margin. */
export function placeMenu(
  { x, y }: { x: number; y: number },
  { width, height }: { width: number; height: number },
  { innerWidth, innerHeight }: { innerWidth: number; innerHeight: number },
  margin = 8,
) {
  return {
    left: Math.max(margin, Math.min(x, innerWidth - width - margin)),
    top: Math.max(margin, Math.min(y, innerHeight - height - margin)),
  };
}

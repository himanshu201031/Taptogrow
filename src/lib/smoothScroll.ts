import type Lenis from 'lenis';

let active: Lenis | null = null;

export function setLenis(instance: Lenis | null): void {
  active = instance;
}

/** Pause smooth scrolling while a dialog or menu covers the page. */
export function lockSmoothScroll(): void {
  active?.stop();
}

export function unlockSmoothScroll(): void {
  active?.start();
}

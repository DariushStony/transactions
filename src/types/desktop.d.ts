/**
 * Type declarations for the desktop app bridge
 * exposed via Electron's contextBridge in preload.ts
 */

interface DesktopAppBridge {
  /** True when running inside the Electron desktop shell */
  readonly isDesktop: true;

  /** Platform identifier */
  readonly platform: 'darwin' | 'win32' | 'linux';
}

interface Window {
  /** Available only when running inside the Electron desktop app */
  desktopApp?: DesktopAppBridge;
}

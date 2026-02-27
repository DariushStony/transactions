/**
 * Electron Preload Script
 *
 * Exposes a minimal, safe API to the renderer process via contextBridge.
 * Keeps contextIsolation enabled for security.
 */

import { contextBridge } from 'electron';

contextBridge.exposeInMainWorld('desktopApp', {
  /** Returns true when running inside the Electron desktop shell. */
  isDesktop: true,

  /** Platform identifier: 'darwin' | 'win32' | 'linux' */
  platform: process.platform,
});

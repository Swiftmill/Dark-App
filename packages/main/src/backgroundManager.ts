import { app, BrowserWindow, ipcMain } from 'electron';
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';

const backgroundSchema = z.array(z.string().min(1));

export class BackgroundManager {
  private backgrounds: string[] = [];
  private currentIndex = 0;

  constructor() {
    this.loadDefaults();
    this.registerIpc();
  }

  private resolveUserMediaPath(rel: string): string {
    const userMedia = path.join(app.getPath('userData'), 'media');
    const candidate = path.isAbsolute(rel) ? rel : path.join(userMedia, rel);
    return candidate;
  }

  private loadDefaults(): void {
    try {
      const defaultsPath = path.join(app.getAppPath(), '..', 'resources', 'backgrounds.json');
      if (fs.existsSync(defaultsPath)) {
        const data = JSON.parse(fs.readFileSync(defaultsPath, 'utf-8')) as unknown;
        const parsed = backgroundSchema.parse(data);
        this.backgrounds = parsed;
      }
    } catch (error) {
      console.warn('Failed to load default backgrounds', error);
    }
  }

  private registerIpc(): void {
    ipcMain.handle('background:set', (_event, payload: unknown) => {
      const parsed = backgroundSchema.safeParse(payload);
      if (!parsed.success) {
        throw new Error('Invalid background payload');
      }
      this.backgrounds = parsed.data;
      this.currentIndex = 0;
      const current = this.getCurrent();
      this.emitCurrent(current);
      return current;
    });

    ipcMain.handle('background:swap', () => {
      const current = this.swap();
      this.emitCurrent(current);
      return current;
    });
  }

  public getCurrent(): string | null {
    if (this.backgrounds.length === 0) return null;
    return this.normalizePath(this.backgrounds[this.currentIndex]);
  }

  public swap(): string | null {
    if (this.backgrounds.length === 0) {
      return null;
    }
    this.currentIndex = (this.currentIndex + 1) % this.backgrounds.length;
    return this.getCurrent();
  }

  private emitCurrent(current: string | null): void {
    if (!current) return;
    const normalized = this.normalizePath(current);
    for (const window of BrowserWindow.getAllWindows()) {
      window.webContents.send('background:current', normalized);
    }
  }

  private normalizePath(input: string): string {
    if (input.startsWith('data:') || /^[a-zA-Z]+:\/\//.test(input)) {
      return input;
    }

    const candidate = this.resolveUserMediaPath(input);
    if (fs.existsSync(candidate)) {
      return candidate;
    }
    const assetLocations = [
      path.join(app.getAppPath(), '..', 'packages', 'renderer', 'assets', input),
      path.join(app.getAppPath(), '..', 'packages', 'renderer', 'src', 'assets', input)
    ];
    for (const candidatePath of assetLocations) {
      if (fs.existsSync(candidatePath)) {
        return candidatePath;
      }
    }
    return candidate;
  }
}

import { contextBridge, ipcRenderer } from 'electron';
import { z } from 'zod';

const glyphRateSchema = z.number().int().min(1).max(1000);
const glyphDataSchema = z.array(
  z.object({
    id: z.string(),
    real: z.string(),
    glyphs: z.array(z.string())
  })
);
const timelineSchema = z.array(
  z.object({
    t: z.number().min(0),
    action: z.string()
  })
);

const backgroundListSchema = z.array(z.string());

const api = {
  background: {
    swap: async (): Promise<string | null> => ipcRenderer.invoke('background:swap'),
    set: async (items: string[]): Promise<string | null> => {
      const parsed = backgroundListSchema.parse(items);
      return ipcRenderer.invoke('background:set', parsed);
    },
    current: async (): Promise<string | null> => ipcRenderer.invoke('background:current'),
    onChange: (callback: (path: string) => void): (() => void) => {
      const listener = (_event: Electron.IpcRendererEvent, payload: string) => callback(payload);
      ipcRenderer.on('background:current', listener);
      return () => ipcRenderer.removeListener('background:current', listener);
    }
  },
  glyphs: {
    setRate: (rate: number): void => {
      const parsed = glyphRateSchema.parse(rate);
      ipcRenderer.send('glyphs:setRate', parsed);
    },
    setData: (data: unknown): void => {
      const parsed = glyphDataSchema.parse(data);
      ipcRenderer.send('glyphs:setData', parsed);
    },
    onRate: (callback: (rate: number) => void): (() => void) => {
      const listener = (_event: Electron.IpcRendererEvent, rate: number) => callback(rate);
      ipcRenderer.on('glyphs:rate', listener);
      return () => ipcRenderer.removeListener('glyphs:rate', listener);
    },
    onData: (callback: (data: z.infer<typeof glyphDataSchema>) => void): (() => void) => {
      const listener = (_event: Electron.IpcRendererEvent, data: z.infer<typeof glyphDataSchema>) => callback(data);
      ipcRenderer.on('glyphs:data', listener);
      return () => ipcRenderer.removeListener('glyphs:data', listener);
    }
  },
  timeline: {
    load: async (payload: unknown): Promise<{ t: number; action: string }[]> => {
      const parsed = timelineSchema.parse(payload);
      return parsed;
    }
  },
  system: {
    getVersion: async (): Promise<string> => ipcRenderer.invoke('app:getVersion')
  },
  assets: {
    getLogo: async (): Promise<string | null> => ipcRenderer.invoke('assets:logo')
  }
};

contextBridge.exposeInMainWorld('api', api);

export type PreloadApi = typeof api;

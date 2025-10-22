import { app, BrowserWindow, ipcMain, nativeTheme, session } from 'electron';
import fs from 'node:fs';
import path from 'node:path';
import { BackgroundManager } from './backgroundManager';
import { configureAppSecurity } from './security';

const isDev = !app.isPackaged;
let mainWindow: BrowserWindow | null = null;
let backgroundManager: BackgroundManager | null = null;

const createWindow = async (): Promise<void> => {
  const preloadPath = path.join(app.getAppPath(), 'packages', 'preload', 'dist', 'preload.cjs');

  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1280,
    minHeight: 720,
    show: false,
    backgroundColor: '#050505',
    titleBarStyle: 'hiddenInset',
    vibrancy: 'ultra-dark',
    webPreferences: {
      preload: preloadPath,
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: true,
      backgroundThrottling: false,
      spellcheck: false,
      devTools: isDev,
      safeDialogs: true,
      enableWebSQL: false,
      autoplayPolicy: 'no-user-gesture-required'
    }
  });

  configureAppSecurity(mainWindow);

  if (isDev) {
    await mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    const indexPath = path.join(app.getAppPath(), 'packages', 'renderer', 'dist', 'index.html');
    await mainWindow.loadFile(indexPath);
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  nativeTheme.themeSource = 'dark';

  if (backgroundManager) {
    const current = backgroundManager.getCurrent();
    if (current) {
      mainWindow.webContents.send('background:current', current);
    }
  }
};

const registerAppSecurity = (): void => {
  app.on('web-contents-created', (_event, contents) => {
    contents.on('will-navigate', (event) => {
      event.preventDefault();
    });

    contents.setWindowOpenHandler(() => ({ action: 'deny' }));
  });

  session.defaultSession.setPermissionRequestHandler((_webContents, _permission, callback) => {
    callback(false);
  });

  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [
          "default-src 'self'; img-src 'self' data: file:; media-src 'self' file:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'"
        ]
      }
    });
  });
};

const registerIpc = (): void => {
  ipcMain.handle('app:getVersion', () => app.getVersion());

  ipcMain.handle('background:current', () => {
    return backgroundManager?.getCurrent() ?? null;
  });

  ipcMain.handle('assets:logo', () => {
    const candidate = path.join(app.getPath('userData'), 'media', 'logo-triangle.png');
    if (fs.existsSync(candidate)) {
      return candidate;
    }
    return null;
  });

  ipcMain.on('glyphs:setRate', (event, rate: number) => {
    BrowserWindow.getAllWindows().forEach((win) => {
      if (event.sender.id === win.webContents.id) {
        win.webContents.send('glyphs:rate', rate);
      }
    });
  });

  ipcMain.on('glyphs:setData', (event, data) => {
    BrowserWindow.getAllWindows().forEach((win) => {
      if (event.sender.id === win.webContents.id) {
        win.webContents.send('glyphs:data', data);
      }
    });
  });
};

app.whenReady().then(async () => {
  registerAppSecurity();
  backgroundManager = new BackgroundManager();
  registerIpc();
  await createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      void createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});


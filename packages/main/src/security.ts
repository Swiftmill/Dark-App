import { app, BrowserWindow, WebContents } from 'electron';

export const applySecuritySettings = (contents: WebContents): void => {
  contents.on('will-navigate', (event) => {
    event.preventDefault();
  });

  contents.setWindowOpenHandler(() => ({ action: 'deny' }));
};

export const configureAppSecurity = (mainWindow: BrowserWindow): void => {
  app.commandLine.appendSwitch('disable-features', 'OutOfBlinkCors');

  mainWindow.webContents.on('did-create-window', (child) => {
    applySecuritySettings(child);
  });

  applySecuritySettings(mainWindow.webContents);
};

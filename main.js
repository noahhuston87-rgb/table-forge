// Table Forge — desktop app shell (Electron)
const { app, BrowserWindow, protocol, net, shell, ipcMain, clipboard, dialog, Menu } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { pathToFileURL } = require('url');

const REPO = 'noahhuston87-rgb/table-forge';
const DOWNLOAD_URL = 'https://github.com/' + REPO + '/releases/latest';
const ROOT = path.join(__dirname, 'app');

// The game runs from app://tf/ so its saved games live in a stable place on this computer.
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }]);

if (!app.requestSingleInstanceLock()) { app.quit(); }

let win = null;
let update = { available: false };

function createWindow() {
  win = new BrowserWindow({
    width: 1400, height: 900, minWidth: 900, minHeight: 600,
    backgroundColor: '#1b1610', title: 'Table Forge', autoHideMenuBar: true,
    icon: path.join(__dirname, 'app', 'icon-512.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  win.loadURL('app://tf/index.html');
  // links to websites open in the normal browser
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://tf/')) { e.preventDefault(); if (/^https?:\/\//.test(url)) shell.openExternal(url); } });
  // the DM is warned before closing while players are connected
  win.webContents.on('will-prevent-unload', e => {
    const choice = dialog.showMessageBoxSync(win, { type: 'question', buttons: ['Close anyway', 'Keep playing'], defaultId: 1, cancelId: 1, title: 'Players are connected', message: 'Players are connected to your game.', detail: 'If you close Table Forge they will be disconnected until you open the game again. Your game is saved.' });
    if (choice === 0) e.preventDefault();
  });
  win.on('closed', () => { win = null; });
}

async function checkForUpdate() {
  try {
    const res = await net.fetch('https://api.github.com/repos/' + REPO + '/releases/latest', { headers: { 'User-Agent': 'NightCityTable' } });
    if (!res.ok) return;
    const rel = await res.json();
    const latest = String(rel.tag_name || '').replace(/^v/, '');
    const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) > (y[i] || 0)) return true; if ((x[i] || 0) < (y[i] || 0)) return false; } return false; };
    if (latest && newer(latest, app.getVersion())) {
      update = { available: true, version: latest, url: rel.html_url || DOWNLOAD_URL };
      if (win) win.webContents.send('tf:update', update);
    }
  } catch (e) { /* offline: try again next launch */ }
}

ipcMain.on('tf:info', e => { e.returnValue = { version: app.getVersion(), downloadUrl: DOWNLOAD_URL, update }; });
ipcMain.handle('tf:clip-read', () => clipboard.readText());
ipcMain.on('tf:clip-write', (e, t) => clipboard.writeText(String(t || '')));
ipcMain.on('tf:open-external', (e, url) => { if (/^https:\/\//.test(String(url))) shell.openExternal(url); });
// web lookups for the game: Homebrewery documents, the free D&D rules (SRD) and Spotify → YouTube song lookups (only these sites)
const FETCH_HOSTS = ['homebrewery.naturalcrit.com', 'www.dnd5eapi.co', 'dnd5eapi.co', 'open.spotify.com', 'www.youtube.com'];
ipcMain.handle('tf:fetch-text', async (e, url) => {
  const u = new URL(String(url));
  if (u.protocol !== 'https:' || !FETCH_HOSTS.includes(u.hostname)) throw new Error('not allowed');
  const r = await net.fetch(u.href, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 TableForge', 'Accept-Language': 'en-US,en;q=0.9', 'Cookie': 'CONSENT=YES+1' } });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return await r.text();
});
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => {
  protocol.handle('app', req => {
    const u = new URL(req.url);
    let p = decodeURIComponent(u.pathname); if (p === '/' || p === '') p = '/index.html';
    const file = path.normalize(path.join(ROOT, p));
    if (!file.startsWith(ROOT)) return new Response('Not found', { status: 404 });
    return net.fetch(pathToFileURL(file).toString());
  });
  Menu.setApplicationMenu(process.platform === 'darwin' ? Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'editMenu' }, { role: 'viewMenu' }, { role: 'windowMenu' }]) : null);
  createWindow();
  win.webContents.once('did-finish-load', () => setTimeout(checkForUpdate, 3000));
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });

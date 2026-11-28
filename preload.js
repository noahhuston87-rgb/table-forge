// Small, safe bridge between the game page and the desktop app.
const { contextBridge, ipcRenderer } = require('electron');
const info = ipcRenderer.sendSync('tf:info');
const listeners = [];
let update = info.update;
ipcRenderer.on('tf:update', (e, u) => { update = u; listeners.forEach(f => { try { f(u); } catch (er) { } }); });
contextBridge.exposeInMainWorld('tfDesktop', {
  version: info.version,
  downloadUrl: info.downloadUrl,
  getUpdate: () => update,
  onUpdate: fn => { if (typeof fn === 'function') listeners.push(fn); },
  readClipboard: () => ipcRenderer.invoke('tf:clip-read'),
  writeClipboard: t => ipcRenderer.send('tf:clip-write', String(t)),
  openExternal: url => ipcRenderer.send('tf:open-external', String(url)),
  fetchText: url => ipcRenderer.invoke('tf:fetch-text', String(url))
});

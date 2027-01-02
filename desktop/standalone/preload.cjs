'use strict';

const { contextBridge, ipcRenderer } = require('electron');

// This preload belongs only to the packaged start screen. Neither game
// renderer gets a bridge, Node, filesystem access, or a way to request URLs.
contextBridge.exposeInMainWorld('adventure', {
  choose: mode => ipcRenderer.send('choose', mode),
  cancel: () => ipcRenderer.send('cancel'),
  onState: callback => { ipcRenderer.on('state', (_event, state) => callback(state)); },
  mac: process.platform === 'darwin'
});

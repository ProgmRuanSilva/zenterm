"use strict";
const electron = require("electron");
electron.contextBridge.exposeInMainWorld("electronAPI", {
  onData: (callback) => {
    electron.ipcRenderer.on("pty:data", (_, data) => callback(data));
  },
  sendInput: (data) => {
    electron.ipcRenderer.send("pty:input", data);
  },
  resize: (cols, rows) => {
    electron.ipcRenderer.send("pty:resize", { cols, rows });
  }
});

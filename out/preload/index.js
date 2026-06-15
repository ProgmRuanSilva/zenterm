"use strict";
const electron = require("electron");
electron.contextBridge.exposeInMainWorld("electronAPI", {
  onData: (callback) => {
    const handler = (_, data) => callback(data);
    electron.ipcRenderer.on("pty:data", handler);
    return () => electron.ipcRenderer.removeListener("pty:data", handler);
  },
  sendInput: (data) => {
    electron.ipcRenderer.send("pty:input", data);
  },
  resize: (cols, rows) => {
    electron.ipcRenderer.send("pty:resize", { cols, rows });
  }
});

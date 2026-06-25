const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
    sendLogin: (data) => ipcRenderer.send('auth:login-request', data),
    onLoginResponse: (callback) => ipcRenderer.on('auth:login-response', (event, arg) => callback(arg)),

    sendRegister: (data) => ipcRenderer.send('auth:register-request', data),
    onRegisterResponse: (callback) => ipcRenderer.on('auth:register-response', (event, arg) => callback(arg))
});
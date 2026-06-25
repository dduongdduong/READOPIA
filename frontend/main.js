const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const http = require('http');

let mainWindow;
let backendProcess = null;

function getBackendJarPath() {
    if (app.isPackaged) {
        return path.join(process.resourcesPath, 'backend.jar');
    } else {
        return path.join(__dirname, '..', 'backend', 'target', 'backend-0.0.1-SNAPSHOT.jar');
    }
}

function startBackend() {
    const jarPath = getBackendJarPath();
    console.log('Starting backend from:', jarPath);

    backendProcess = spawn('java', ['-jar', jarPath], {
        detached: false,
        stdio: 'ignore'
    });

    backendProcess.on('error', (err) => {
        console.error('Failed to start backend:', err);
        dialog.showErrorBox(
            'Lỗi khởi động Backend',
            'Không thể chạy backend.jar. Vui lòng kiểm tra Java đã được cài đặt chưa.\n\nLỗi: ' + err.message
        );
    });

    backendProcess.on('exit', (code) => {
        console.log('Backend exited with code:', code);
    });
}

function waitForBackend(retries = 30, callback) {
    http.get('http://localhost:8080/api/auth/login', () => {
        callback();
    }).on('error', () => {
        if (retries > 0) {
            setTimeout(() => waitForBackend(retries - 1, callback), 1000);
        } else {
            console.warn('Backend not ready after timeout, opening app anyway.');
            callback();
        }
    });
}

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1440,
        height: 900,
        minWidth: 1024,
        minHeight: 700,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true
        },
        titleBarStyle: 'default',
        icon: path.join(__dirname, 'assets/icon.png'),
        show: false
    });

    mainWindow.loadFile(path.join(__dirname, 'welcome.html'));

    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
    });
}

app.whenReady().then(() => {
    startBackend();
    waitForBackend(30, () => {
        createWindow();
    });

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('window-all-closed', () => {
    if (backendProcess) {
        backendProcess.kill();
    }
    if (process.platform !== 'darwin') app.quit();
});

ipcMain.on('auth:login-request', async (event, credentials) => {
    const https = require('http');
    const data = JSON.stringify({ username: credentials.username, password: credentials.password });

    const options = {
        hostname: 'localhost',
        port: 8080,
        path: '/api/auth/login',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(data)
        }
    };

    const req = https.request(options, (res) => {
        let body = '';
        res.on('data', (chunk) => body += chunk);
        res.on('end', () => {
            try {
                const result = JSON.parse(body);
                if (res.statusCode === 200) {
                    event.reply('auth:login-response', { success: true, data: result });
                } else {
                    event.reply('auth:login-response', { success: false, message: result.message || 'Đăng nhập thất bại' });
                }
            } catch (e) {
                console.error('Error parsing login response:', e);
                event.reply('auth:login-response', { success: false, message: 'Lỗi phân tích phản hồi từ server', error: e.message });
            }
        });
    });

    req.on('error', (e) => {
        event.reply('auth:login-response', { success: false, message: 'Không kết nối được tới Server. Vui lòng bật Spring Boot!' });
    });

    req.write(data);
    req.end();
});

ipcMain.on('auth:register-request', async (event, accountData) => {
    const https = require('http');
    const data = JSON.stringify({
        username: accountData.username,
        email: accountData.email,
        password: accountData.password
    });

    const options = {
        hostname: 'localhost',
        port: 8080,
        path: '/api/auth/register',
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(data)
        }
    };

    const req = https.request(options, (res) => {
        let body = '';
        res.on('data', (chunk) => body += chunk);
        res.on('end', () => {
            try {
                const result = JSON.parse(body);
                if (res.statusCode === 200) {
                    event.reply('auth:register-response', { success: true, message: result.message || 'Đăng ký thành công!' });
                } else {
                    event.reply('auth:register-response', { success: false, message: result.message || 'Đăng ký thất bại' });
                }
            } catch (e) {
                console.error('Error parsing register response:', e);
                event.reply('auth:register-response', { success: false, message: 'Lỗi phân tích phản hồi từ server', error: e.message });
            }
        });
    });

    req.on('error', () => {
        event.reply('auth:register-response', { success: false, message: 'Không kết nối được tới Server!' });
    });

    req.write(data);
    req.end();
});

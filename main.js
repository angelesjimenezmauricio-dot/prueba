
const { app, BrowserWindow } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

let bridgeProcess;

function createWindow() {
    // Iniciar el servidor Bridge automáticamente
    bridgeProcess = spawn('node', [path.join(__dirname, 'server.js')]);

    bridgeProcess.stdout.on('data', (data) => {
        console.log(`Bridge: ${data}`);
    });

    const win = new BrowserWindow({
        width: 1280,
        height: 800,
        title: "SIG-BILLAR | Control Industrial",
        icon: path.join(__dirname, 'icon.png'),
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true
        }
    });

    win.setMenuBarVisibility(false);
    
    // Esperar un segundo a que el bridge inicie antes de cargar la URL
    setTimeout(() => {
        win.loadURL('http://localhost:3010');
    }, 1500);
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
    if (bridgeProcess) bridgeProcess.kill();
    if (process.platform !== 'darwin') app.quit();
});

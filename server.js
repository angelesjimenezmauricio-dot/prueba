
const express = require('express');
const sql = require('mssql');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const bodyParser = require('body-parser');
const { transform } = require('sucrase');

/**
 * SIG-BILLAR KERNEL BRIDGE v10.7
 * Motor de Transpilación ESM Nativo
 */
const app = express();
app.use(cors());
app.use(bodyParser.json({ limit: '100mb' }));

const PORT = 3010;

// Middleware de Transpilación: Convierte TSX a JS manteniendo IMPORT/EXPORT nativos
app.use((req, res, next) => {
    const cleanPath = req.path.split('?')[0];
    if (cleanPath.endsWith('.tsx') || cleanPath.endsWith('.ts')) {
        const filePath = path.join(__dirname, cleanPath);
        if (fs.existsSync(filePath)) {
            try {
                const code = fs.readFileSync(filePath, 'utf8');
                // IMPORTANTE: Quitamos 'imports' de los transforms para que no genere 'require()'
                const result = transform(code, {
                    transforms: ['typescript', 'jsx'],
                    production: false
                });
                res.setHeader('Content-Type', 'application/javascript; charset=UTF-8');
                return res.send(result.code);
            } catch (err) {
                console.error(`[KERNEL ERROR] ${cleanPath}:`, err.message);
                return res.status(500).send(`console.error("Error en Transpilador: ${err.message}");`);
            }
        }
    }
    next();
});

app.use(express.static(__dirname));

const DB_NAME = 'SIG_BILLAR_PRO';
const config = {
    server: '127.0.0.1',
    user: 'sa',
    password: 'TuPasswordSeguro123',
    database: 'master',
    options: {
        instanceName: 'SQLEXPRESS',
        encrypt: false,
        trustServerCertificate: true,
        connectTimeout: 30000,
        port: 1433
    }
};

let isSystemReady = false;

async function checkInfrastructure() {
    try {
        let pool = await sql.connect(config);
        await pool.request().query(`IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = '${DB_NAME}') CREATE DATABASE ${DB_NAME}`);
        const sigPool = await sql.connect({...config, database: DB_NAME});
        await sigPool.request().query(`
            IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='SIG_Persistence' AND xtype='U')
            BEGIN
                CREATE TABLE SIG_Persistence (
                    Id INT PRIMARY KEY IDENTITY(1,1),
                    StateJSON NVARCHAR(MAX) NOT NULL,
                    LastUpdate DATETIME DEFAULT GETDATE()
                );
            END
        `);
        isSystemReady = true;
        console.log('✅ KERNEL SQL CONECTADO');
    } catch (err) {
        console.error('❌ SQL ERROR:', err.message);
        setTimeout(checkInfrastructure, 5000);
    }
}

app.get('/api/health', (req, res) => res.json({ status: isSystemReady ? 'CONNECTED' : 'WAITING' }));

app.post('/api/get_state', async (req, res) => {
    try {
        let pool = await sql.connect({...config, database: DB_NAME});
        let result = await pool.request().query('SELECT TOP 1 StateJSON FROM SIG_Persistence ORDER BY LastUpdate DESC');
        res.json({ success: true, data: result.recordset.length > 0 ? JSON.parse(result.recordset[0].StateJSON) : null });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/sync_state', async (req, res) => {
    try {
        const state = JSON.stringify(req.body);
        let pool = await sql.connect({...config, database: DB_NAME});
        const request = new sql.Request();
        request.input('json', sql.NVarChar(sql.MAX), state);
        await request.query('INSERT INTO SIG_Persistence (StateJSON) VALUES (@json)');
        res.json({ success: true });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('*', (req, res) => {
    if (!req.path.includes('.')) {
        res.sendFile(path.join(__dirname, 'index.html'));
    } else {
        res.status(404).send('Not Found');
    }
});

app.listen(PORT, () => {
    console.log(`\n🚀 SIG-BILLAR KERNEL ACTIVO`);
    console.log(`🔗 URL: http://localhost:${PORT}`);
    checkInfrastructure();
});

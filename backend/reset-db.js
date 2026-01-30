const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

dotenv.config();

const dbPath = path.join(__dirname, 'db');

async function reset() {
    console.log('🧨 Starting Hard Reset...');

    // 1. Delete DB folder
    if (fs.existsSync(dbPath)) {
        console.log('🗑️ Deleting db folder...');
        try {
            fs.rmSync(dbPath, { recursive: true, force: true });
            console.log('✅ db folder deleted.');
        } catch (e) {
            console.error('❌ Failed to delete db folder. Is the server still running?', e.message);
            process.exit(1);
        }
    }

    console.log('✨ Data cleared. Now start the server with: node server.js');
}

reset();

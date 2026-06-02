import fs from 'fs';
import path from 'path';
import os from 'os';

// 1. Determine absolute paths
const projectPath = path.resolve('.');
const desktopPath = path.join(os.homedir(), 'Desktop');
const batFilePath = path.join(desktopPath, 'Start_Sticker_App.bat');

// 2. Define the batch file content
const batContent = `@echo off
echo Starting Sticker Printing Layout Tool...
cd /d "${projectPath}"
start http://localhost:5173
npm run dev
pause
`;

// 3. Write the batch file to the Desktop
try {
    fs.writeFileSync(batFilePath, batContent);
    console.log(`Success! Desktop shortcut created at: ${batFilePath}`);
    console.log(`Project directory: ${projectPath}`);
} catch (error) {
    console.error('Error creating desktop shortcut:', error.message);
}

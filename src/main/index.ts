import { app, BrowserWindow, ipcMain } from 'electron';
import * as path from 'path';
import { PlaywrightExecutor } from './playwright-executor';
import { DSLParser } from '../common/dsl-parser';
import { DSLCompletion } from '../common/completion';

let mainWindow: BrowserWindow | null = null;
const executor = new PlaywrightExecutor();
const parser = new DSLParser();
const completion = new DSLCompletion();

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));

  // 開発時はDevToolsを開く
  if (process.env.NODE_ENV === 'development') {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();
  setupIPC();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

/**
 * IPC（プロセス間通信）のセットアップ
 */
function setupIPC(): void {
  // DSLを実行する
  ipcMain.handle('execute-dsl', async (event, dslText: string) => {
    try {
      const workflow = parser.parse(dslText);
      const result = await executor.executeWorkflow(workflow);
      return result;
    } catch (error) {
      return {
        success: false,
        message: 'エラーが発生しました',
        error: error instanceof Error ? error.message : String(error),
      };
    }
  });

  // ブラウザを閉じる
  ipcMain.handle('close-browser', async () => {
    try {
      await executor.close();
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
      };
    }
  });

  // 補完候補を取得
  ipcMain.handle('get-completions', (_event, inputText: string) => {
    return completion.getCompletions(inputText);
  });
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// モード切り替え
const dslModeBtn = document.getElementById('dsl-mode');
const guiModeBtn = document.getElementById('gui-mode');
const dslEditor = document.getElementById('dsl-editor');
const guiEditor = document.getElementById('gui-editor');

dslModeBtn.addEventListener('click', () => {
  dslModeBtn.classList.add('active');
  guiModeBtn.classList.remove('active');
  dslEditor.style.display = 'block';
  guiEditor.style.display = 'none';
});

guiModeBtn.addEventListener('click', () => {
  guiModeBtn.classList.add('active');
  dslModeBtn.classList.remove('active');
  guiEditor.style.display = 'block';
  dslEditor.style.display = 'none';
});

// アクションボタン
const runBtn = document.getElementById('run-btn');
const saveBtn = document.getElementById('save-btn');
const loadBtn = document.getElementById('load-btn');
const outputText = document.getElementById('output-text');

// Electronのrequireを使用
const { ipcRenderer } = require('electron');

// 実行ボタン
runBtn.addEventListener('click', async () => {
  const dslInput = document.getElementById('dsl-input').value;

  if (!dslInput.trim()) {
    outputText.textContent = 'DSLを入力してください';
    return;
  }

  try {
    runBtn.disabled = true;
    outputText.textContent = '実行中...\n\n入力されたDSL:\n' + dslInput;

    // メインプロセスにDSL実行を依頼
    const result = await ipcRenderer.invoke('execute-dsl', dslInput);

    if (result.success) {
      outputText.textContent = '✓ 実行成功\n\n' + result.message;
    } else {
      outputText.textContent = '✗ 実行失敗\n\n' +
        result.message + '\n\n' +
        (result.error ? 'エラー詳細:\n' + result.error : '');
    }
  } catch (error) {
    outputText.textContent = '✗ エラーが発生しました\n\n' + error.message;
  } finally {
    runBtn.disabled = false;
  }
});

// 保存ボタン
saveBtn.addEventListener('click', () => {
  const dslInput = document.getElementById('dsl-input').value;
  if (!dslInput.trim()) {
    outputText.textContent = '保存するDSLがありません';
    return;
  }

  try {
    localStorage.setItem('saved-dsl', dslInput);
    outputText.textContent = '✓ DSLを保存しました';
  } catch (error) {
    outputText.textContent = '✗ 保存に失敗しました\n\n' + error.message;
  }
});

// 読み込みボタン
loadBtn.addEventListener('click', () => {
  try {
    const savedDsl = localStorage.getItem('saved-dsl');
    if (savedDsl) {
      document.getElementById('dsl-input').value = savedDsl;
      outputText.textContent = '✓ DSLを読み込みました';
    } else {
      outputText.textContent = '保存されたDSLがありません';
    }
  } catch (error) {
    outputText.textContent = '✗ 読み込みに失敗しました\n\n' + error.message;
  }
});

// ページ読み込み時に保存されたDSLがあれば読み込む
window.addEventListener('DOMContentLoaded', () => {
  try {
    const savedDsl = localStorage.getItem('saved-dsl');
    if (savedDsl) {
      document.getElementById('dsl-input').value = savedDsl;
    }
  } catch (error) {
    console.error('Failed to load saved DSL:', error);
  }
});

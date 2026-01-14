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

runBtn.addEventListener('click', () => {
  const dslInput = document.getElementById('dsl-input').value;
  outputText.textContent = '実行中...\n\n' +
    '入力されたDSL:\n' +
    dslInput + '\n\n' +
    '※ Playwright実行機能は実装予定です';
});

saveBtn.addEventListener('click', () => {
  outputText.textContent = '保存機能は実装予定です';
});

loadBtn.addEventListener('click', () => {
  outputText.textContent = '読み込み機能は実装予定です';
});

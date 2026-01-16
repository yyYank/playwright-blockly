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

// ============================================
// 補完機能（Completion）
// ============================================
const completionDropdown = document.getElementById('completion-dropdown');
const completionList = document.getElementById('completion-list');
const dslInput = document.getElementById('dsl-input');

let completionItems = [];
let selectedIndex = -1;

/**
 * 現在の行番号を取得（0始まり）
 */
function getCurrentLineNumber() {
  const cursorPosition = dslInput.selectionStart;
  const text = dslInput.value.substring(0, cursorPosition);
  return text.split('\n').length - 1;
}

/**
 * 現在の行のテキストを取得
 */
function getCurrentLineText() {
  const cursorPosition = dslInput.selectionStart;
  const text = dslInput.value;

  // カーソル位置から行の先頭を見つける
  let lineStart = cursorPosition;
  while (lineStart > 0 && text[lineStart - 1] !== '\n') {
    lineStart--;
  }

  // カーソル位置から行の末尾を見つける
  let lineEnd = cursorPosition;
  while (lineEnd < text.length && text[lineEnd] !== '\n') {
    lineEnd++;
  }

  const lineText = text.substring(lineStart, cursorPosition);
  // 行頭のマークダウン記号（- ）を除去
  return lineText.replace(/^-\s*/, '').trim();
}

/**
 * カーソル位置の下にドロップダウンを配置
 */
function positionDropdown() {
  const lineNumber = getCurrentLineNumber();
  const computedStyle = window.getComputedStyle(dslInput);
  const lineHeight = parseFloat(computedStyle.lineHeight) || 20;
  const paddingTop = parseFloat(computedStyle.paddingTop) || 15;

  // 現在の行の位置を計算（スクロール位置も考慮）
  const topPosition = paddingTop + lineNumber * lineHeight - dslInput.scrollTop;

  completionDropdown.style.top = `${topPosition}px`;
}

/**
 * 補完候補をドロップダウンに表示
 */
function showCompletions(items) {
  completionItems = items;
  selectedIndex = -1;

  completionList.innerHTML = '';

  items.forEach((item, index) => {
    const li = document.createElement('li');
    li.innerHTML = `
      <div class="completion-item-template">${escapeHtml(item.template)}</div>
      <div class="completion-item-description">${escapeHtml(item.description || '')}</div>
    `;
    li.addEventListener('click', () => selectCompletion(index));
    li.addEventListener('mouseenter', () => {
      selectedIndex = index;
      updateSelection();
    });
    completionList.appendChild(li);
  });

  positionDropdown();
  completionDropdown.style.display = 'block';
}

/**
 * ドロップダウンを非表示
 */
function hideCompletions() {
  completionDropdown.style.display = 'none';
  completionItems = [];
  selectedIndex = -1;
}

/**
 * 選択状態を更新
 */
function updateSelection() {
  const items = completionList.querySelectorAll('li');
  items.forEach((item, index) => {
    if (index === selectedIndex) {
      item.classList.add('selected');
      item.scrollIntoView({ block: 'nearest' });
    } else {
      item.classList.remove('selected');
    }
  });
}

/**
 * 補完を選択して挿入
 */
function selectCompletion(index) {
  if (index < 0 || index >= completionItems.length) return;

  const item = completionItems[index];
  const cursorPosition = dslInput.selectionStart;
  const text = dslInput.value;

  // 現在の行の開始位置を見つける
  let lineStart = cursorPosition;
  while (lineStart > 0 && text[lineStart - 1] !== '\n') {
    lineStart--;
  }

  // 行の末尾を見つける
  let lineEnd = cursorPosition;
  while (lineEnd < text.length && text[lineEnd] !== '\n') {
    lineEnd++;
  }

  // 行頭のマークダウン記号を保持
  const linePrefix = text.substring(lineStart, cursorPosition).match(/^(-\s*)?/)?.[0] || '- ';

  // テンプレートを挿入
  const newText = text.substring(0, lineStart) + linePrefix + item.template + text.substring(lineEnd);
  dslInput.value = newText;

  // カーソルを挿入した行の末尾に移動
  const newCursorPosition = lineStart + linePrefix.length + item.template.length;
  dslInput.setSelectionRange(newCursorPosition, newCursorPosition);

  hideCompletions();
  dslInput.focus();
}

/**
 * HTMLをエスケープ
 */
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// 入力時に補完候補を取得
dslInput.addEventListener('input', async () => {
  const currentLineText = getCurrentLineText();

  if (currentLineText.length === 0) {
    // 空の場合は全候補を表示
    const result = await ipcRenderer.invoke('get-completions', '');
    if (result.items.length > 0) {
      showCompletions(result.items);
    } else {
      hideCompletions();
    }
  } else {
    // 入力テキストでフィルタリング
    const result = await ipcRenderer.invoke('get-completions', currentLineText);
    if (result.items.length > 0) {
      showCompletions(result.items);
    } else {
      hideCompletions();
    }
  }
});

// キーボード操作
dslInput.addEventListener('keydown', (e) => {
  if (completionDropdown.style.display === 'none') return;

  switch (e.key) {
    case 'ArrowDown':
      e.preventDefault();
      selectedIndex = Math.min(selectedIndex + 1, completionItems.length - 1);
      updateSelection();
      break;
    case 'ArrowUp':
      e.preventDefault();
      selectedIndex = Math.max(selectedIndex - 1, 0);
      updateSelection();
      break;
    case 'Enter':
      if (selectedIndex >= 0) {
        e.preventDefault();
        selectCompletion(selectedIndex);
      }
      break;
    case 'Escape':
      e.preventDefault();
      hideCompletions();
      break;
    case 'Tab':
      if (selectedIndex >= 0) {
        e.preventDefault();
        selectCompletion(selectedIndex);
      } else if (completionItems.length > 0) {
        e.preventDefault();
        selectCompletion(0);
      }
      break;
  }
});

// フォーカスを失った時にドロップダウンを非表示
dslInput.addEventListener('blur', () => {
  // 少し遅延させてクリックイベントが先に処理されるようにする
  setTimeout(() => {
    hideCompletions();
  }, 200);
});

// スクロール時にドロップダウンの位置を更新
dslInput.addEventListener('scroll', () => {
  if (completionDropdown.style.display !== 'none') {
    positionDropdown();
  }
});

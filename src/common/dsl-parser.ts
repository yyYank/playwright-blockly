import { Action, Workflow } from './types';
import {
  createNavigateAction,
  createClickAction,
  createInputAction,
  createWaitAction,
  createCloseBrowserAction,
  SelectorType,
} from './action-schema-factory';

const ACTION_PATTERNS = {
  navigate: /"([^"]+)"\s*へアクセスする/,
  click: /(id|class|css|xpath)\s+"([^"]+)"\s*で(?:.*?クリック|.*?ボタンを押す|.*?選択)/,
  input: /"([^"]+)"\s*と入力/,
  wait: /(\d+)\s*(秒|ミリ秒)\s*待つ/,
  closeBrowser: /ブラウザを閉じる/,
} as const;

type ActionType = keyof typeof ACTION_PATTERNS;

function matchAction(text: string): { type: ActionType; match: RegExpMatchArray } | null {
  for (const [type, pattern] of Object.entries(ACTION_PATTERNS)) {
    const match = text.match(pattern);
    if (match) {
      return { type: type as ActionType, match };
    }
  }
  return null;
}

/**
 * DSL（Markdown形式）をパースしてWorkflowオブジェクトに変換する
 */
export class DSLParser {
  /**
   * Markdown形式のDSLをパースする
   */
  parse(dslText: string): Workflow {
    const lines = dslText.split('\n').map(line => line.trim());

    let workflowName = 'Untitled Workflow';
    const actions: Action[] = [];

    for (const line of lines) {
      // 空行をスキップ
      if (!line) continue;

      // ワークフロー名を取得（## で始まる行）
      if (line.startsWith('##')) {
        workflowName = line.substring(2).trim();
        continue;
      }

      // リスト項目（- で始まる行）をパース
      if (line.startsWith('-')) {
        const actionText = line.substring(1).trim();
        const action = this.parseAction(actionText);
        if (action) {
          actions.push(action);
        }
      }
    }

    return {
      name: workflowName,
      actions,
    };
  }

  /**
   * 個別のアクション文字列をパースする
   */
  private parseAction(text: string): Action | null {
    const result = matchAction(text);
    if (!result) {
      console.warn(`Could not parse action: ${text}`);
      return null;
    }

    const { type, match } = result;

    switch (type) {
      case 'navigate':
        return createNavigateAction(match[1]);

      case 'click': {
        const selectorType = match[1] as SelectorType;
        return createClickAction(match[2], selectorType);
      }

      case 'input':
        return createInputAction(match[1]);

      case 'wait': {
        const value = parseInt(match[1], 10);
        const milliseconds = match[2] === '秒' ? value * 1000 : value;
        return createWaitAction(milliseconds);
      }

      case 'closeBrowser':
        return createCloseBrowserAction();
    }
  }

  /**
   * ワークフローをDSL文字列に変換する（逆変換）
   */
  serialize(workflow: Workflow): string {
    let result = `## ${workflow.name}\n\n`;

    for (const action of workflow.actions) {
      switch (action.type) {
        case 'navigate':
          result += `- "${action.url}" へアクセスする\n`;
          break;
        case 'click':
          result += `- ${action.selectorType} "${action.selector}" でクリック\n`;
          break;
        case 'input':
          result += `- "${action.text}" と入力\n`;
          break;
        case 'wait':
          const seconds = action.milliseconds >= 1000
            ? `${action.milliseconds / 1000}秒`
            : `${action.milliseconds}ミリ秒`;
          result += `- ${seconds}待つ\n`;
          break;
        case 'closeBrowser':
          result += `- ブラウザを閉じる\n`;
          break;
      }
    }

    return result;
  }
}

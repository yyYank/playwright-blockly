import { Action, Workflow, ActionSchema } from './types';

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
    // パターン1: "URL" へアクセスする
    const navigatePattern = /"([^"]+)"\s*へアクセスする/;
    const navigateMatch = text.match(navigatePattern);
    if (navigateMatch) {
      try {
        return ActionSchema.parse({
          type: 'navigate',
          url: navigateMatch[1],
        });
      } catch {
        return null;
      }
    }

    // パターン2: id/class/css/xpath "selector" でクリック、またはテキストボックスをクリック
    const clickPattern = /(id|class|css|xpath)\s+"([^"]+)"\s*で(?:.*?クリック|.*?ボタンを押す|.*?選択)/;
    const clickMatch = text.match(clickPattern);
    if (clickMatch) {
      const selectorType = clickMatch[1] as 'id' | 'class' | 'css' | 'xpath';
      return ActionSchema.parse({
        type: 'click',
        selector: clickMatch[2],
        selectorType,
      });
    }

    // パターン3: "text" と入力する
    const inputPattern = /"([^"]+)"\s*と入力/;
    const inputMatch = text.match(inputPattern);
    if (inputMatch) {
      return ActionSchema.parse({
        type: 'input',
        text: inputMatch[1],
      });
    }

    // パターン4: N秒待つ、Nミリ秒待つ
    const waitPattern = /(\d+)\s*(秒|ミリ秒)\s*待つ/;
    const waitMatch = text.match(waitPattern);
    if (waitMatch) {
      const value = parseInt(waitMatch[1], 10);
      const milliseconds = waitMatch[2] === '秒' ? value * 1000 : value;
      return ActionSchema.parse({
        type: 'wait',
        milliseconds,
      });
    }

    // マッチしない場合はnullを返す
    console.warn(`Could not parse action: ${text}`);
    return null;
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
      }
    }

    return result;
  }
}

import { z } from 'zod';

/**
 * 補完候補の型定義
 */
export const CompletionItemSchema = z.object({
  /** 表示用のテンプレート文字列 */
  template: z.string(),
  /** アクションタイプ */
  actionType: z.enum(['navigate', 'click', 'input', 'wait', 'closeBrowser']),
  /** 説明文 */
  description: z.string().optional(),
});

export type CompletionItem = z.infer<typeof CompletionItemSchema>;

/**
 * 補完結果の型定義
 */
export const CompletionResultSchema = z.object({
  items: z.array(CompletionItemSchema),
  inputText: z.string(),
});

export type CompletionResult = z.infer<typeof CompletionResultSchema>;

/**
 * DSLコマンドのテンプレート一覧
 */
const DSL_TEMPLATES: CompletionItem[] = [
  {
    template: '""へアクセスする',
    actionType: 'navigate',
    description: '指定したURLにブラウザでアクセスする',
  },
  {
    template: 'id"search" でテキストボックスをクリック',
    actionType: 'click',
    description: '指定したセレクタの要素をクリックする',
  },
  {
    template: '""と入力',
    actionType: 'input',
    description: 'テキストを入力する',
  },
  {
    template: 'ミリ秒待つ',
    actionType: 'wait',
    description: '指定した時間待機する',
  },
  {
    template: 'ブラウザを閉じる',
    actionType: 'closeBrowser',
    description: 'ブラウザを終了する',
  },
];

/**
 * DSL補完を提供するクラス
 */
export class DSLCompletion {
  private templates: CompletionItem[];

  constructor(templates: CompletionItem[] = DSL_TEMPLATES) {
    this.templates = templates;
  }

  /**
   * 入力テキストに基づいて補完候補を取得する
   */
  getCompletions(inputText: string): CompletionResult {
    const normalizedInput = inputText.trim();
    const items = this.filterTemplates(normalizedInput);

    return CompletionResultSchema.parse({
      items,
      inputText: normalizedInput,
    });
  }

  /**
   * テンプレートをフィルタリングする
   */
  private filterTemplates(inputText: string): CompletionItem[] {
    if (inputText === '') {
      return [...this.templates];
    }

    return this.templates.filter(item =>
      item.template.includes(inputText)
    );
  }

  /**
   * 全てのテンプレートを取得する
   */
  getAllTemplates(): CompletionItem[] {
    return [...this.templates];
  }
}

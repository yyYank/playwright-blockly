import { describe, it, expect } from 'vitest';
import { DSLCompletion, CompletionItem } from './completion';

describe('DSLCompletion', () => {
  const completion = new DSLCompletion();

  describe('getCompletions', () => {
    it('未入力時はAction Schemaにある各コマンドが表示される', () => {
      const result = completion.getCompletions('');

      expect(result.items).toHaveLength(5);
      expect(result.inputText).toBe('');

      const templates = result.items.map(item => item.template);
      expect(templates).toContain('""へアクセスする');
      expect(templates).toContain('id"search" でテキストボックスをクリック');
      expect(templates).toContain('""と入力');
      expect(templates).toContain('ミリ秒待つ');
      expect(templates).toContain('ブラウザを閉じる');
    });

    it('「ブラウザ」と入力すると「ブラウザを閉じる」にインクリメンタルに絞り込まれる', () => {
      const result = completion.getCompletions('ブラウザ');

      expect(result.items).toHaveLength(1);
      expect(result.items[0].template).toBe('ブラウザを閉じる');
      expect(result.inputText).toBe('ブラウザ');
    });

    it('「閉じる」と入力しても「ブラウザを閉じる」に絞り込まれる', () => {
      const result = completion.getCompletions('閉じる');

      expect(result.items).toHaveLength(1);
      expect(result.items[0].template).toBe('ブラウザを閉じる');
    });

    it('「アクセス」と入力すると「""へアクセスする」に絞り込まれる', () => {
      const result = completion.getCompletions('アクセス');

      expect(result.items).toHaveLength(1);
      expect(result.items[0].template).toBe('""へアクセスする');
    });

    it('「入力」と入力すると「""と入力」に絞り込まれる', () => {
      const result = completion.getCompletions('入力');

      expect(result.items).toHaveLength(1);
      expect(result.items[0].template).toBe('""と入力');
    });

    it('「待つ」と入力すると「ミリ秒待つ」に絞り込まれる', () => {
      const result = completion.getCompletions('待つ');

      expect(result.items).toHaveLength(1);
      expect(result.items[0].template).toBe('ミリ秒待つ');
    });

    it('「クリック」と入力するとクリック関連のコマンドに絞り込まれる', () => {
      const result = completion.getCompletions('クリック');

      expect(result.items).toHaveLength(1);
      expect(result.items[0].template).toBe('id"search" でテキストボックスをクリック');
    });

    it('マッチしない文字列を入力すると空配列が返される', () => {
      const result = completion.getCompletions('存在しないコマンド');

      expect(result.items).toHaveLength(0);
    });

    it('空白を含む入力はトリムされる', () => {
      const result = completion.getCompletions('  ブラウザ  ');

      expect(result.items).toHaveLength(1);
      expect(result.items[0].template).toBe('ブラウザを閉じる');
      expect(result.inputText).toBe('ブラウザ');
    });

    it('部分一致で複数の候補が返される', () => {
      // 「"」は複数のテンプレートに含まれる
      const result = completion.getCompletions('"');

      expect(result.items.length).toBeGreaterThan(1);
    });
  });

  describe('getAllTemplates', () => {
    it('全てのテンプレートを取得できる', () => {
      const templates = completion.getAllTemplates();

      expect(templates).toHaveLength(5);
    });

    it('取得したテンプレートは元の配列に影響しない', () => {
      const templates = completion.getAllTemplates();
      templates.pop();

      const templatesAgain = completion.getAllTemplates();
      expect(templatesAgain).toHaveLength(5);
    });
  });

  describe('カスタムテンプレート', () => {
    it('カスタムテンプレートで初期化できる', () => {
      const customTemplates: CompletionItem[] = [
        {
          template: 'カスタムコマンド',
          actionType: 'navigate',
          description: 'カスタム説明',
        },
      ];

      const customCompletion = new DSLCompletion(customTemplates);
      const result = customCompletion.getCompletions('');

      expect(result.items).toHaveLength(1);
      expect(result.items[0].template).toBe('カスタムコマンド');
    });
  });

  describe('CompletionItem型', () => {
    it('各アイテムにactionTypeが含まれる', () => {
      const result = completion.getCompletions('');

      const actionTypes = result.items.map(item => item.actionType);
      expect(actionTypes).toContain('navigate');
      expect(actionTypes).toContain('click');
      expect(actionTypes).toContain('input');
      expect(actionTypes).toContain('wait');
      expect(actionTypes).toContain('closeBrowser');
    });

    it('各アイテムに説明文が含まれる', () => {
      const result = completion.getCompletions('');

      result.items.forEach(item => {
        expect(item.description).toBeDefined();
        expect(item.description?.length).toBeGreaterThan(0);
      });
    });
  });
});

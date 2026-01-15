import { describe, it, expect } from 'vitest';
import { DSLParser } from './dsl-parser';

describe('DSLParser', () => {
  const parser = new DSLParser();

  describe('parse', () => {
    it('空のDSLをパースするとデフォルトのワークフローを返す', () => {
      const result = parser.parse('');
      expect(result.name).toBe('Untitled Workflow');
      expect(result.actions).toHaveLength(0);
    });

    it('ワークフロー名をパースできる', () => {
      const dsl = '## My Workflow';
      const result = parser.parse(dsl);
      expect(result.name).toBe('My Workflow');
    });

    it('navigateアクションをパースできる', () => {
      const dsl = `## Test
- "https://example.com" へアクセスする`;
      const result = parser.parse(dsl);
      expect(result.actions).toHaveLength(1);
      expect(result.actions[0]).toEqual({
        type: 'navigate',
        url: 'https://example.com',
      });
    });

    it('clickアクションをパースできる（id）', () => {
      const dsl = `## Test
- id "submit-btn" でクリック`;
      const result = parser.parse(dsl);
      expect(result.actions).toHaveLength(1);
      expect(result.actions[0]).toEqual({
        type: 'click',
        selector: 'submit-btn',
        selectorType: 'id',
      });
    });

    it('clickアクションをパースできる（class）', () => {
      const dsl = `## Test
- class "btn-primary" でボタンを押す`;
      const result = parser.parse(dsl);
      expect(result.actions).toHaveLength(1);
      expect(result.actions[0]).toEqual({
        type: 'click',
        selector: 'btn-primary',
        selectorType: 'class',
      });
    });

    it('clickアクションをパースできる（css）', () => {
      const dsl = `## Test
- css ".menu > li" で選択`;
      const result = parser.parse(dsl);
      expect(result.actions).toHaveLength(1);
      expect(result.actions[0]).toEqual({
        type: 'click',
        selector: '.menu > li',
        selectorType: 'css',
      });
    });

    it('clickアクションをパースできる（xpath）', () => {
      const dsl = `## Test
- xpath "//button[@id='submit']" でクリック`;
      const result = parser.parse(dsl);
      expect(result.actions).toHaveLength(1);
      expect(result.actions[0]).toEqual({
        type: 'click',
        selector: "//button[@id='submit']",
        selectorType: 'xpath',
      });
    });

    it('inputアクションをパースできる', () => {
      const dsl = `## Test
- "hello world" と入力`;
      const result = parser.parse(dsl);
      expect(result.actions).toHaveLength(1);
      expect(result.actions[0]).toEqual({
        type: 'input',
        text: 'hello world',
      });
    });

    it('waitアクション（秒）をパースできる', () => {
      const dsl = `## Test
- 3秒待つ`;
      const result = parser.parse(dsl);
      expect(result.actions).toHaveLength(1);
      expect(result.actions[0]).toEqual({
        type: 'wait',
        milliseconds: 3000,
      });
    });

    it('waitアクション（ミリ秒）をパースできる', () => {
      const dsl = `## Test
- 500ミリ秒待つ`;
      const result = parser.parse(dsl);
      expect(result.actions).toHaveLength(1);
      expect(result.actions[0]).toEqual({
        type: 'wait',
        milliseconds: 500,
      });
    });

    it('closeBrowserアクションをパースできる', () => {
      const dsl = `## Test
- ブラウザを閉じる`;
      const result = parser.parse(dsl);
      expect(result.actions).toHaveLength(1);
      expect(result.actions[0]).toEqual({
        type: 'closeBrowser',
      });
    });

    it('ワークフローの最後にブラウザを閉じることができる', () => {
      const dsl = `## Browser Close Test
- "https://example.com" へアクセスする
- id "button" でクリック
- ブラウザを閉じる`;
      const result = parser.parse(dsl);
      expect(result.name).toBe('Browser Close Test');
      expect(result.actions).toHaveLength(3);
      expect(result.actions[0].type).toBe('navigate');
      expect(result.actions[1].type).toBe('click');
      expect(result.actions[2].type).toBe('closeBrowser');
    });

    it('複数のアクションをパースできる', () => {
      const dsl = `## Login Flow
- "https://example.com/login" へアクセスする
- id "username" でクリック
- "testuser" と入力
- id "password" でクリック
- "secret123" と入力
- 1秒待つ
- id "submit" でクリック`;
      const result = parser.parse(dsl);
      expect(result.name).toBe('Login Flow');
      expect(result.actions).toHaveLength(7);
      expect(result.actions[0].type).toBe('navigate');
      expect(result.actions[1].type).toBe('click');
      expect(result.actions[2].type).toBe('input');
      expect(result.actions[3].type).toBe('click');
      expect(result.actions[4].type).toBe('input');
      expect(result.actions[5].type).toBe('wait');
      expect(result.actions[6].type).toBe('click');
    });

    it('空行を無視する', () => {
      const dsl = `## Test

- "https://example.com" へアクセスする

- id "btn" でクリック

`;
      const result = parser.parse(dsl);
      expect(result.actions).toHaveLength(2);
    });

    it('無効なアクションは無視される', () => {
      const dsl = `## Test
- これは無効なアクションです
- "https://example.com" へアクセスする`;
      const result = parser.parse(dsl);
      expect(result.actions).toHaveLength(1);
      expect(result.actions[0].type).toBe('navigate');
    });

    it('無効なURLはnullを返す', () => {
      const dsl = `## Test
- "not-a-url" へアクセスする`;
      const result = parser.parse(dsl);
      expect(result.actions).toHaveLength(0);
    });
  });

  describe('serialize', () => {
    it('navigateアクションをシリアライズできる', () => {
      const workflow = {
        name: 'Test',
        actions: [{ type: 'navigate' as const, url: 'https://example.com' }],
      };
      const result = parser.serialize(workflow);
      expect(result).toContain('## Test');
      expect(result).toContain('"https://example.com" へアクセスする');
    });

    it('clickアクションをシリアライズできる', () => {
      const workflow = {
        name: 'Test',
        actions: [{ type: 'click' as const, selector: 'btn', selectorType: 'id' as const }],
      };
      const result = parser.serialize(workflow);
      expect(result).toContain('id "btn" でクリック');
    });

    it('inputアクションをシリアライズできる', () => {
      const workflow = {
        name: 'Test',
        actions: [{ type: 'input' as const, text: 'hello' }],
      };
      const result = parser.serialize(workflow);
      expect(result).toContain('"hello" と入力');
    });

    it('waitアクション（秒）をシリアライズできる', () => {
      const workflow = {
        name: 'Test',
        actions: [{ type: 'wait' as const, milliseconds: 2000 }],
      };
      const result = parser.serialize(workflow);
      expect(result).toContain('2秒待つ');
    });

    it('waitアクション（ミリ秒）をシリアライズできる', () => {
      const workflow = {
        name: 'Test',
        actions: [{ type: 'wait' as const, milliseconds: 500 }],
      };
      const result = parser.serialize(workflow);
      expect(result).toContain('500ミリ秒待つ');
    });

    it('closeBrowserアクションをシリアライズできる', () => {
      const workflow = {
        name: 'Test',
        actions: [{ type: 'closeBrowser' as const }],
      };
      const result = parser.serialize(workflow);
      expect(result).toContain('ブラウザを閉じる');
    });

    it('parse → serialize の往復変換が正しく動作する', () => {
      const originalDsl = `## Round Trip Test
- "https://example.com" へアクセスする
- id "username" でクリック
- "testuser" と入力
- 2秒待つ`;
      const parsed = parser.parse(originalDsl);
      const serialized = parser.serialize(parsed);
      const reparsed = parser.parse(serialized);

      expect(reparsed.name).toBe(parsed.name);
      expect(reparsed.actions).toEqual(parsed.actions);
    });
  });
});

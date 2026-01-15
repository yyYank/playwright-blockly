import { chromium, Browser, Page } from 'playwright';
import { Action, Workflow, ExecutionResult } from '../common/types';

/**
 * Playwrightを使用してワークフローを実行するエンジン
 */
export class PlaywrightExecutor {
  private browser: Browser | null = null;
  private page: Page | null = null;

  /**
   * ブラウザを起動する
   */
  async initialize(): Promise<void> {
    // Check if browser is still connected, reset if not
    if (this.browser && !this.browser.isConnected()) {
      this.browser = null;
      this.page = null;
    }

    if (!this.browser) {
      this.browser = await chromium.launch({ headless: false, channel: 'chrome' });
      const context = await this.browser.newContext();
      this.page = await context.newPage();
    }
  }

  /**
   * ブラウザを終了する
   */
  async close(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
      this.page = null;
    }
  }

  /**
   * ワークフロー全体を実行する
   */
  async executeWorkflow(workflow: Workflow): Promise<ExecutionResult> {
    // Always create a fresh browser for each workflow
    try {
      await this.close(); // Close any existing browser first
    } catch {
      // Ignore close errors
    }

    try {
      this.browser = await chromium.launch({ headless: false, channel: 'chrome' });
      const context = await this.browser.newContext();
      this.page = await context.newPage();

      console.log(`Executing workflow: ${workflow.name}`);
      console.log(`Total actions: ${workflow.actions.length}`);

      for (let i = 0; i < workflow.actions.length; i++) {
        const action = workflow.actions[i];
        console.log(`Executing action ${i + 1}/${workflow.actions.length}:`, action);
        await this.executeAction(action);
      }

      return {
        success: true,
        message: `ワークフロー "${workflow.name}" を正常に実行しました`,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error('Workflow execution failed:', error);
      return {
        success: false,
        message: 'ワークフローの実行に失敗しました',
        error: errorMessage,
      };
    } finally {
      // Reset state
      this.browser = null;
      this.page = null;
    }
  }

  /**
   * 個別のアクションを実行する
   */
  private async executeAction(action: Action): Promise<void> {
    if (!this.page) {
      throw new Error('Page is not initialized');
    }

    switch (action.type) {
      case 'navigate':
        await this.page.goto(action.url);
        break;

      case 'click':
        const clickSelector = this.buildSelector(action.selector, action.selectorType);
        await this.page.click(clickSelector);
        break;

      case 'input':
        // 現在フォーカスされている要素に入力
        await this.page.keyboard.type(action.text);
        break;

      case 'wait':
        await this.page.waitForTimeout(action.milliseconds);
        break;

      case 'closeBrowser':
        await this.close();
        break;

      default:
        throw new Error(`Unknown action type: ${(action as any).type}`);
    }
  }

  /**
   * セレクタータイプに応じたセレクタ文字列を構築する
   */
  private buildSelector(selector: string, selectorType: 'id' | 'class' | 'css' | 'xpath'): string {
    switch (selectorType) {
      case 'id':
        return `#${selector}`;
      case 'class':
        return `.${selector}`;
      case 'css':
        return selector;
      case 'xpath':
        return `xpath=${selector}`;
      default:
        return selector;
    }
  }

  /**
   * 現在のページのスクリーンショットを取得する
   */
  async takeScreenshot(): Promise<Buffer | null> {
    if (!this.page) {
      return null;
    }
    return await this.page.screenshot();
  }
}

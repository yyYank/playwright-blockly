import { z } from 'zod';

/**
 * DSL操作の基本型定義
 */
export const ActionSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('navigate'),
    url: z.string().url(),
  }),
  z.object({
    type: z.literal('click'),
    selector: z.string(),
    selectorType: z.enum(['id', 'class', 'css', 'xpath']),
  }),
  z.object({
    type: z.literal('input'),
    text: z.string(),
  }),
  z.object({
    type: z.literal('wait'),
    milliseconds: z.number().positive(),
  }),
  z.object({
    type: z.literal('closeBrowser'),
  }),
]);

export type Action = z.infer<typeof ActionSchema>;

/**
 * ワークフローの定義
 */
export const WorkflowSchema = z.object({
  name: z.string(),
  actions: z.array(ActionSchema),
});

export type Workflow = z.infer<typeof WorkflowSchema>;

/**
 * 実行結果
 */
export interface ExecutionResult {
  success: boolean;
  message: string;
  error?: string;
}

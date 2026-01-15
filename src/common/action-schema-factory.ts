import { Action, ActionSchema } from './types';

export type SelectorType = 'id' | 'class' | 'css' | 'xpath';

export function createNavigateAction(url: string): Action | null {
  try {
    return ActionSchema.parse({
      type: 'navigate',
      url,
    });
  } catch {
    return null;
  }
}

export function createClickAction(
  selector: string,
  selectorType: SelectorType
): Action {
  return ActionSchema.parse({
    type: 'click',
    selector,
    selectorType,
  });
}

export function createInputAction(text: string): Action {
  return ActionSchema.parse({
    type: 'input',
    text,
  });
}

export function createWaitAction(milliseconds: number): Action {
  return ActionSchema.parse({
    type: 'wait',
    milliseconds,
  });
}

export function createCloseBrowserAction(): Action {
  return ActionSchema.parse({
    type: 'closeBrowser',
  });
}

import type { Decision, Message, Model } from './types.ts';

/**
 * Model „de test”: răspunde cu decizii scrise dinainte. Fără rețea, fără costuri, mereu la fel.
 * Un pas poate fi o funcție care vede mesajele de până acum (de exemplu, ce a întors ultima unealtă).
 */
export class ScriptedModel implements Model {
  private steps: Array<Decision | ((messages: Message[]) => Decision)>;
  calls = 0;
  constructor(steps: Array<Decision | ((messages: Message[]) => Decision)>) {
    this.steps = steps;
  }
  async next({ messages }: { messages: Message[] }): Promise<Decision> {
    const step = this.steps.at(this.calls++) ?? { type: 'final', text: '(scenariul s-a terminat)' };
    return typeof step === 'function' ? step(messages) : step;
  }
}

import type { Decision, Message, Model, ToolSpec } from './types.ts';

/**
 * Model local prin Ollama (https://ollama.com): rulează pe calculatorul tău, gratuit.
 * Instalare: `ollama pull qwen2.5:7b` (sau alt model cu suport pentru tools), apoi `ollama serve`.
 */
export class OllamaModel implements Model {
  private model: string;
  private host: string;
  constructor(model = process.env.OLLAMA_MODEL ?? 'qwen2.5:7b', host = process.env.OLLAMA_HOST ?? 'http://127.0.0.1:11434') {
    this.model = model;
    this.host = host;
  }

  async next({ system, messages, tools }: { system: string; messages: Message[]; tools: ToolSpec[] }): Promise<Decision> {
    const res = await fetch(`${this.host}/api/chat`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        model: this.model,
        stream: false,
        options: { temperature: 0 },
        messages: [{ role: 'system', content: system }, ...messages.map(toOllama)],
        tools: tools.map(t => ({ type: 'function', function: { name: t.name, description: t.description, parameters: t.inputSchema } })),
      }),
    }).catch(() => {
      throw new Error(`Nu găsesc Ollama la ${this.host}. Pornește-l cu „ollama serve” și descarcă un model: „ollama pull ${this.model}”.`);
    });
    if (!res.ok) throw new Error(`Ollama a răspuns ${res.status}: ${await res.text()}`);
    const data = (await res.json()) as { message: { content?: string; tool_calls?: Array<{ function: { name: string; arguments: Record<string, unknown> | string } }> } };
    const call = data.message.tool_calls?.[0];
    if (call) {
      const args = typeof call.function.arguments === 'string' ? JSON.parse(call.function.arguments) : call.function.arguments;
      return { type: 'tool', name: call.function.name, args, thought: data.message.content || undefined };
    }
    return { type: 'final', text: data.message.content ?? '' };
  }
}

function toOllama(m: Message) {
  if (m.role === 'tool') return { role: 'tool', content: m.content, tool_name: m.name };
  if (m.role === 'assistant' && m.toolCall)
    return { role: 'assistant', content: m.content, tool_calls: [{ function: { name: m.toolCall.name, arguments: m.toolCall.args } }] };
  return { role: m.role, content: m.content };
}

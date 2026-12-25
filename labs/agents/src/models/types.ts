import type { JsonSchema } from '../tools.ts';

export type Message =
  | { role: 'user'; content: string }
  | { role: 'assistant'; content: string; toolCall?: { id: string; name: string; args: Record<string, unknown> } }
  | { role: 'tool'; toolCallId: string; name: string; content: string };

export type ToolSpec = { name: string; description: string; inputSchema: JsonSchema };

/** Ce poate răspunde modelul la fiecare pas: cere o unealtă sau dă răspunsul final. */
export type Decision =
  | { type: 'tool'; name: string; args: Record<string, unknown>; thought?: string }
  | { type: 'final'; text: string };

export interface Model {
  next(input: { system: string; messages: Message[]; tools: ToolSpec[] }): Promise<Decision>;
}

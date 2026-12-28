// Bucla unui agent, scrisă de la zero. Asta face, în fond, orice framework de agenți:
//   1. trimite modelului scopul, istoricul și lista de unelte
//   2. modelul cere o unealtă SAU dă răspunsul final
//   3. agentul rulează unealta (cu aprobare, dacă e nevoie) și pune rezultatul în istoric
//   4. repetă până la răspuns final sau până la limita de pași
import type { Message, Model } from './models/types.ts';
import type { Tool } from './tools.ts';

export type TraceEvent =
  | { step: number; kind: 'tool_call'; name: string; args: Record<string, unknown>; thought?: string }
  | { step: number; kind: 'tool_result'; name: string; ok: boolean; result: unknown }
  | { step: number; kind: 'approval'; name: string; approved: boolean }
  | { step: number; kind: 'final'; text: string };

export type AgentResult = {
  answer: string;
  stopReason: 'final' | 'max_steps' | 'repeated_call';
  steps: number;
  trace: TraceEvent[];
  messages: Message[];
};

export type AgentOptions = {
  model: Model;
  tools: Tool[];
  goal: string;
  system?: string;
  maxSteps?: number;
  /** Întreabă un om înainte de o unealtă cu needsApproval. Fără funcție = refuz (implicit sigur). */
  approve?: (call: { name: string; args: Record<string, unknown> }) => Promise<boolean> | boolean;
  onEvent?: (e: TraceEvent) => void;
};

export const DEFAULT_SYSTEM = [
  'Ești asistentul portofoliului lui Laura Andreea.',
  'Folosește uneltele ca să afli fapte; nu inventa proiecte, numere sau linkuri.',
  'Dacă o unealtă întoarce o eroare, citește-o și încearcă altfel.',
  'Răspunde scurt, în română, și pune linkul proiectelor pe care le menționezi.',
].join(' ');

const MAX_RESULT_CHARS = 4_000; // ce întoarce o unealtă intră în context: îl tăiem ca să nu umple fereastra

export async function runAgent(opts: AgentOptions): Promise<AgentResult> {
  const { model, tools, goal, maxSteps = 6, approve, onEvent } = opts;
  const system = opts.system ?? DEFAULT_SYSTEM;
  const messages: Message[] = [{ role: 'user', content: goal }];
  const trace: TraceEvent[] = [];
  const emit = (e: TraceEvent) => { trace.push(e); onEvent?.(e); };
  const specs = tools.map(({ name, description, inputSchema }) => ({ name, description, inputSchema }));
  const seen = new Map<string, number>();

  for (let step = 1; step <= maxSteps; step++) {
    const decision = await model.next({ system, messages, tools: specs });

    if (decision.type === 'final') {
      emit({ step, kind: 'final', text: decision.text });
      messages.push({ role: 'assistant', content: decision.text });
      return { answer: decision.text, stopReason: 'final', steps: step, trace, messages };
    }

    const { name, args, thought } = decision;
    const id = `call_${step}`;
    emit({ step, kind: 'tool_call', name, args, thought });
    messages.push({ role: 'assistant', content: thought ?? '', toolCall: { id, name, args } });

    // aceeași unealtă cu aceleași argumente de 3 ori = agentul s-a blocat într-o buclă
    const key = `${name}:${JSON.stringify(args)}`;
    seen.set(key, (seen.get(key) ?? 0) + 1);
    if ((seen.get(key) ?? 0) >= 3) {
      return { answer: 'M-am oprit: repetam aceeași acțiune fără progres.', stopReason: 'repeated_call', steps: step, trace, messages };
    }

    const result = await callTool(tools, name, args, approve, step, emit);
    const content = JSON.stringify(result).slice(0, MAX_RESULT_CHARS);
    messages.push({ role: 'tool', toolCallId: id, name, content });
  }

  return { answer: `M-am oprit după ${maxSteps} pași fără un răspuns final.`, stopReason: 'max_steps', steps: maxSteps, trace, messages };
}

async function callTool(
  tools: Tool[],
  name: string,
  args: Record<string, unknown>,
  approve: AgentOptions['approve'],
  step: number,
  emit: (e: TraceEvent) => void,
): Promise<unknown> {
  const tool = tools.find(t => t.name === name);
  if (!tool) {
    // eroarea se întoarce modelului ca observație: așa se poate corecta singur
    const result = { error: `Unealta „${name}” nu există. Unelte disponibile: ${tools.map(t => t.name).join(', ')}.` };
    emit({ step, kind: 'tool_result', name, ok: false, result });
    return result;
  }
  const missing = (tool.inputSchema.required ?? []).filter(k => args[k] === undefined || args[k] === '');
  if (missing.length) {
    const result = { error: `Lipsesc argumentele: ${missing.join(', ')}.` };
    emit({ step, kind: 'tool_result', name, ok: false, result });
    return result;
  }
  if (tool.needsApproval) {
    const approved = approve ? await approve({ name, args }) : false;
    emit({ step, kind: 'approval', name, approved });
    if (!approved) {
      const result = { error: 'Omul a refuzat această acțiune. Nu o repeta; spune ce ai fi făcut.' };
      emit({ step, kind: 'tool_result', name, ok: false, result });
      return result;
    }
  }
  try {
    const result = await tool.run(args);
    emit({ step, kind: 'tool_result', name, ok: true, result });
    return result;
  } catch (err) {
    const result = { error: `Unealta a eșuat: ${(err as Error).message}` };
    emit({ step, kind: 'tool_result', name, ok: false, result });
    return result;
  }
}

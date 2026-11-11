import { z } from 'zod';

const nonNegativeInt = z.number().int().nonnegative();
const totalsSchema = z.object({
  uncachedInputTokens: nonNegativeInt,
  outputTokens: nonNegativeInt,
  cacheReadTokens: nonNegativeInt,
  cacheWriteTokens: nonNegativeInt,
  reasoningTokens: nonNegativeInt,
}).strict();
const requestSchema = totalsSchema.extend({
  seq: nonNegativeInt,
  turn: nonNegativeInt,
  step: nonNegativeInt,
  kind: z.enum(['message', 'attempt']),
}).strict();
const stateSchema = z.object({
  totals: totalsSchema,
  requestCount: nonNegativeInt,
  requests: z.array(requestSchema),
  last: z.object({
    turn: nonNegativeInt,
    step: nonNegativeInt,
    seq: nonNegativeInt,
  }).strict().nullable(),
}).strict();
const viewSchema = z.object({
  totals: totalsSchema,
  requestCount: nonNegativeInt,
  requests: z.array(requestSchema),
}).strict();

const zeroTotals = () => ({
  uncachedInputTokens: 0,
  outputTokens: 0,
  cacheReadTokens: 0,
  cacheWriteTokens: 0,
  reasoningTokens: 0,
});

function usageOf(event) {
  if (event.type === 'assistant/message' && event.data.usage !== undefined) {
    return event.data.usage;
  }
  if (event.type !== 'assistant/message' && event.type !== 'assistant/attempt') return undefined;
  const stream = event.data.stream;
  if (!Array.isArray(stream)) return undefined;
  for (let index = stream.length - 1; index >= 0; index -= 1) {
    if (stream[index]?.type === 'usage') return stream[index].usage;
  }
  return undefined;
}

function requestFrom(event, usage) {
  return {
    seq: event.seq,
    turn: event.data.turn,
    step: event.data.step,
    kind: event.type === 'assistant/message' ? 'message' : 'attempt',
    uncachedInputTokens: usage.inputTokens ?? 0,
    outputTokens: usage.outputTokens ?? 0,
    cacheReadTokens: usage.cacheReadTokens ?? 0,
    cacheWriteTokens: usage.cacheWriteTokens ?? 0,
    reasoningTokens: usage.reasoningTokens ?? 0,
  };
}

const metricKeys = [
  'uncachedInputTokens',
  'outputTokens',
  'cacheReadTokens',
  'cacheWriteTokens',
  'reasoningTokens',
];

function sameUsage(left, right) {
  return left !== undefined && metricKeys.every((key) => left[key] === right[key]);
}

function addReplacing(totals, previous, next) {
  const result = {};
  for (const key of metricKeys) {
    result[key] = totals[key] - (previous?.[key] ?? 0) + next[key];
  }
  return result;
}

/** Host projection: durable request-level cache usage, reconstructed from the session log. */
export const inject = ['sessionProjections'];

export function apply(ctx) {
  ctx.effect(() => ctx.sessionProjections.register({
    key: 'cacheMonitor',
    stateVersion: 1,
    stateSchema,
    init: () => ({ totals: zeroTotals(), requestCount: 0, requests: [], last: null }),
    apply(state, event) {
      if (event.type === 'llm/retry-started') {
        return state.last?.turn === event.data.turn && state.last.step === event.data.step
          ? { ...state, last: null }
          : state;
      }
      const usage = usageOf(event);
      if (usage === undefined) return state;
      const next = requestFrom(event, usage);
      const previous = state.last?.turn === next.turn && state.last.step === next.step
        ? state.requests.find((request) => request.seq === state.last.seq)
        : undefined;
      if (sameUsage(previous, next)) return state;
      return {
        totals: addReplacing(state.totals, previous, next),
        requestCount: state.requestCount + (previous ? 0 : 1),
        requests: state.requests
          .filter((request) => request.seq !== previous?.seq)
          .concat(next)
          .slice(-500),
        last: { turn: next.turn, step: next.step, seq: next.seq },
      };
    },
    wire: {
      viewSchema,
      view: (state) => ({ totals: state.totals, requestCount: state.requestCount, requests: state.requests }),
    },
  }), 'cache-monitor: projection');
}

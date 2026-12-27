import { describe, expect, it } from 'vitest';

import { OpenAICompatibleClient, type AiTransport } from '../src/api/aiClient';
import {
  buildReasoningFields,
  MAX_OUTPUT_TOKENS,
  planTokenBudget,
  REASONING_TOKEN_RESERVE,
  resolveReasoningEffort,
  resolveReasoningProfile,
  type ReasoningProfile,
} from '../src/core/reasoning';
import type { UserConfig } from '../src/types/models';

function successAnswer(content: string, finishReason = 'stop'): { status: number; text: string } {
  return {
    status: 200,
    text: JSON.stringify({
      choices: [{ finish_reason: finishReason, message: { content } }],
    }),
  };
}

function makeTransport(
  handler: (body: Record<string, unknown>, index: number) => { status: number; text: string },
): { transport: AiTransport; calls: Array<Parameters<AiTransport>[0]>; bodies: Array<Record<string, unknown>> } {
  const calls: Array<Parameters<AiTransport>[0]> = [];
  const bodies: Array<Record<string, unknown>> = [];
  const transport: AiTransport = async (request) => {
    calls.push(request);
    const body = JSON.parse(request.body) as Record<string, unknown>;
    bodies.push(body);
    return handler(body, calls.length - 1);
  };
  return { transport, calls, bodies };
}

function config(overrides: Partial<UserConfig>): Partial<UserConfig> {
  return {
    api_key: 'k',
    temperature: 0.3,
    reasoning_effort: 'high',
    max_tokens: 4096,
    ...overrides,
  };
}

describe('resolveReasoningProfile', () => {
  it('recognizes DeepSeek official and relay dialects', () => {
    expect(resolveReasoningProfile('https://api.deepseek.com/v1', 'deepseek-v4-pro')).toMatchObject({
      supported: true,
      dialect: 'deepseek',
      efforts: ['low', 'high', 'max'],
      combinedBudget: true,
      preferMaxCompletionTokens: false,
    });
    expect(resolveReasoningProfile('https://api.deepseek.com', 'deepseek-flash')).toMatchObject({
      supported: true,
      dialect: 'deepseek',
    });
    expect(resolveReasoningProfile('https://openrouter.ai/api/v1', 'deepseek/deepseek-v4-pro')).toMatchObject({
      supported: true,
      dialect: 'openrouter',
      efforts: ['low', 'medium', 'high'],
    });
    expect(resolveReasoningProfile('https://relay.example/v1', 'deepseek-v4-pro')).toMatchObject({
      supported: true,
      dialect: 'deepseek',
    });
  });

  it('recognizes OpenAI, o-series and gpt-oss models', () => {
    expect(resolveReasoningProfile('https://api.openai.com/v1', 'gpt-5.2')).toMatchObject({
      supported: true,
      dialect: 'openai',
      efforts: ['low', 'medium', 'high', 'xhigh'],
      combinedBudget: true,
      preferMaxCompletionTokens: true,
    });
    expect(resolveReasoningProfile('https://api.openai.com/v1', 'gpt-5.1')).toMatchObject({
      supported: true,
      efforts: ['low', 'medium', 'high'],
    });
    expect(resolveReasoningProfile('https://api.openai.com/v1', 'gpt-5')).toMatchObject({
      supported: true,
      efforts: ['minimal', 'low', 'medium', 'high'],
    });
    expect(resolveReasoningProfile('https://api.openai.com/v1', 'o3-mini')).toMatchObject({
      supported: true,
      dialect: 'openai',
    });
    expect(resolveReasoningProfile('https://api.openai.com/v1', 'gpt-oss-120b')).toMatchObject({
      supported: true,
    });
    expect(resolveReasoningProfile('https://api.openai.com/v1', 'gpt-5-chat-latest').supported).toBe(false);
    expect(resolveReasoningProfile('https://api.openai.com/v1', 'o1-mini').supported).toBe(false);
    expect(resolveReasoningProfile('https://api.openai.com/v1', 'gpt-4o').supported).toBe(false);
    expect(resolveReasoningProfile('https://openrouter.ai/api/v1', 'openai/gpt-5.2')).toMatchObject({
      supported: true,
      dialect: 'openrouter',
      efforts: ['low', 'medium', 'high'],
      combinedBudget: true,
    });
  });

  it('maps hybrid thinking models by host and budget semantics', () => {
    expect(
      resolveReasoningProfile('https://dashscope.aliyuncs.com/compatible-mode/v1', 'qwen4-max'),
    ).toMatchObject({
      supported: true,
      dialect: 'dashscope',
      efforts: ['low', 'medium', 'high', 'xhigh'],
      combinedBudget: true,
    });
    expect(
      resolveReasoningProfile('https://dashscope.aliyuncs.com/compatible-mode/v1', 'qwen3.8-max'),
    ).toMatchObject({
      supported: true,
      dialect: 'dashscope',
      combinedBudget: false,
    });
    expect(
      resolveReasoningProfile('https://dashscope.aliyuncs.com/compatible-mode/v1', 'deepseek-v3.2'),
    ).toMatchObject({
      supported: true,
      dialect: 'dashscope',
      combinedBudget: false,
    });
    expect(
      resolveReasoningProfile(
        'https://dashscope.aliyuncs.com/compatible-mode/v1',
        'deepseek-v4.1-flash',
      ),
    ).toMatchObject({
      supported: true,
      dialect: 'dashscope-effort',
      efforts: ['low', 'high', 'max'],
      combinedBudget: true,
      preferMaxCompletionTokens: false,
    });
    expect(
      resolveReasoningProfile('https://api.siliconflow.cn/v1', 'deepseek-ai/DeepSeek-V3.2'),
    ).toMatchObject({
      supported: true,
      dialect: 'siliconflow',
      combinedBudget: false,
    });
    expect(resolveReasoningProfile('https://relay.example/v1', 'glm-4.6')).toMatchObject({
      supported: true,
      dialect: 'hybrid',
      combinedBudget: true,
    });
    expect(resolveReasoningProfile('https://relay.example/v1', 'kimi-k2.6')).toMatchObject({
      supported: true,
      dialect: 'hybrid',
    });
    expect(resolveReasoningProfile('https://dashscope.aliyuncs.com/compatible-mode/v1', 'qwen3-max')).toMatchObject({
      supported: true,
      dialect: 'dashscope',
      combinedBudget: false,
    });
  });

  it('does not send thinking parameters for unknown or non-thinking models', () => {
    for (const model of ['', 'm', 'deepseek-reasoner', 'deepseek-r1', 'kimi-k3', 'qwq-32b', 'claude-sonnet-4', 'qwen-plus']) {
      expect(resolveReasoningProfile('https://relay.example/v1', model).supported).toBe(false);
    }
    expect(resolveReasoningProfile('https://api.test/v1', 'm').dialect).toBe('none');
  });
});

describe('resolveReasoningEffort', () => {
  const qwen3: ReasoningProfile = resolveReasoningProfile(
    'https://dashscope.aliyuncs.com/compatible-mode/v1',
    'qwen3.8-max',
  );
  const deepseek: ReasoningProfile = resolveReasoningProfile(
    'https://api.deepseek.com/v1',
    'deepseek-v4-pro',
  );

  it('falls back to the profile default for unsupported values', () => {
    expect(resolveReasoningEffort(deepseek, 'max')).toBe('max');
    expect(resolveReasoningEffort(deepseek, 'minimal')).toBe('high');
    expect(resolveReasoningEffort(deepseek, 'xhigh')).toBe('high');
    expect(resolveReasoningEffort(qwen3, 'xhigh')).toBe('xhigh');
    expect(resolveReasoningEffort(qwen3, 'bogus')).toBe('high');
    expect(resolveReasoningEffort(resolveReasoningProfile('', 'm'), 'high')).toBeNull();
  });
});

describe('planTokenBudget & buildReasoningFields', () => {
  it('leaves non-thinking models at the plain answer budget', () => {
    const none = resolveReasoningProfile('https://api.test/v1', 'm');
    expect(planTokenBudget(4096, none, 'high')).toEqual({
      answerTokens: 32768,
      reasoningTokens: 0,
      totalTokens: 32768,
      reasoningEnabled: false,
      effort: null,
    });
    expect(buildReasoningFields(none, 'high', 32768)).toEqual({});
  });

  it('adds the effort reserve for combined-budget providers', () => {
    const deepseek = resolveReasoningProfile('https://api.deepseek.com/v1', 'deepseek-v4-pro');
    expect(planTokenBudget(4096, deepseek, 'low')).toMatchObject({
      answerTokens: 32768,
      reasoningTokens: REASONING_TOKEN_RESERVE.low,
      totalTokens: 32768 + REASONING_TOKEN_RESERVE.low,
      reasoningEnabled: true,
      effort: 'low',
    });
    expect(planTokenBudget(4096, deepseek, 'max')).toMatchObject({
      reasoningTokens: 98304,
      totalTokens: MAX_OUTPUT_TOKENS,
    });
  });

  it('keeps thinking budget separate when the provider does', () => {
    const qwen = resolveReasoningProfile(
      'https://dashscope.aliyuncs.com/compatible-mode/v1',
      'qwen3.8-max',
    );
    expect(planTokenBudget(4096, qwen, 'medium')).toMatchObject({
      answerTokens: 32768,
      reasoningTokens: 16384,
      totalTokens: 32768,
      reasoningEnabled: true,
      effort: 'medium',
    });
  });

  it('serializes each provider dialect correctly', () => {
    const deepseek = resolveReasoningProfile('https://api.deepseek.com/v1', 'deepseek-v4-pro');
    expect(buildReasoningFields(deepseek, 'high', 32768)).toEqual({
      thinking: { type: 'enabled' },
      reasoning_effort: 'high',
    });

    const openai = resolveReasoningProfile('https://api.openai.com/v1', 'gpt-5.2');
    expect(buildReasoningFields(openai, 'xhigh', 65536)).toEqual({ reasoning_effort: 'xhigh' });

    const openrouter = resolveReasoningProfile('https://openrouter.ai/api/v1', 'openai/gpt-5.2');
    expect(buildReasoningFields(openrouter, 'medium', 16384)).toEqual({
      reasoning: { effort: 'medium' },
    });

    const qwen = resolveReasoningProfile(
      'https://dashscope.aliyuncs.com/compatible-mode/v1',
      'qwen3.8-max',
    );
    expect(buildReasoningFields(qwen, 'medium', 16384)).toEqual({
      enable_thinking: true,
      thinking_budget: 16384,
    });

    const dashscopeDeepseek = resolveReasoningProfile(
      'https://dashscope.aliyuncs.com/compatible-mode/v1',
      'deepseek-v4.1-flash',
    );
    expect(buildReasoningFields(dashscopeDeepseek, 'max', 98304)).toEqual({
      enable_thinking: true,
      reasoning_effort: 'max',
    });
  });
});

describe('OpenAICompatibleClient · reasoning', () => {
  it('sends DeepSeek thinking fields with the combined budget', async () => {
    const { transport, bodies } = makeTransport(() => successAnswer('A'));
    const client = new OpenAICompatibleClient({
      config: config({
        base_url: 'https://api.deepseek.com/v1',
        model: 'deepseek-v4-pro',
        reasoning_effort: 'max',
      }),
      transport,
    });
    await expect(client.ask('Pick one')).resolves.toBe('A');
    expect(bodies[0]).toMatchObject({
      model: 'deepseek-v4-pro',
      max_tokens: MAX_OUTPUT_TOKENS,
      thinking: { type: 'enabled' },
      reasoning_effort: 'max',
    });
    expect(bodies[0].max_completion_tokens).toBeUndefined();
    expect(bodies[0].reasoning).toBeUndefined();
    expect(bodies[0].enable_thinking).toBeUndefined();
  });

  it('uses max_completion_tokens + reasoning_effort for OpenAI official models', async () => {
    const { transport, bodies } = makeTransport(() => successAnswer('B'));
    const client = new OpenAICompatibleClient({
      config: config({
        base_url: 'https://api.openai.com/v1',
        model: 'gpt-5.2',
        reasoning_effort: 'xhigh',
      }),
      transport,
    });
    await expect(client.ask('q')).resolves.toBe('B');
    expect(bodies[0].max_completion_tokens).toBe(32768 + 65536);
    expect(bodies[0].max_tokens).toBeUndefined();
    expect(bodies[0].reasoning_effort).toBe('xhigh');
    expect(bodies[0].temperature).toBeUndefined();
    expect(bodies[0].thinking).toBeUndefined();
  });

  it('uses enable_thinking + thinking_budget only for DashScope / SiliconFlow thinking models', async () => {
    const dash = makeTransport(() => successAnswer('C'));
    const qwen = new OpenAICompatibleClient({
      config: config({
        base_url: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
        model: 'qwen3.8-max',
        reasoning_effort: 'medium',
      }),
      transport: dash.transport,
    });
    await expect(qwen.ask('q')).resolves.toBe('C');
    expect(dash.bodies[0]).toMatchObject({
      max_tokens: 32768,
      enable_thinking: true,
      thinking_budget: 16384,
    });
    expect(dash.bodies[0].reasoning_effort).toBeUndefined();
    expect(dash.bodies[0].max_completion_tokens).toBeUndefined();

    const sf = makeTransport(() => successAnswer('D'));
    const deepseek = new OpenAICompatibleClient({
      config: config({
        base_url: 'https://api.siliconflow.cn/v1',
        model: 'deepseek-ai/DeepSeek-V3.2',
        reasoning_effort: 'low',
      }),
      transport: sf.transport,
    });
    await expect(deepseek.ask('q')).resolves.toBe('D');
    expect(sf.bodies[0]).toMatchObject({
      max_tokens: 32768,
      enable_thinking: true,
      thinking_budget: 4096,
    });
  });

  it('uses reasoning_effort for DeepSeek V4.1 Flash on DashScope (thinking_budget is ignored there)', async () => {
    const { transport, bodies } = makeTransport(() => successAnswer('A'));
    const client = new OpenAICompatibleClient({
      config: config({
        base_url: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
        model: 'deepseek-v4.1-flash',
        reasoning_effort: 'low',
      }),
      transport,
    });
    await expect(client.ask('q')).resolves.toBe('A');
    expect(bodies[0]).toMatchObject({
      model: 'deepseek-v4.1-flash',
      max_tokens: 32768 + 4096,
      enable_thinking: true,
      reasoning_effort: 'low',
    });
    expect(bodies[0].thinking_budget).toBeUndefined();
    expect(bodies[0].max_completion_tokens).toBeUndefined();
    expect(bodies[0].thinking).toBeUndefined();
  });

  it('uses the unified reasoning object on OpenRouter', async () => {
    const { transport, bodies } = makeTransport(() => successAnswer('E'));
    const client = new OpenAICompatibleClient({
      config: config({
        base_url: 'https://openrouter.ai/api/v1',
        model: 'openai/gpt-5.2',
        reasoning_effort: 'xhigh',
      }),
      transport,
    });
    await expect(client.ask('q')).resolves.toBe('E');
    // OpenRouter 统一档位只有 low/medium/high，xhigh 回落 high
    expect(bodies[0]).toMatchObject({
      max_tokens: 32768 + 32768,
      reasoning: { effort: 'high' },
    });
    expect(bodies[0].reasoning_effort).toBeUndefined();
    expect(bodies[0].thinking).toBeUndefined();
  });

  it('sends no thinking parameters for unknown models', async () => {
    const { transport, bodies } = makeTransport(() => successAnswer('F'));
    const client = new OpenAICompatibleClient({
      config: config({ base_url: 'https://api.test/v1', model: 'm' }),
      transport,
    });
    await expect(client.ask('q')).resolves.toBe('F');
    expect(bodies[0].max_tokens).toBe(32768);
    expect(bodies[0].temperature).toBe(0.3);
    expect(bodies[0].thinking).toBeUndefined();
    expect(bodies[0].reasoning_effort).toBeUndefined();
    expect(bodies[0].reasoning).toBeUndefined();
    expect(bodies[0].enable_thinking).toBeUndefined();
    expect(bodies[0].thinking_budget).toBeUndefined();
  });

  it('drops reasoning parameters and retries as non-thinking when the endpoint rejects them', async () => {
    const { transport, bodies, calls } = makeTransport((_body, index) =>
      index === 0
        ? { status: 400, text: '{"error":{"message":"reasoning_effort is not supported for this model"}}' }
        : successAnswer('G'),
    );
    const client = new OpenAICompatibleClient({
      config: config({
        base_url: 'https://api.deepseek.com/v1',
        model: 'deepseek-v4-pro',
        reasoning_effort: 'high',
      }),
      transport,
    });
    await expect(client.ask('q')).resolves.toBe('G');
    expect(calls).toHaveLength(2);
    expect(bodies[0]).toMatchObject({
      max_tokens: 65536,
      thinking: { type: 'enabled' },
      reasoning_effort: 'high',
    });
    expect(bodies[1].max_tokens).toBe(32768);
    expect(bodies[1].thinking).toBeUndefined();
    expect(bodies[1].reasoning_effort).toBeUndefined();
  });

  it('doubles the combined budget toward the 131072 ceiling when thinking exhausts the answer', async () => {
    const { transport, bodies } = makeTransport((_body, index) =>
      index === 0 ? successAnswer('', 'length') : successAnswer('H'),
    );
    const client = new OpenAICompatibleClient({
      config: config({
        base_url: 'https://api.deepseek.com/v1',
        model: 'deepseek-v4-pro',
        reasoning_effort: 'high',
      }),
      transport,
    });
    await expect(client.ask('q')).resolves.toBe('H');
    expect(bodies.map((body) => body.max_tokens)).toEqual([65536, 131072]);
    expect(bodies[1]).toMatchObject({ thinking: { type: 'enabled' }, reasoning_effort: 'high' });
  });

  it('halves the combined budget on gateway rejection while shrinking the thinking budget', async () => {
    const { transport, bodies } = makeTransport((_body, index) =>
      index === 0
        ? { status: 400, text: 'max_tokens too large for this model' }
        : successAnswer('I'),
    );
    const client = new OpenAICompatibleClient({
      config: config({
        base_url: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
        model: 'qwen4-max',
        reasoning_effort: 'high',
      }),
      transport,
    });
    await expect(client.ask('q')).resolves.toBe('I');
    expect(bodies[0]).toMatchObject({
      max_tokens: 65536,
      enable_thinking: true,
      thinking_budget: 32768,
    });
    expect(bodies[1]).toMatchObject({
      max_tokens: 32768,
      enable_thinking: true,
      thinking_budget: 24576,
    });
    expect(bodies[1].reasoning_effort).toBeUndefined();
  });

  it('keeps the accuracy-first system prompt and retry instructions', async () => {
    const { transport, bodies } = makeTransport((_body, index) =>
      index === 0 ? { status: 500, text: 'temporary' } : successAnswer('J'),
    );
    const client = new OpenAICompatibleClient({
      config: config({ base_url: 'https://api.test/v1', model: 'm' }),
      transport,
      sleep: async () => undefined,
      random: () => 0,
    });
    await expect(client.ask('q', { retryCount: 2 })).resolves.toBe('J');
    const messages = bodies[1].messages as Array<{ role: string; content: string }>;
    expect(messages[0].role).toBe('system');
    expect(messages[0].content).toContain('答案正确率');
    expect(messages[0].content).toContain('回到材料原文');
    expect(messages.at(-1)?.content).toContain('【重试要求】请把正确率放在第一位');
    expect(messages.at(-1)?.content).not.toContain('不要输出推理过程');
  });
});

/**
 * 思考强度与 token 预算规划：
 * - 根据接口主机 + 模型名判断模型是否支持可调思考强度，以及对应的 OpenAI 兼容参数方言；
 * - 未识别为思考模型时一律不发送思考参数（不能思考就不思考）；
 * - 把「最终答案预算」与「思考预留」分开计算，再按各厂商 max_tokens 的语义合成总上限。
 */

import type { ReasoningEffort } from '../types/models';

export const REASONING_EFFORT_VALUES: readonly ReasoningEffort[] = [
  'minimal',
  'low',
  'medium',
  'high',
  'xhigh',
  'max',
];

export const REASONING_EFFORT_LABELS: Readonly<Record<ReasoningEffort, string>> = {
  minimal: '极低',
  low: '低',
  medium: '中',
  high: '高',
  xhigh: '很高',
  max: '最高',
};

/** 最终答案预算的下限。 */
export const MIN_ANSWER_TOKENS = 32768;
/** 单次请求的总输出上限（答案 + 思考）。 */
export const MAX_OUTPUT_TOKENS = 131072;

/** 按思考强度预留的思维链 token，作为算力充足时的默认值。 */
export const REASONING_TOKEN_RESERVE: Readonly<Record<ReasoningEffort, number>> = {
  minimal: 2048,
  low: 4096,
  medium: 16384,
  high: 32768,
  xhigh: 65536,
  max: 98304,
};

export type ReasoningDialect =
  | 'none'
  | 'deepseek'
  | 'openai'
  | 'openrouter'
  | 'dashscope'
  | 'dashscope-effort'
  | 'siliconflow'
  | 'hybrid';

export interface ReasoningProfile {
  supported: boolean;
  dialect: ReasoningDialect;
  family: string;
  efforts: readonly ReasoningEffort[];
  defaultEffort: ReasoningEffort;
  /** max_tokens / max_completion_tokens 是否把思考 token 也算在内。 */
  combinedBudget: boolean;
  /** 是否优先使用 max_completion_tokens（OpenAI 官方新模型）。 */
  preferMaxCompletionTokens: boolean;
}

export interface TokenBudgetPlan {
  /** 希望留给最终答案的 token。 */
  answerTokens: number;
  /** 为思考预留的 token。 */
  reasoningTokens: number;
  /** 请求里实际发送的输出上限。 */
  totalTokens: number;
  reasoningEnabled: boolean;
  effort: ReasoningEffort | null;
}

type Host = 'deepseek' | 'openai' | 'openrouter' | 'dashscope' | 'siliconflow' | 'generic';
type FamilyKind = 'deepseek' | 'openai' | 'hybrid';

interface DetectedFamily {
  family: string;
  kind: FamilyKind;
  efforts: readonly ReasoningEffort[];
}

const EFFORTS_THREE: readonly ReasoningEffort[] = ['low', 'medium', 'high'];
const EFFORTS_FOUR: readonly ReasoningEffort[] = ['low', 'medium', 'high', 'xhigh'];
const EFFORTS_DEEPSEEK: readonly ReasoningEffort[] = ['low', 'high', 'max'];
const EFFORTS_GPT5: readonly ReasoningEffort[] = ['minimal', 'low', 'medium', 'high'];

const UNSUPPORTED_PROFILE: ReasoningProfile = {
  supported: false,
  dialect: 'none',
  family: '',
  efforts: [],
  defaultEffort: 'high',
  combinedBudget: true,
  preferMaxCompletionTokens: false,
};

function detectHost(baseUrl: string | undefined): Host {
  const url = String(baseUrl ?? '').trim().toLowerCase();
  if (url.includes('api.deepseek.com')) return 'deepseek';
  if (url.includes('api.openai.com')) return 'openai';
  if (url.includes('openrouter.ai')) return 'openrouter';
  if (url.includes('dashscope') || url.includes('aliyuncs.com')) return 'dashscope';
  if (url.includes('siliconflow.cn') || url.includes('siliconflow.com')) return 'siliconflow';
  return 'generic';
}

function normalizeModelId(model: string | undefined): string {
  const lowered = String(model ?? '').trim().toLowerCase();
  const tail = lowered.slice(lowered.lastIndexOf('/') + 1);
  return tail.split(':')[0].trim();
}

function detectFamily(base: string): DetectedFamily | null {
  // DeepSeek：官方当前模型 deepseek-flash / deepseek-v4-pro；V3.2/V3.1 走混合思考的预算参数
  if (/^deepseek-(?:v4|flash)(?:$|[-_.])/.test(base)) {
    return { family: 'deepseek', kind: 'deepseek', efforts: EFFORTS_DEEPSEEK };
  }
  if (/^deepseek-v3[.-][12](?:$|[-_.])/.test(base)) {
    return { family: 'deepseek-hybrid', kind: 'hybrid', efforts: EFFORTS_FOUR };
  }

  // Qwen 混合思考模型：qwen4 系列、qwen3 / qwen3.5–3.8 / qwen3-vl 等
  if (/^qwen4(?:$|[-_.])/.test(base) || /^qwen3(?:$|[-_.])/.test(base)) {
    return { family: 'qwen', kind: 'hybrid', efforts: EFFORTS_FOUR };
  }

  // GLM / Kimi 混合思考模型（DashScope / SiliconFlow / 通用网关）
  if (/^glm[-_]?(?:4\.[5-9]|[5-9](?:$|[.\-_]))/.test(base)) {
    return { family: 'glm', kind: 'hybrid', efforts: EFFORTS_FOUR };
  }
  if (/^kimi-k2\.[5-9](?:$|[-_.])/.test(base)) {
    return { family: 'kimi', kind: 'hybrid', efforts: EFFORTS_FOUR };
  }

  // OpenAI 推理模型
  if (base.startsWith('gpt-5') && base.includes('-chat')) return null;
  if (/^gpt-5\.2(?:$|[-_.])/.test(base)) {
    return { family: 'gpt-5.2', kind: 'openai', efforts: EFFORTS_FOUR };
  }
  if (/^gpt-5\.1(?:$|[-_.])/.test(base)) {
    return { family: 'gpt-5.1', kind: 'openai', efforts: EFFORTS_THREE };
  }
  if (/^gpt-5(?:$|[-_.])/.test(base)) {
    return { family: 'gpt-5', kind: 'openai', efforts: EFFORTS_GPT5 };
  }
  if (/^gpt-oss(?:$|[-_.])/.test(base)) {
    return { family: 'gpt-oss', kind: 'openai', efforts: EFFORTS_THREE };
  }
  if (
    /^o(?:1|3|4)(?:$|[-_.])/.test(base) &&
    !base.startsWith('o1-mini') &&
    !base.startsWith('o1-preview')
  ) {
    return { family: 'o-series', kind: 'openai', efforts: EFFORTS_THREE };
  }

  return null;
}

export function resolveReasoningProfile(
  baseUrl: string | undefined,
  model: string | undefined,
): ReasoningProfile {
  const host = detectHost(baseUrl);
  const base = normalizeModelId(model);
  if (!base) return UNSUPPORTED_PROFILE;
  const detected = detectFamily(base);
  if (!detected) return UNSUPPORTED_PROFILE;
  const { family, kind, efforts } = detected;

  if (host === 'openrouter') {
    return {
      supported: true,
      dialect: 'openrouter',
      family,
      efforts: EFFORTS_THREE,
      defaultEffort: 'high',
      combinedBudget: true,
      preferMaxCompletionTokens: false,
    };
  }

  if (kind === 'openai') {
    return {
      supported: true,
      dialect: 'openai',
      family,
      efforts,
      defaultEffort: 'high',
      combinedBudget: true,
      preferMaxCompletionTokens: host === 'openai',
    };
  }

  if (kind === 'deepseek') {
    if (host === 'dashscope') {
      // DashScope 上的 DeepSeek V4 系列不支持 thinking_budget（v4.1-flash 会直接忽略），
      // 需要用 enable_thinking + reasoning_effort 控制档位。
      return {
        supported: true,
        dialect: 'dashscope-effort',
        family,
        efforts,
        defaultEffort: 'high',
        combinedBudget: true,
        preferMaxCompletionTokens: false,
      };
    }
    if (host === 'siliconflow') {
      return {
        supported: true,
        dialect: 'siliconflow',
        family,
        efforts,
        defaultEffort: 'high',
        combinedBudget: false,
        preferMaxCompletionTokens: false,
      };
    }
    return {
      supported: true,
      dialect: 'deepseek',
      family,
      efforts,
      defaultEffort: 'high',
      combinedBudget: true,
      preferMaxCompletionTokens: false,
    };
  }

  // kind === 'hybrid'：DashScope 仅部分模型把思考算进 max_tokens；SiliconFlow 分开计
  if (host === 'dashscope') {
    const combined =
      /^deepseek-(?:v4|flash)/.test(base) ||
      /^qwen4(?:$|[-_.])/.test(base) ||
      /^glm-5\.3/.test(base);
    return {
      supported: true,
      dialect: 'dashscope',
      family,
      efforts,
      defaultEffort: 'high',
      combinedBudget: combined,
      preferMaxCompletionTokens: false,
    };
  }
  if (host === 'siliconflow') {
    return {
      supported: true,
      dialect: 'siliconflow',
      family,
      efforts,
      defaultEffort: 'high',
      combinedBudget: false,
      preferMaxCompletionTokens: false,
    };
  }
  return {
    supported: true,
    dialect: 'hybrid',
    family,
    efforts,
    defaultEffort: 'high',
    combinedBudget: true,
    preferMaxCompletionTokens: false,
  };
}

export function resolveReasoningEffort(
  profile: ReasoningProfile,
  raw: string | null | undefined,
): ReasoningEffort | null {
  if (!profile.supported || !profile.efforts.length) return null;
  const wanted = String(raw ?? '').trim().toLowerCase() as ReasoningEffort;
  if (profile.efforts.includes(wanted)) return wanted;
  if (profile.efforts.includes(profile.defaultEffort)) return profile.defaultEffort;
  return profile.efforts[0];
}

export function planTokenBudget(
  maxTokens: number | undefined,
  profile: ReasoningProfile,
  effort: ReasoningEffort | null | undefined,
): TokenBudgetPlan {
  const numeric = Number(maxTokens);
  const answerTokens = Math.max(Number.isFinite(numeric) ? Math.trunc(numeric) : 0, MIN_ANSWER_TOKENS);
  const resolved =
    profile.supported && effort && profile.efforts.includes(effort)
      ? effort
      : resolveReasoningEffort(profile, effort);
  if (!resolved) {
    return {
      answerTokens,
      reasoningTokens: 0,
      totalTokens: answerTokens,
      reasoningEnabled: false,
      effort: null,
    };
  }
  const reasoningTokens = REASONING_TOKEN_RESERVE[resolved] ?? REASONING_TOKEN_RESERVE.high;
  return {
    answerTokens,
    reasoningTokens,
    totalTokens: profile.combinedBudget ? answerTokens + reasoningTokens : answerTokens,
    reasoningEnabled: true,
    effort: resolved,
  };
}

export function buildReasoningFields(
  profile: ReasoningProfile,
  effort: ReasoningEffort | null | undefined,
  reasoningTokens: number,
): Record<string, unknown> {
  if (!profile.supported || !effort) return {};
  const budget = Math.max(1, Math.trunc(Number(reasoningTokens) || 0));
  switch (profile.dialect) {
    case 'deepseek':
      return { thinking: { type: 'enabled' }, reasoning_effort: effort };
    case 'openai':
      return { reasoning_effort: effort };
    case 'openrouter':
      return { reasoning: { effort } };
    case 'dashscope-effort':
      return { enable_thinking: true, reasoning_effort: effort };
    case 'dashscope':
    case 'siliconflow':
    case 'hybrid':
      return { enable_thinking: true, thinking_budget: budget };
    default:
      return {};
  }
}

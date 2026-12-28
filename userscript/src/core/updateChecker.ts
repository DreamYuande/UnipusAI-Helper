/**
 * 脚本内更新检查（GitHub Releases）。
 *
 * 油猴 / 脚本猫本身会按 `@updateURL` 定期拉取 Release 附件；这里额外提供
 * 面板内的手动检查与每 24 小时一次的静默检查。只读取公开的 Latest Release，
 * 不需要 Token；失败不会影响正常作答流程。
 */

import { gmGetValue, gmRequestPromise, gmSetValue } from './gm';

/** 仓库地址（与 workbench 的 REPO_URL 保持一致）。 */
const REPO_URL = 'https://github.com/DreamYuande/UnipusAI-Helper';

export const UPDATE_API_URL = `https://api.github.com/repos/DreamYuande/UnipusAI-Helper/releases/latest`;
export const UPDATE_RELEASES_PAGE_URL = `${REPO_URL}/releases`;
export const UPDATE_DOWNLOAD_URL = `${REPO_URL}/releases/latest/download/unipus-ai-helper.user.js`;
export const UPDATE_ASSET_NAME = 'unipus-ai-helper.user.js';
export const UPDATE_CACHE_KEY = 'unipus.update.v1';
export const UPDATE_CHECK_INTERVAL_MS = 24 * 60 * 60 * 1000;
export const UPDATE_REQUEST_TIMEOUT_MS = 15_000;

export interface ParsedVersion {
  major: number;
  minor: number;
  patch: number;
  prerelease: Array<string | number>;
}

export interface LatestReleaseInfo {
  latestVersion: string;
  releaseUrl: string;
  downloadUrl: string;
}

export interface UpdateCacheEntry extends LatestReleaseInfo {
  checkedAt: number;
}

export interface UpdateCheckResult extends LatestReleaseInfo {
  currentVersion: string;
  hasUpdate: boolean;
  checkedAt: number;
}

/**
 * 解析 `1.0.0`、`v1.0.0-rc.6`、`userscript-v1.0.0` 这类版本号。
 * 只接受三段式 semver；无法解析时返回 null。
 */
export function parseVersion(input: unknown): ParsedVersion | null {
  let raw = String(input ?? '').trim();
  if (!raw) return null;
  raw = raw.replace(/^userscript-v?/i, '').replace(/^v/i, '');
  raw = raw.split('+')[0];
  const match = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/.exec(raw);
  if (!match) return null;
  const prerelease = match[4]
    ? match[4].split('.').map((part) => (/^\d+$/.test(part) ? Number(part) : part))
    : [];
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease,
  };
}

/** 比较两个版本：返回负数 / 0 / 正数；任一方无法解析时返回 null。 */
export function compareVersions(a: unknown, b: unknown): number | null {
  const left = parseVersion(a);
  const right = parseVersion(b);
  if (!left || !right) return null;
  for (const key of ['major', 'minor', 'patch'] as const) {
    if (left[key] !== right[key]) return left[key] - right[key];
  }
  const leftPre = left.prerelease;
  const rightPre = right.prerelease;
  if (leftPre.length === 0 && rightPre.length === 0) return 0;
  // 正式版高于同核心版本的预发布版（1.0.0 > 1.0.0-rc.6）
  if (leftPre.length === 0) return 1;
  if (rightPre.length === 0) return -1;
  const length = Math.max(leftPre.length, rightPre.length);
  for (let i = 0; i < length; i += 1) {
    const l = leftPre[i];
    const r = rightPre[i];
    if (l === undefined) return -1;
    if (r === undefined) return 1;
    if (l === r) continue;
    if (typeof l === 'number' && typeof r === 'number') return l - r;
    if (typeof l === 'number') return -1;
    if (typeof r === 'number') return 1;
    return l < r ? -1 : 1;
  }
  return 0;
}

/** 最新版本是否比当前版本新；无法解析时返回 false。 */
export function isNewerVersion(latest: unknown, current: unknown): boolean {
  const compared = compareVersions(latest, current);
  return compared !== null && compared > 0;
}

function safeHttpUrl(value: unknown): string {
  if (typeof value !== 'string') return '';
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' ? url.toString() : '';
  } catch {
    return '';
  }
}

/** 解析 GitHub `releases/latest` 响应，只信任本仓库的链接。 */
export function parseLatestRelease(payload: unknown): LatestReleaseInfo {
  if (!payload || typeof payload !== 'object') {
    throw new Error('更新接口返回了无法识别的数据');
  }
  const record = payload as Record<string, unknown>;
  const tagName = typeof record.tag_name === 'string' ? record.tag_name.trim() : '';
  const parsed = parseVersion(tagName);
  if (!tagName || !parsed) {
    throw new Error('更新接口返回的版本号无效');
  }
  const latestVersion =
    `${parsed.major}.${parsed.minor}.${parsed.patch}` +
    (parsed.prerelease.length > 0 ? `-${parsed.prerelease.join('.')}` : '');
  const releaseUrlCandidate = safeHttpUrl(record.html_url);
  const releaseUrl = releaseUrlCandidate.startsWith(`${REPO_URL}/releases/`)
    ? releaseUrlCandidate
    : `${REPO_URL}/releases/tag/userscript-v${latestVersion}`;
  let downloadUrl = UPDATE_DOWNLOAD_URL;
  if (Array.isArray(record.assets)) {
    for (const asset of record.assets) {
      if (!asset || typeof asset !== 'object') continue;
      const item = asset as Record<string, unknown>;
      if (item.name !== UPDATE_ASSET_NAME) continue;
      const candidate = safeHttpUrl(item.browser_download_url);
      if (candidate.startsWith(`${REPO_URL}/releases/download/`)) {
        downloadUrl = candidate;
      }
      break;
    }
  }
  return { latestVersion, releaseUrl, downloadUrl };
}

function parseCacheEntry(value: unknown): UpdateCacheEntry | null {
  if (!value || typeof value !== 'object') return null;
  const record = value as Record<string, unknown>;
  const checkedAt = Number(record.checkedAt);
  if (!Number.isFinite(checkedAt) || checkedAt <= 0) return null;
  try {
    const info = parseLatestRelease({
      tag_name: record.latestVersion,
      html_url: record.releaseUrl,
      assets: [
        {
          name: UPDATE_ASSET_NAME,
          browser_download_url: record.downloadUrl,
        },
      ],
    });
    return { ...info, checkedAt };
  } catch {
    return null;
  }
}

export function loadUpdateCache(): UpdateCacheEntry | null {
  return parseCacheEntry(gmGetValue<unknown>(UPDATE_CACHE_KEY, null));
}

export function saveUpdateCache(entry: UpdateCacheEntry): void {
  try {
    gmSetValue(UPDATE_CACHE_KEY, entry);
  } catch {
    // 缓存写入失败不影响本次检查结果
  }
}

/** 距离上次检查是否已超过 `intervalMs`（缓存缺失 / 时间异常时视为需要检查）。 */
export function shouldCheckForUpdates(
  cache: UpdateCacheEntry | null,
  now: number,
  intervalMs = UPDATE_CHECK_INTERVAL_MS,
): boolean {
  if (!cache || !Number.isFinite(cache.checkedAt) || cache.checkedAt <= 0) return true;
  if (!Number.isFinite(now) || now < cache.checkedAt) return true;
  return now - cache.checkedAt >= intervalMs;
}

/** 用当前版本重新评估一条检查结果（缓存跨版本仍可复用）。 */
export function evaluateUpdate(
  currentVersion: string,
  info: LatestReleaseInfo & { checkedAt?: number },
): UpdateCheckResult {
  return {
    currentVersion,
    latestVersion: info.latestVersion,
    releaseUrl: info.releaseUrl,
    downloadUrl: info.downloadUrl,
    checkedAt: info.checkedAt ?? 0,
    hasUpdate: isNewerVersion(info.latestVersion, currentVersion),
  };
}

function formatHttpError(status: number, body: string): string {
  if (status === 403 || status === 429) {
    return `GitHub API 暂时限流（HTTP ${status}），请稍后重试`;
  }
  if (status === 404) return '未找到发布版本（HTTP 404）';
  const detail = body.trim().slice(0, 100);
  return detail ? `检查更新失败（HTTP ${status}）：${detail}` : `检查更新失败（HTTP ${status}）`;
}

/**
 * 查询 GitHub 最新正式 Release。
 * 网络错误、非 2xx、非法 JSON 均抛出可展示的中文错误。
 */
export async function fetchLatestRelease(): Promise<LatestReleaseInfo> {
  const response = await gmRequestPromise({
    method: 'GET',
    url: UPDATE_API_URL,
    headers: {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'UnipusAI-Helper-UpdateChecker',
    },
    timeout: UPDATE_REQUEST_TIMEOUT_MS,
  });
  if (response.status < 200 || response.status >= 300) {
    throw new Error(formatHttpError(response.status, response.text ?? ''));
  }
  let payload: unknown;
  try {
    payload = JSON.parse(response.text);
  } catch {
    throw new Error('更新接口返回的不是有效 JSON');
  }
  return parseLatestRelease(payload);
}

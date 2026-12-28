import { afterEach, describe, expect, it } from 'vitest';
import { setGmAdapterForTest } from '../src/core/gm';
import type { GmAdapter } from '../src/core/gm';
import {
  UPDATE_API_URL,
  UPDATE_CACHE_KEY,
  UPDATE_DOWNLOAD_URL,
  UPDATE_RELEASES_PAGE_URL,
  compareVersions,
  evaluateUpdate,
  fetchLatestRelease,
  isNewerVersion,
  loadUpdateCache,
  parseLatestRelease,
  parseVersion,
  saveUpdateCache,
  shouldCheckForUpdates,
} from '../src/core/updateChecker';

class StubAdapter implements GmAdapter {
  readonly store = new Map<string, unknown>();
  lastRequest: GmRequestDetails | null = null;
  reply: { status: number; text: string } | Error = { status: 200, text: '{}' };

  getValue<T>(key: string, fallback: T): T {
    return this.store.has(key) ? (this.store.get(key) as T) : fallback;
  }

  setValue(key: string, value: unknown): void {
    this.store.set(key, value);
  }

  deleteValue(key: string): void {
    this.store.delete(key);
  }

  listValues(): string[] {
    return [...this.store.keys()];
  }

  registerMenuCommand(): unknown {
    return undefined;
  }

  request(details: GmRequestDetails): GmRequestHandle {
    this.lastRequest = details;
    queueMicrotask(() => {
      if (this.reply instanceof Error) {
        details.onerror?.({ status: 0, statusText: '', readyState: 4, error: this.reply.message });
        return;
      }
      details.onload?.({
        status: this.reply.status,
        statusText: '',
        readyState: 4,
        responseText: this.reply.text,
      });
    });
    return { abort: () => undefined };
  }

  pageWindow(): (Window & typeof globalThis) | null {
    return null;
  }
}

const RELEASE_PAYLOAD = {
  tag_name: 'userscript-v1.0.0',
  html_url: 'https://github.com/DreamYuande/UnipusAI-Helper/releases/tag/userscript-v1.0.0',
  assets: [
    {
      name: 'unipus-ai-helper.readable.user.js',
      browser_download_url:
        'https://github.com/DreamYuande/UnipusAI-Helper/releases/download/userscript-v1.0.0/unipus-ai-helper.readable.user.js',
    },
    {
      name: 'unipus-ai-helper.user.js',
      browser_download_url:
        'https://github.com/DreamYuande/UnipusAI-Helper/releases/download/userscript-v1.0.0/unipus-ai-helper.user.js',
    },
  ],
};

afterEach(() => {
  setGmAdapterForTest(null);
});

describe('updateChecker · version comparison', () => {
  it('parses v / userscript-v prefixes and prerelease tags', () => {
    expect(parseVersion('userscript-v1.0.0')).toEqual({
      major: 1,
      minor: 0,
      patch: 0,
      prerelease: [],
    });
    expect(parseVersion('v1.2.3-rc.6+build.5')).toEqual({
      major: 1,
      minor: 2,
      patch: 3,
      prerelease: ['rc', 6],
    });
    expect(parseVersion('0.1')).toBeNull();
    expect(parseVersion('')).toBeNull();
    expect(parseVersion(null)).toBeNull();
  });

  it('orders stable releases above prereleases and compares numeric identifiers', () => {
    expect(compareVersions('1.0.0', '1.0.0-rc.6')).toBeGreaterThan(0);
    expect(compareVersions('1.0.0-rc.6', '1.0.0-rc.5')).toBeGreaterThan(0);
    expect(compareVersions('1.0.0-rc.10', '1.0.0-rc.2')).toBeGreaterThan(0);
    expect(compareVersions('1.0.0-rc.2', '1.0.0-rc.10')).toBeLessThan(0);
    expect(compareVersions('1.0.0-alpha', '1.0.0-alpha.1')).toBeLessThan(0);
    expect(compareVersions('userscript-v1.2.3', 'v1.2.2')).toBeGreaterThan(0);
    expect(compareVersions('1.0.0', '1.0.0')).toBe(0);
  });

  it('treats unparsable versions as not newer', () => {
    expect(compareVersions('bad', '1.0.0')).toBeNull();
    expect(isNewerVersion('1.0.0', '1.0.0-rc.6')).toBe(true);
    expect(isNewerVersion('1.0.0', '1.0.0')).toBe(false);
    expect(isNewerVersion('1.0.0-rc.7', '1.0.0')).toBe(false);
    expect(isNewerVersion('bad', '1.0.0')).toBe(false);
  });
});

describe('updateChecker · release parsing', () => {
  it('picks the installable userscript asset and keeps official links', () => {
    expect(parseLatestRelease(RELEASE_PAYLOAD)).toEqual({
      latestVersion: '1.0.0',
      releaseUrl: RELEASE_PAYLOAD.html_url,
      downloadUrl: RELEASE_PAYLOAD.assets[1].browser_download_url,
    });
  });

  it('falls back to the release page and latest-download URL when fields are missing', () => {
    expect(parseLatestRelease({ tag_name: 'v2.0.0' })).toEqual({
      latestVersion: '2.0.0',
      releaseUrl: 'https://github.com/DreamYuande/UnipusAI-Helper/releases/tag/userscript-v2.0.0',
      downloadUrl: UPDATE_DOWNLOAD_URL,
    });
    expect(
      parseLatestRelease({
        tag_name: 'v2.0.0',
        html_url: 'https://evil.test/releases/tag/v2.0.0',
        assets: [
          { name: 'unipus-ai-helper.user.js', browser_download_url: 'https://evil.test/a.user.js' },
        ],
      }),
    ).toEqual({
      latestVersion: '2.0.0',
      releaseUrl: 'https://github.com/DreamYuande/UnipusAI-Helper/releases/tag/userscript-v2.0.0',
      downloadUrl: UPDATE_DOWNLOAD_URL,
    });
  });

  it('rejects malformed payloads and tags', () => {
    expect(() => parseLatestRelease(null)).toThrow(/无法识别/);
    expect(() => parseLatestRelease({})).toThrow(/版本号无效/);
    expect(() => parseLatestRelease({ tag_name: 'nightly' })).toThrow(/版本号无效/);
  });

  it('evaluates cached release info against the current version', () => {
    const info = parseLatestRelease(RELEASE_PAYLOAD);
    const updated = evaluateUpdate('1.0.0-rc.6', { ...info, checkedAt: 123 });
    expect(updated.hasUpdate).toBe(true);
    expect(updated.checkedAt).toBe(123);
    expect(evaluateUpdate('1.0.0', info).hasUpdate).toBe(false);
    expect(evaluateUpdate('1.1.0', info).hasUpdate).toBe(false);
  });
});

describe('updateChecker · request and cache', () => {
  it('fetches the latest release from the GitHub API with the expected headers', async () => {
    const adapter = new StubAdapter();
    adapter.reply = { status: 200, text: JSON.stringify(RELEASE_PAYLOAD) };
    setGmAdapterForTest(adapter);
    const info = await fetchLatestRelease();
    expect(info.latestVersion).toBe('1.0.0');
    expect(adapter.lastRequest?.url).toBe(UPDATE_API_URL);
    expect(adapter.lastRequest?.method).toBe('GET');
    expect(adapter.lastRequest?.headers?.Accept).toBe('application/vnd.github+json');
    expect(adapter.lastRequest?.headers?.['User-Agent']).toBeTruthy();
    expect(adapter.lastRequest?.timeout).toBeGreaterThan(0);
  });

  it('reports rate limiting, missing releases, invalid JSON and network errors', async () => {
    const adapter = new StubAdapter();
    setGmAdapterForTest(adapter);
    adapter.reply = { status: 403, text: 'rate limit exceeded' };
    await expect(fetchLatestRelease()).rejects.toThrow(/限流/);
    adapter.reply = { status: 404, text: 'Not Found' };
    await expect(fetchLatestRelease()).rejects.toThrow(/未找到发布版本/);
    adapter.reply = { status: 500, text: 'oops' };
    await expect(fetchLatestRelease()).rejects.toThrow(/HTTP 500/);
    adapter.reply = { status: 200, text: '<html>' };
    await expect(fetchLatestRelease()).rejects.toThrow(/不是有效 JSON/);
    adapter.reply = new Error('offline');
    await expect(fetchLatestRelease()).rejects.toThrow(/offline/);
  });

  it('saves, reloads and validates the update cache', () => {
    const adapter = new StubAdapter();
    setGmAdapterForTest(adapter);
    expect(loadUpdateCache()).toBeNull();
    saveUpdateCache({
      latestVersion: '1.0.0',
      releaseUrl: RELEASE_PAYLOAD.html_url,
      downloadUrl: UPDATE_DOWNLOAD_URL,
      checkedAt: 1000,
    });
    expect(loadUpdateCache()).toEqual({
      latestVersion: '1.0.0',
      releaseUrl: RELEASE_PAYLOAD.html_url,
      downloadUrl: UPDATE_DOWNLOAD_URL,
      checkedAt: 1000,
    });
    adapter.store.set(UPDATE_CACHE_KEY, { checkedAt: 0, latestVersion: 'bad' });
    expect(loadUpdateCache()).toBeNull();
    adapter.store.set(UPDATE_CACHE_KEY, 'garbage');
    expect(loadUpdateCache()).toBeNull();
  });

  it('decides when a daily automatic check is due', () => {
    const cache = {
      latestVersion: '1.0.0',
      releaseUrl: UPDATE_RELEASES_PAGE_URL,
      downloadUrl: UPDATE_DOWNLOAD_URL,
      checkedAt: 10_000,
    };
    expect(shouldCheckForUpdates(null, 10_000)).toBe(true);
    expect(shouldCheckForUpdates(cache, 10_000 + 1_000)).toBe(false);
    expect(shouldCheckForUpdates(cache, 10_000 + 24 * 60 * 60 * 1000)).toBe(true);
    expect(shouldCheckForUpdates(cache, 9_000)).toBe(true);
  });
});

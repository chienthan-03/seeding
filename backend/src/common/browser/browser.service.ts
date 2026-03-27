import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Account, Proxy } from '@prisma/client';
import {
  type BrowserContextOptions,
  Browser,
  BrowserContext,
  chromium,
} from 'playwright';
import { AntiDetectService } from './anti-detect.service';

type AccountWithProxy = Account & { proxy: Proxy | null };

function buildStorageState(cookiesJson: unknown): {
  cookies: unknown[];
  origins: unknown[];
} {
  if (cookiesJson === null || cookiesJson === undefined) {
    return { cookies: [], origins: [] };
  }

  // Handle frontend wrapper: {"session": "[...]"}
  if (
    typeof cookiesJson === 'object' &&
    cookiesJson !== null &&
    'session' in cookiesJson
  ) {
    const wrapper = cookiesJson as { session?: unknown };
    if (typeof wrapper.session === 'string') {
      try {
        const parsed = JSON.parse(wrapper.session);
        if (Array.isArray(parsed)) {
          return { cookies: parsed, origins: [] };
        }
      } catch (e) {
        console.warn('[BrowserService] Failed to parse session string:', e);
      }
    }
  }

  // Handle standard Playwright storage state: {cookies: [...], origins: [...]}
  if (
    typeof cookiesJson === 'object' &&
    cookiesJson !== null &&
    'cookies' in cookiesJson
  ) {
    const state = cookiesJson as { cookies?: unknown[]; origins?: unknown[] };
    return {
      cookies: Array.isArray(state.cookies) ? state.cookies : [],
      origins: Array.isArray(state.origins) ? state.origins : [],
    };
  }

  // Handle direct array
  if (Array.isArray(cookiesJson)) {
    return { cookies: cookiesJson, origins: [] };
  }

  return { cookies: [], origins: [] };
}

function buildProxyConfig(proxy: Proxy): {
  server: string;
  username?: string;
  password?: string;
} {
  return {
    server: `http://${proxy.host}:${proxy.port}`,
    username: proxy.username ?? undefined,
    password: proxy.password ?? undefined,
  };
}

@Injectable()
export class BrowserService implements OnModuleDestroy {
  private readonly browsers = new Map<string, Browser>();

  constructor(
    private readonly antiDetect: AntiDetectService,
    private readonly config: ConfigService,
  ) {}

  async onModuleDestroy(): Promise<void> {
    await Promise.all(
      [...this.browsers.values()].map(async (browser) => {
        try {
          await browser.close();
        } catch {
          /* ignore */
        }
      }),
    );
    this.browsers.clear();
  }

  async createContext(account: AccountWithProxy): Promise<BrowserContext> {
    let browser = this.browsers.get(account.id);

    const headless =
      this.config.get<string>('BROWSER_HEADLESS', 'true') !== 'false';

    if (!browser) {
      browser = await chromium.launch({
        headless,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-blink-features=AutomationControlled',
        ],
      });
      this.browsers.set(account.id, browser);
    }

    const storageState = buildStorageState(
      account.cookies,
    ) as BrowserContextOptions['storageState'];

    const context = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
      userAgent: this.antiDetect.generateUserAgent(),
      locale: 'vi-VN',
      timezoneId: 'Asia/Ho_Chi_Minh',
      storageState,
      ...(account.proxy && account.proxy.status === 'ACTIVE'
        ? { proxy: buildProxyConfig(account.proxy) }
        : {}),
    });

    await this.antiDetect.injectAntiDetectScripts(context);

    return context;
  }

  async closeBrowserForAccount(accountId: string): Promise<void> {
    const browser = this.browsers.get(accountId);
    if (!browser) {
      return;
    }
    await browser.close();
    this.browsers.delete(accountId);
  }
}

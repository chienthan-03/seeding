import { Inject, Injectable } from '@nestjs/common';
import type { Account, JobType, Proxy, Template } from '@prisma/client';
import type { BrowserContext, Locator, Page } from 'playwright';
import { BrowserService } from '../common/browser/browser.service';
import { PrismaService } from '../common/database/prisma.service';
import { BaseWorker, WorkerResult } from './base.worker';

type AccountWithProxy = Account & { proxy: Proxy | null };

export type FacebookWorkerConfig = {
  jobId: string;
  type: JobType;
  templateIds: string[];
  targetUrl?: string | null;
  delayMin?: number;
  delayMax?: number;
  maxComments?: number;
};

@Injectable()
export class FacebookWorker extends BaseWorker {
  constructor(
    @Inject(BrowserService) browserService: BrowserService,
    @Inject(PrismaService) prisma: PrismaService,
  ) {
    super(browserService, prisma);
  }

  async run(account: unknown, config: unknown): Promise<WorkerResult> {
    const acc = account as AccountWithProxy;
    const cfg = config as FacebookWorkerConfig;

    const result: WorkerResult = {
      successCount: 0,
      failureCount: 0,
      logs: [],
    };

    let context: BrowserContext | null = null;

    try {
      context = await this.browserService.createContext(acc);
      const page = await context.newPage();

      console.log(
        `[FacebookWorker] Account ${acc.username}: cookies type = ${typeof acc.cookies}, isArray = ${Array.isArray(acc.cookies)}`,
      );
      if (acc.cookies && typeof acc.cookies === 'object') {
        const cookiesObj = acc.cookies as Record<string, unknown>;
        console.log(
          `[FacebookWorker] cookies keys: ${Object.keys(cookiesObj).join(', ')}`,
        );
        if ('cookies' in cookiesObj && Array.isArray(cookiesObj.cookies)) {
          console.log(
            `[FacebookWorker] cookies array length: ${cookiesObj.cookies.length}`,
          );
        } else if (Array.isArray(acc.cookies)) {
          console.log(
            `[FacebookWorker] direct array length: ${acc.cookies.length}`,
          );
        }
      }

      await page.goto('https://www.facebook.com', {
        waitUntil: 'domcontentloaded',
      });
      await this.randomDelay(2, 4);

      const finalUrl = page.url();
      console.log(`[FacebookWorker] After goto: URL = ${finalUrl}`);

      const isLoggedIn = await this.checkLoginStatus(page);
      console.log(`[FacebookWorker] checkLoginStatus result: ${isLoggedIn}`);

      if (!isLoggedIn) {
        const title = await page.title();
        console.log(`[FacebookWorker] Page title: ${title}`);
        throw new Error('Account not logged in - cookies expired');
      }

      if (await this.checkForCaptcha(page)) {
        throw new Error('Captcha detected');
      }

      if (await this.checkForBan(page)) {
        const url = page.url();
        const title = await page.title();
        console.error(
          `[FacebookWorker] Ban detected at URL: ${url}, Title: ${title}`,
        );
        throw new Error(`Account is banned or restricted (detected at ${url})`);
      }

      if (await this.checkForCheckpoint(page)) {
        const url = page.url();
        console.error(`[FacebookWorker] Checkpoint detected at URL: ${url}`);
        throw new Error(
          'Account checkpoint detected - manual intervention required',
        );
      }

      if (cfg.type === 'FACEBOOK_GROUP') {
        await this.processGroupPosts(page, acc, cfg, result);
      }

      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error('[FacebookWorker] Error:', message);
      throw error;
    } finally {
      if (context) {
        await context.close();
      }
    }
  }

  /**
   * Detects an authenticated session. Facebook UI/locale varies; also treats
   * visible login form as logged-out. Ensure `Account.cookies` is Playwright
   * cookie JSON (array or `{ cookies, origins }` storage state).
   */
  private async checkLoginStatus(page: Page): Promise<boolean> {
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));

      const url = page.url();
      if (url.includes('/login') || url.includes('facebook.com/login')) {
        return false;
      }

      const loginEmail = await page.$('input[name="email"], input#email');
      if (loginEmail) {
        return false;
      }

      const profileHints = [
        '[aria-label*="Profile"]',
        '[aria-label*="profile"]',
        '[aria-label*="Trang cá nhân"]',
        'a[href*="/me"]',
        '[data-testid="blue_bar_profile_link"]',
        '[role="banner"] a[href*="facebook.com/me"]',
      ];

      for (const selector of profileHints) {
        const el = await page.$(selector);
        if (el) {
          return true;
        }
      }

      return false;
    } catch {
      return false;
    }
  }

  private async processGroupPosts(
    page: Page,
    account: AccountWithProxy,
    config: FacebookWorkerConfig,
    result: WorkerResult,
  ): Promise<void> {
    const { targetUrl, maxComments = 10 } = config;

    if (!targetUrl) {
      throw new Error('FACEBOOK_GROUP job requires targetUrl');
    }

    await page.goto(targetUrl, { waitUntil: 'domcontentloaded' });
    await this.randomDelay(3, 5);
    await this.humanLikeScroll(page);
    await this.randomDelay(2, 3);

    const posts = page.locator('[role="article"]');
    const count = await posts.count();
    const limit = Math.min(count, maxComments);
    let commented = 0;

    for (let i = 0; i < limit; i++) {
      const post = posts.nth(i);
      try {
        const comment = await this.generateComment(config);
        let success = false;

        for (let attempt = 0; attempt < 2; attempt++) {
          try {
            await this.postComment(post, comment);
            success = true;
            break;
          } catch (err) {
            await this.randomDelay(2, 4);
          }
        }

        if (!success) throw new Error('Comment failed after retry');
        commented++;

        await this.logAction(config.jobId, 'comment_posted', true, { comment });
        result.successCount++;

        const delayMin = config.delayMin ?? 120;
        const delayMax = config.delayMax ?? 300;
        await this.randomDelay(delayMin, delayMax);

        if (Math.random() > 0.7) {
          await this.randomMouseMovement(page);
          await this.humanLikeScroll(page);
        }
      } catch (error) {
        result.failureCount++;
        const message = error instanceof Error ? error.message : String(error);
        await this.logAction(config.jobId, 'comment_failed', false, {
          error: message,
        });
      }
    }

    await this.prisma.account.update({
      where: { id: account.id },
      data: {
        commentedToday: { increment: commented },
        lastCommentAt: new Date(),
        lastUsedAt: new Date(),
      },
    });
  }

  private async postComment(post: Locator, comment: string): Promise<void> {
    const page = post.page();

    await post.scrollIntoViewIfNeeded();
    await this.randomDelay(1, 2);

    // 1. Click comment button (KHÔNG dùng text VN)
    await post
      .locator('[aria-label*="comment" i]')
      .first()
      .click()
      .catch(() => {});

    await this.randomDelay(1, 2);

    // 2. Retry tìm input GLOBAL (quan trọng)
    const editable = page.locator('[contenteditable="true"]').last();

    let found = false;
    for (let i = 0; i < 3; i++) {
      try {
        await editable.waitFor({ state: 'visible', timeout: 5000 });
        found = true;
        break;
      } catch {
        await this.humanLikeScroll(page);
        await this.randomDelay(1, 2);
      }
    }

    if (!found) throw new Error('Không tìm thấy ô nhập comment');

    // 3. Type + submit
    await editable.click();
    await this.humanLikeTypingLocator(editable, comment);

    await this.randomDelay(1, 2);
    await page.keyboard.press('Enter');

    await this.randomDelay(2, 3);
  }

  private async generateComment(config: FacebookWorkerConfig): Promise<string> {
    const templates = await this.prisma.template.findMany({
      where: {
        id: { in: config.templateIds },
        isActive: true,
      },
    });

    if (templates.length === 0) {
      throw new Error('No templates available');
    }

    const template = templates[Math.floor(Math.random() * templates.length)];
    return this.applyTemplateVariables(template);
  }

  private applyTemplateVariables(template: Template): string {
    let comment = template.content;

    if (
      template.variables &&
      typeof template.variables === 'object' &&
      template.variables !== null
    ) {
      const vars = template.variables as Record<string, unknown>;
      for (const [key, values] of Object.entries(vars)) {
        if (
          Array.isArray(values) &&
          values.every((v) => typeof v === 'string')
        ) {
          const choices = values;
          const value = choices[Math.floor(Math.random() * choices.length)];
          comment = comment.split(`{{${key}}}`).join(value);
        }
      }
    }

    return comment;
  }
}

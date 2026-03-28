import { Prisma } from '@prisma/client';
import type { Locator, Page } from 'playwright';
import { BrowserService } from '../common/browser/browser.service';
import { PrismaService } from '../common/database/prisma.service';

export interface WorkerResult {
  successCount: number;
  failureCount: number;
  logs: unknown[];
}

export abstract class BaseWorker {
  constructor(
    protected readonly browserService: BrowserService,
    protected readonly prisma: PrismaService,
  ) {}

  abstract run(account: unknown, config: unknown): Promise<WorkerResult>;

  protected async randomDelay(
    minSeconds: number,
    maxSeconds: number,
  ): Promise<void> {
    const min = Math.min(minSeconds, maxSeconds);
    const max = Math.max(minSeconds, maxSeconds);
    const delay =
      Math.floor(Math.random() * (Math.floor(max) - Math.ceil(min) + 1)) +
      Math.ceil(min);
    await new Promise((resolve) => setTimeout(resolve, delay * 1000));
  }

  protected async humanLikeTyping(
    page: Page,
    selector: string,
    text: string,
  ): Promise<void> {
    await page.click(selector);
    await this.randomDelay(0.5, 1.5);
    for (const char of text) {
      await page.type(selector, char, { delay: Math.random() * 150 + 50 });
    }
  }

  protected async humanLikeTypingLocator(
    locator: Locator,
    text: string,
  ): Promise<void> {
    await locator.click();
    await this.randomDelay(0.5, 1.5);
    await locator.pressSequentially(text, {
      delay: Math.floor(Math.random() * 150 + 50),
    });
  }

  protected async humanLikeScroll(page: Page): Promise<void> {
    const scrollAmount = Math.floor(Math.random() * 500) + 300;
    await page.evaluate((amount: number) => {
      window.scrollBy({
        top: amount,
        behavior: 'smooth',
      });
    }, scrollAmount);
    await this.randomDelay(1, 3);
  }

  protected async randomMouseMovement(page: Page): Promise<void> {
    const viewport = page.viewportSize();
    if (!viewport) {
      return;
    }
    const x = Math.floor(Math.random() * viewport.width);
    const y = Math.floor(Math.random() * viewport.height);
    await page.mouse.move(x, y, { steps: Math.floor(Math.random() * 10) + 5 });
  }

  protected async checkForCaptcha(page: Page): Promise<boolean> {
    const captchaSelectors = [
      'iframe[src*="recaptcha"]',
      'iframe[src*="hcaptcha"]',
      '[class*="captcha"]',
      '#captcha',
    ];

    for (const selector of captchaSelectors) {
      const handle = await page.$(selector);
      if (handle) {
        return true;
      }
    }

    return false;
  }

  protected async checkForBan(page: Page): Promise<boolean> {
    const banKeywords = [
      'your account has been temporarily blocked',
      'account restricted',
      'account suspended',
      'violated community standards',
      'tài khoản của bạn đã bị khóa',
      'bị khóa tạm thời',
      'tài khoản bị hạn chế',
      'vi phạm tiêu chuẩn cộng đồng',
    ];

    const pageText = (await page.textContent('body')) ?? '';
    const lower = pageText.toLowerCase();
    const matched = banKeywords.find((keyword) => lower.includes(keyword));

    if (matched) {
      console.warn(`[BaseWorker] Ban detected! Matched keyword: "${matched}"`);
      return true;
    }

    return false;
  }

  protected async checkForCheckpoint(page: Page): Promise<boolean> {
    const checkpointKeywords = [
      'security check',
      'confirm your identity',
      'xác nhận danh tính',
      'kiểm tra bảo mật',
    ];

    const url = page.url().toLowerCase();
    if (url.includes('checkpoint')) {
      return true;
    }

    const pageText = (await page.textContent('body')) ?? '';
    const lower = pageText.toLowerCase();

    // Check if the page is actually asking for a checkpoint, not just mentioning the word
    const matched = checkpointKeywords.find((keyword) =>
      lower.includes(keyword),
    );
    if (matched) {
      // Make sure we are not on the main feed where someone might just post these words
      if (
        url === 'https://www.facebook.com/' ||
        url === 'https://facebook.com/'
      ) {
        // On home page, only consider it a checkpoint if the title suggests it
        // or if there are no typical home page elements
        const title = (await page.title()).toLowerCase();
        if (
          title.includes('facebook') &&
          !title.includes('security') &&
          !title.includes('bảo mật')
        ) {
          console.log(
            `[BaseWorker] Ignored checkpoint keyword "${matched}" on home page`,
          );
          return false;
        }
      }
      console.warn(
        `[BaseWorker] Checkpoint detected! Matched keyword: "${matched}"`,
      );
      return true;
    }

    return false;
  }

  protected async logAction(
    jobId: string,
    action: string,
    success: boolean,
    details?: {
      postUrl?: string;
      postTitle?: string;
      comment?: string;
      result?: Prisma.InputJsonValue;
      error?: string;
    },
  ): Promise<void> {
    await this.prisma.jobLog.create({
      data: {
        jobId,
        action,
        success,
        postUrl: details?.postUrl,
        postTitle: details?.postTitle,
        comment: details?.comment,
        result: details?.result,
        error: details?.error,
      },
    });
  }
}

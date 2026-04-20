import { chromium, errors as playwrightErrors } from "playwright";

export interface CollectOptions {
  /** Overall time budget for page load, in milliseconds. */
  timeoutMs: number;
  /** Optional hook called on every request — used for --verbose output. */
  onRequest?: (url: string) => void;
}

/**
 * Launches a headless Chromium, navigates to `url`, and returns the set of
 * hostnames the browser contacted during the load.
 *
 * A timeout is NOT treated as a failure: whatever was collected up to that
 * point is returned. Real navigation errors (DNS failure, connection
 * refused, etc.) are rethrown so the caller can report them.
 */
export async function collectHosts(
  url: string,
  opts: CollectOptions,
): Promise<Set<string>> {
  const hosts = new Set<string>();
  const browser = await chromium.launch({ headless: true });

  try {
    // A fresh context is like incognito mode — no cached cookies or
    // storage from previous runs, so the host list is reproducible.
    const context = await browser.newContext();
    const page = await context.newPage();

    // Subscribe BEFORE navigating — otherwise we miss the first request.
    page.on("request", (request) => {
      const reqUrl = request.url();
      opts.onRequest?.(reqUrl);

      try {
        const parsed = new URL(reqUrl);
        // Ignore data:, blob:, chrome-extension:, etc. — they have
        // no meaningful hostname for our purposes.
        if (parsed.protocol === "http:" || parsed.protocol === "https:") {
          hosts.add(parsed.hostname);
        }
      } catch {
        // URL that can't be parsed — skip silently.
      }
    });

    try {
      await page.goto(url, {
        waitUntil: "networkidle",
        timeout: opts.timeoutMs,
      });
    } catch (e) {
      // Timeout means the page never went fully quiet, but we still
      // captured everything that was requested up to that point.
      if (!(e instanceof playwrightErrors.TimeoutError)) {
        throw e;
      }
    }
  } finally {
    // Always close the browser, even on error — otherwise the Chromium
    // process would be left running.
    await browser.close();
  }

  return hosts;
}

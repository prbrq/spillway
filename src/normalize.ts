/**
 * Accepts what a user might type ("ozon.ru", "http://ozon.ru",
 * "https://ozon.ru/path") and returns a fully-qualified URL that
 * Playwright can navigate to.
 *
 * If no scheme is provided, "http://" is prepended — not "https://" —
 * so we can observe the initial http→https redirect as part of the trail.
 */
export function normalizeUrl(input: string): string {
  const trimmed = input.trim();
  if (trimmed.length === 0) {
    throw new Error("URL is empty");
  }

  // Detect a scheme like "http://", "https://", "ftp://", etc.
  const hasScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed);
  const candidate = hasScheme ? trimmed : `http://${trimmed}`;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error(`invalid URL: ${input}`);
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error(`unsupported protocol: ${parsed.protocol}`);
  }

  return parsed.toString();
}

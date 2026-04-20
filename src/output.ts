export type OutputFormat = "text" | "json";

/**
 * Formats a set of hosts for printing.
 *
 * - `text`: one host per line, alphabetically sorted — pipe-friendly.
 * - `json`: a JSON array of strings — for programmatic consumers.
 */
export function formatOutput(
  hosts: Set<string>,
  format: OutputFormat,
): string {
  const sorted = [...hosts].sort();
  if (format === "json") {
    return JSON.stringify(sorted);
  }
  return sorted.join("\n");
}

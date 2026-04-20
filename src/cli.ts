#!/usr/bin/env node
import { Command } from "commander";
import { normalizeUrl } from "./normalize.js";
import { collectHosts } from "./collector.js";
import { formatOutput, type OutputFormat } from "./output.js";

const program = new Command();

program
  .name("spillway")
  .description("Discover every domain a website reaches out to")
  .version("0.1.0")
  .argument("<url>", "URL to analyze (e.g. ozon.ru)")
  .option("-t, --timeout <seconds>", "overall timeout in seconds", "20")
  .option("-f, --format <format>", "output format: text or json", "text")
  .option("-v, --verbose", "print each request URL to stderr", false)
  .action(async (urlArg: string, options: {
    timeout: string;
    format: string;
    verbose: boolean;
  }) => {
    // --- Validate --timeout ---
    const timeoutSec = Number(options.timeout);
    if (!Number.isFinite(timeoutSec) || timeoutSec <= 0) {
      console.error("Error: --timeout must be a positive number");
      process.exit(2);
    }

    // --- Validate --format ---
    if (options.format !== "text" && options.format !== "json") {
      console.error(
        `Error: unknown --format "${options.format}" (expected: text, json)`,
      );
      process.exit(2);
    }
    const format = options.format as OutputFormat;

    // --- Normalize URL ---
    let url: string;
    try {
      url = normalizeUrl(urlArg);
    } catch (e) {
      console.error(`Error: ${(e as Error).message}`);
      process.exit(2);
    }

    // --- Collect hosts ---
    try {
      const hosts = await collectHosts(url, {
        timeoutMs: timeoutSec * 1000,
        onRequest: options.verbose
          ? (u: string) => console.error(`-> ${u}`)
          : undefined,
      });
      // Result goes to stdout (pipe-friendly);
      // diagnostics went to stderr above.
      console.log(formatOutput(hosts, format));
    } catch (e) {
      console.error(`Error: ${(e as Error).message}`);
      process.exit(1);
    }
  });

await program.parseAsync();

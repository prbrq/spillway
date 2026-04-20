# spillway

Discover every domain a website reaches out to.

Spillway launches a headless Chromium browser, loads the target page, and records every hostname contacted during the load — first-party CDNs, analytics, ad networks, fonts, tracking pixels, and more.

## Usage

```sh
spillway <url> [options]
```

### Arguments

| Argument | Description |
| --- | --- |
| `<url>` | URL to analyze. A bare domain like `ozon.ru` is accepted — `http://` is prepended automatically so any initial redirect is captured too. |

### Options

| Flag | Default | Description |
| --- | --- | --- |
| `-t, --timeout <seconds>` | `20` | Overall page-load timeout. Hosts collected up to that point are returned — a timeout is not an error. |
| `-f, --format <format>` | `text` | Output format: `text` (one host per line) or `json` (JSON array). |
| `-v, --verbose` | off | Print each request URL to stderr while the page loads. |
| `-V, --version` | | Print version and exit. |
| `-h, --help` | | Print help and exit. |

### Examples

```sh
# Basic usage
spillway example.com

# JSON output — pipe into jq
spillway example.com -f json | jq '.[]'

# Longer timeout with verbose logging
spillway heavy-spa.com -t 45 -v

# Count third-party domains
spillway example.com | grep -v example.com | wc -l
```

Output goes to **stdout**; verbose request logs and errors go to **stderr**, making it safe to pipe.

## Installation

### From source

```sh
git clone https://github.com/your-username/spillway.git
cd spillway
npm install
npm run build
npm link          # makes `spillway` available globally
```

### Requirements

- Node.js 18+
- Chromium is downloaded automatically by Playwright on first install

## How it works

1. Launches a headless Chromium via [Playwright](https://playwright.dev/)
2. Opens the URL in a fresh incognito context (no cached cookies or storage)
3. Intercepts every network request and extracts the hostname
4. Waits for the network to go idle (or until `--timeout` is reached)
5. Prints the collected hostnames, sorted alphabetically

## License

MIT

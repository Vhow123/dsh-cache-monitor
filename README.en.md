# Cache Monitor

[简体中文](./README.md) · [MIT License](./LICENSE)

A DSH / DeepSeekRuntime plugin that adds a persistent sidebar entry for the **current conversation**, showing its cache hit rate and per-request token details.

## Features

- Uses the same sidebar location and interaction style as Usage/Balance.
- Shows only the conversation active in the main window.
- Reports cache reads, cache writes, uncached input, output, and reasoning tokens.
- Expands to per-request turn/step numbers, hit rates, and token breakdowns.
- Refreshes every 8 seconds, with an optional manual refresh.
- Closes on outside click, Escape, or the close button.
- Collapses to an icon in the narrow sidebar.
- English and Chinese UI.

> Values come from the `usage` returned by model requests. Cache hits depend on the provider, model, and prompt-cache implementation; they do not imply a specific billing discount.

## Installation

### From GitHub

In DSH, open **Plugins → Add plugin → Install third-party plugin** and enter:

```text
https://github.com/Vhow123/dsh-cache-monitor
```

Or use the CLI:

```bash
dsh plugin --profile desktop add https://github.com/Vhow123/dsh-cache-monitor
```

Restart DSH when prompted.

### Local development

```bash
dsh plugin --profile desktop add /absolute/path/to/dsh-cache-monitor
```

For linked packages, restart DSH after changing Host or Client code so the latest modules are loaded.

## Usage

1. Open a conversation.
2. Click **Cache Monitor** at the bottom of the left sidebar.
3. Review the current conversation summary and expand it for per-request details.

The latest **500** request details are retained per conversation. Request counts and token totals include the complete history.

## Calculation

```text
Hit rate = cacheReadTokens / (cacheReadTokens + uncachedInputTokens)
```

Output tokens are excluded from the denominator. `uncachedInputTokens` is read from the provider's `usage.inputTokens`; missing cache and reasoning fields are treated as zero.

Streaming updates within the same turn/step replace the previous request instead of being counted twice. A retry clears the preceding request for that step.

## Implementation

- `index.js`: Host projection `cacheMonitor`, reconstructed from the persistent session log.
- `client.js`: React sidebar entry and details popover registered at `sidebar.footer.action`.
- `cordis.patch.yml`: Bundle composition patch.
- `locale/zh.json`, `locale/en.json`: Plugin manager metadata.
- `icon.svg`: Plugin icon.

The plugin reads token usage from the current DSH instance only. It makes no network requests and does not store conversation content.

## Verified environment

DSH `0.2.1-rc.2`: sidebar entry, current-conversation statistics, request details, Escape handling, and narrow-sidebar mode.

## License

[MIT](./LICENSE)

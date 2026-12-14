# TradeCheck · Compare two TradingView backtest CSVs

Changed one Pine Script rule and now the trade count is different? Find the first entry or exit that changed, even when every trade after it has a new number.

**[Download TradeCheck for free](https://github.com/mayank172900/tradingview-csv-check/releases/latest/download/TradeCheck.zip)** · [Inspect the single HTML file](TradeCheck.html) · [Worked example](docs/comparing-backtests.md)

Unzip and open `TradeCheck.html` in a modern desktop browser. The example runs immediately. No account, installation, API key or internet connection required. Your files stay in the tab.

## Try it in under a minute

1. Choose [baseline.csv](examples/baseline.csv) for A. The checker validates each entry and exit.
2. Choose [revised.csv](examples/revised.csv) for B. Both files are included in the download.
3. Look at the long entry on **6 January 2026 at 09:30**. The two earlier entries match. The exit changed in two ways.

| Field | Baseline A | Revised B |
| --- | --- | --- |
| Trade number | 3 | 3 |
| Entry price | 125 | 125 |
| **Exit time** | **10:30** | **10:45** |
| **Exit price** | **128** | **129** |

These numbers are invented to demonstrate the comparison. Try changing the two occurrences of trade number 3 in the revised file to 9. The tool still finds the same exit difference.

## Check your own exports

Use the CSV download from the **Trades** or **List of Trades** tab in each strategy report. The [TradingView export guide](https://www.tradingview.com/support/solutions/43000613680-how-to-export-strategy-data/) covers tab-specific downloads.

- Match the instrument, time frame, chart settings, date range, time zone and currency.
- Use English UTF-8 CSVs up to 5 MB each with matching headers. A full-report Excel workbook will not work.
- Include `Trade #`, `Type`, `Date and time` and a price column such as `Price INR`. Use timestamps like `2026-01-06 09:30`, optionally with seconds.
- Use one entry and one exit per trade number. Work with a copy if you remove open trades.

## What the result means

Within a file, the trade number pairs entry and exit rows regardless of their order. Across files, the key is the entry timestamp and direction. For each matched pair TradeCheck compares entry price, exit time and exit price. It stops at the first difference or ambiguous key. A moved entry can appear as a missing or new trade.

Price text is compared literally, so 125 and 125.00 differ. Quantities, signals, fees and profit fields are ignored. A matching result does not establish equal returns. A difference alone cannot diagnose repainting or tell you which strategy to trade.

## Need a report of all differences?

TradeCheck is a standalone free tool. This project's publisher also sells **[RunDelta on MintLink (₹999, one-time personal use)](https://mintlink.in/m/rundelta-backtest-csv)**. RunDelta lists all compared entries, filters changes, checks supported signal, position size and profit fields, and exports a CSV report. Use the free checker if you only need the first difference.

## Privacy and tests

All processing is local. The file has no external dependencies, analytics or upload endpoint. Following the optional store link opens MintLink. Please use invented rows when reporting a problem and keep real trade records private.

With Node.js 20 or later, run `node --test tests/*.mjs` for the matching and interface logic tests. No package installation is required. The interface tests use a simulated document.

Built with AI assistance. Independent of TradingView. For comparing historical files only.

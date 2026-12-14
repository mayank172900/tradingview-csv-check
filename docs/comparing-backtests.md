# Why did my TradingView backtest change after a Pine Script edit?

Start with the first entry that differs. Comparing final profit alone can hide an early change that affects the entire remaining sequence.

## The trade number trap

Suppose a condition removes the 10:00 entry. A spreadsheet lookup on the trade number would now compare two different trades.

| Entry time | Original trade | Revised trade | What you should check |
| --- | --- | --- | --- |
| 09:30 long | #1 | #1 | Prices and exit time |
| 10:00 short | #2 | — | Was this entry skipped? |
| 11:30 long | #3 | #2 | Prices and exit time |
| 13:00 short | #4 | #3 | Prices and exit time |

The first difference in this synthetic example is the missing short entry. Check the 10:00 bar and the conditions that could open that position. If the position was already open, inspect the preceding exit as well.

## Isolate one difference at a time

1. Save both exports before changing settings. Make sure the chart symbol, interval, time zone, date range, chart type and strategy settings match.
2. In each file, pair the entry and exit rows by trade number. Some exports list the exit first.
3. Match across files by entry timestamp and direction. Look at the earliest mismatch and check for a shifted timestamp before concluding that a trade disappeared.
4. When entries match, compare entry prices, exit times and exit prices. Check size, fees and signals separately if those fields matter.
5. If multiple entries share a timestamp and direction, compare the original rows manually. A forced pairing can manufacture a difference.

[TradeCheck](../README.md) performs the first comparison locally. Its [practice files](../examples) show a case where the entry matches but the exit changes. The guide and practice files are for debugging historical data, not for making a trading decision.

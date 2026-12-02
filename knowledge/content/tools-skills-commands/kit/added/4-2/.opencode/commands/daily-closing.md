---
name: /daily-closing
description: Performs the daily cash closing for a given date
---

# /daily-closing

Usage: `/daily-closing YYYY-MM-DD`

This command performs the daily cash closing for the specified date.

## Steps

1. Load the skill `daily-closing` before you start.

2. Read the date from the command argument (YYYY-MM-DD format).

3. Follow the skill `daily-closing` step by step:
   - Step 1: Call `register_log(date)` to get cash sales, card sales and deposit returns
   - Step 2: Call `cash_count(date)` to get the counted cash
   - Step 3: Calculate expected cash: 100.00 + cash_sales - (deposit_returns × 0.15)
   - Step 4: Calculate difference: counted_cash - expected_cash
   - Step 5: Check if difference is between -2.00 and +2.00 EUR
   - Step 6: Create a note (OK or describe discrepancy)
   - Step 7: Call `write_cashbook(date, cash_sales, card_sales, deposit_refunds, expected_cash, counted_cash, difference, note)`
   - Step 8: Report the result to the owner

Do not skip any step. Always call `cash_count(date)` to read the actual cash count. Always call `write_cashbook(...)` to record the closing.

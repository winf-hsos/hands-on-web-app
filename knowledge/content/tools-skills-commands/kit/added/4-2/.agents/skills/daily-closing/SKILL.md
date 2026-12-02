---
name: daily-closing
description: Daily cash closing procedure for the Lindenhof farm shop
---

# Daily closing of the Lindenhof farm shop

This skill handles the daily cash closing procedure at the self-service till.

## Rules

- Every morning the cash box starts with 100.00 EUR of change.
- Customers pay cash into the box or by card at the self-service till; card payments never reach the box.
- Whoever brings back a glass bottle or jar takes 0.15 EUR of deposit out of the box.
- A difference of up to 2.00 EUR either way is acceptable; anything more must be reported.

## Step-by-step procedure

Follow these steps exactly in this order:

### Step 1: Load the register log

Call the tool `register_log(date)` with the given date (YYYY-MM-DD format). This returns:
- `cash_sales_eur`: cash sales in euros
- `card_sales_eur`: card sales in euros
- `deposit_returns`: number of bottles/jars returned

### Step 2: Load the cash count

Call the tool `cash_count(date)` with the same date (YYYY-MM-DD format). This returns:
- `counted_cash_eur`: the actual cash counted in the box at end of day

### Step 3: Calculate expected cash

Calculate the expected cash in the box using this exact formula:

```
expected_cash_eur = 100.00 + cash_sales_eur - (deposit_returns × 0.15)
```

Where:
- 100.00 is the morning change
- cash_sales_eur is from Step 1
- deposit_returns is from Step 1

### Step 4: Calculate the difference

Calculate the difference:

```
difference_eur = counted_cash_eur - expected_cash_eur
```

Where:
- counted_cash_eur is from Step 2
- expected_cash_eur is from Step 3

### Step 5: Check the tolerance

Check if the difference is acceptable:
- If difference_eur is between -2.00 and +2.00 (inclusive): acceptable
- Otherwise: not acceptable, report to the owner

### Step 6: Create a note

Create a short note:
- If difference is acceptable: "OK" or "within tolerance"
- If difference is not acceptable: describe the discrepancy, e.g. "Short by X EUR" or "Over by X EUR"

### Step 7: Write the cash book entry

Call the tool `write_cashbook(date, cash_sales_eur, card_sales_eur, deposit_refunds_eur, expected_cash_eur, counted_cash_eur, difference_eur, note)` with these arguments:

- `date`: the given date (YYYY-MM-DD)
- `cash_sales_eur`: from Step 1
- `card_sales_eur`: from Step 1
- `deposit_refunds_eur`: deposit_returns from Step 1 × 0.15
- `expected_cash_eur`: from Step 3
- `counted_cash_eur`: from Step 2
- `difference_eur`: from Step 4
- `note`: from Step 6

### Step 8: Report the result

Tell the owner:
- The date
- Cash sales, card sales, deposit refunds
- Expected cash, counted cash, difference
- Whether the difference is acceptable or not
- Confirm that the entry was written to the cash book

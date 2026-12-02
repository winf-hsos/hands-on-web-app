---
name: daily-closing
description: Daily cash closing procedure for the Lindenhof farm shop
---

# Daily closing of the Lindenhof farm shop

This skill handles the daily cash closing procedure at the self-service till.

## Procedure

Every morning the cash box starts with 100 euros of change. Customers pay cash into the box or by card at the self-service till; card payments never reach the box. Whoever brings back a glass bottle or jar takes 15 cents of deposit out of the box.

In the evening I count the box and compare it with what should be in it. A difference of up to two euros either way is fine, anything more I want to hear about. Then the day goes into the cash book.

## Calculation of expected cash

To calculate what should be in the cash box at the end of the day:

1. Start with morning change: 100.00 EUR
2. Add cash sales (from till register log)
3. Subtract deposit refunds: number of returned bottles/jars × 0.15 EUR
4. Expected cash = 100.00 + cash_sales_eur - (deposit_returns × 0.15)

## Cash book entry

When entering a day into the cash book, record:
- Date
- Cash sales (euros)
- Card sales (euros)
- Deposit refunds (euros)
- Expected cash (euros)
- Counted cash (euros)
- Difference (euros)
- Short note

A difference of -2.00 to +2.00 EUR is acceptable without further action.

## Closing report in Typst

After completing the cash book entry, write a clear one-page report of the day as `reports/closing-<date>.typ` in Typst format, with every step and every intermediate result, so that the closing can be checked and turned into a PDF with `typst compile`.

### Report structure

The Typst report should contain:

1. **Header**: Title "Daily Closing Report" with the date
2. **Morning change**: Starting amount (100.00 EUR)
3. **Till register data**: Cash sales, card sales, deposit returns (bottles/jars count)
4. **Calculation steps**:
   - Morning change: 100.00 EUR
   - Plus cash sales: X.XX EUR
   - Minus deposit refunds: Y.YY EUR (Z bottles/jars × 0.15 EUR)
   - Expected cash: E.EE EUR
5. **Cash count**: Counted cash amount
6. **Difference**: Expected minus counted, with assessment (OK if within ±2.00 EUR)
7. **Cash book entry confirmation**: Note that the day was recorded

### Typst template

```typst
#set page(paper: "a4", margin: 2cm)
#set text(font: "Arial", size: 11pt)

= Daily Closing Report
#text(14pt)[Date: <DATE>]

== Morning Change
Starting amount in cash box: *100.00 EUR*

== Till Register Log
- Cash sales: <CASH_SALES> EUR
- Card sales: <CARD_SALES> EUR
- Deposit returns: <DEPOSIT_COUNT> bottles/jars

== Calculation
[
  Morning change:      100.00 EUR \
  Plus cash sales:     <CASH_SALES> EUR \
  Minus deposit refunds: <DEPOSIT_REFUNDS> EUR (<DEPOSIT_COUNT> × 0.15 EUR) \
  ---------------------------------------- \
  *Expected cash:      <EXPECTED_CASH> EUR*
]

== Cash Count
Counted cash in box: *<COUNTED_CASH> EUR*

== Difference
Expected: <EXPECTED_CASH> EUR \
Counted:  <COUNTED_CASH> EUR \
Difference: *<DIFFERENCE> EUR*

<ASSESSMENT>

== Cash Book Entry
Day recorded in cash book with note: "<NOTE>"
```

### Workflow

1. Create the `reports/` directory if it does not exist
2. Gather all data from the closing procedure
3. Write the Typst file to `reports/closing-<YYYY-MM-DD>.typ`
4. Compile to PDF with: `typst compile reports/closing-<YYYY-MM-DD>.typ`

The report provides a complete audit trail of the closing process.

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

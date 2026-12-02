---
description: Work out this week's order and place it once the owner has agreed
agent: shop
---

# /weekly-order

Usage: `/weekly-order [supplier1 supplier2 ...]`

This command works out the weekly order using the skill weekly-order.

## Steps

1. Load the skill `weekly-order` before you start.

2. Read the supplier names from the command arguments ($ARGUMENTS):
   - If supplier names are given: only order from these suppliers
   - If no supplier names are given: order from all suppliers

3. Follow the skill `weekly-order` step by step:
   - Step 1: Calculate the date range (yesterday and 28 days before)
   - Step 2: Call `sales(from_date, to_date)`
   - Step 3: Call `stock()`
   - Step 4: Call `products()`
   - Step 5: Calculate average, target, need and order quantity for each product
   - Step 6: Group products by supplier
   - Step 7: Show the order table to the owner

4. Wait for the owner's explicit agreement before placing any order.

5. After agreement, call `place_order(supplier, items)` once per supplier with the items from the table.

Do not skip any step. Do not place orders without the owner's agreement.

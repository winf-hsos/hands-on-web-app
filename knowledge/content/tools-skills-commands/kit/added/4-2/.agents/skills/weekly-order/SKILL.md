---
name: weekly-order
description: How the Lindenhof farm shop works out its weekly order to the suppliers. Use it whenever an order or restocking is due.
---

# Weekly order

Follow these steps exactly in this order:

## Step 1: Get the date range for sales

Calculate the date range for the last four weeks:
- `to_date`: yesterday's date in YYYY-MM-DD format
- `from_date`: 28 days before yesterday in YYYY-MM-DD format

## Step 2: Load the sales data

Call the tool `sales(from_date, to_date)` with the dates from Step 1. This returns the units sold for each product over the last four weeks.

## Step 3: Load the current stock

Call the tool `stock()`. This returns how many units of each product are on the shelf right now.

## Step 4: Load the product details

Call the tool `products()`. This returns all product details including id, name, unit, price, supplier, pack_size and shelf_life.

## Step 5: Calculate the order for each product

For each product in the products list, calculate in this order:

1. **Average weekly sales**: Take the units sold from Step 2 and divide by 4.
2. **Target stock**: 
   - If shelf_life is 7 days or less (perishable): target = average weekly sales × 1.0
   - Otherwise: target = average weekly sales × 1.5
   - Round the target up to a whole unit.
3. **Need**: need = target stock − current stock (from Step 3)
4. **Order quantity**:
   - If need is zero or less: order 0 units
   - Otherwise: round the need up to the next multiple of pack_size

## Step 6: Group by supplier

Group all products with order quantity > 0 by their supplier. Ignore products from the own farm (supplier is the farm itself).

## Step 7: Show the order table

Present the order as a table for each supplier with these columns: product, average weekly sales, target stock, current stock, order quantity (in units and packs).

## Step 8: Wait for approval

Do NOT call place_order yet. Show the table to the owner and wait for explicit agreement.

## Step 9: Place the orders

After the owner agrees, call `place_order(supplier, items)` once per supplier. The items parameter is a list of dictionaries: `[{"product": "product_id", "quantity": order_quantity}, ...]`.

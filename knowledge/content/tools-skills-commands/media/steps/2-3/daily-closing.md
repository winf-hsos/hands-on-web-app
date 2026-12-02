---
name: /daily-closing
description: Performs the daily cash closing for a given date
---

# /daily-closing

Usage: `/daily-closing YYYY-MM-DD`

Performs the daily closing for the specified date:
1. Retrieves the register log for the day
2. Counts bottles/jars returned
3. Calculates expected cash in the box
4. Compares with actual counted cash
5. Records the day in the cash book

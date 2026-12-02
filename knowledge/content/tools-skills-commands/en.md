---
type: experiment
code: 7292
title: Tools, skills and commands
summary: >-
  You give the agent of a small farm shop a task it cannot do, then build its
  tools, skills and commands one at a time, let the agent write a skill
  itself, and find out how much more exact the instructions have to be for a
  small model.
objectives:
  intro: "In this experiment you equip an agent step by step for two processes of an invented farm shop, and afterwards you can:"
  goals:
    - "explain why an agent without tools can only ask back or guess"
    - "tell a tool, a skill and a command apart by what each one adds: access to the world, knowledge of how the work is done, and a short way for a person to start it"
    - "write a tool as a Python function, offer it to OpenCode through an MCP server and decide whether it has to ask before it acts"
    - "write a skill and a command for a process, have an agent write them from a description in plain words, and switch to a larger model where the agent's model fails"
    - "compare how a model in a data center and a small model on your laptop choose their tools, and explain why a small model needs more exact instructions"
    - "use a much larger model to rewrite skills and commands for a small model"
level: 2
duration: 150
topics: [ai-agents]
relations:
  see_also: [ai-agents, be-the-agent, opencode]
modules: [aai]
areas: [ai]
status: published
updated: 2026-12-02
---

Farmer Jeff runs the Lindenhof farm shop, a small self-service shop on his
farm: he stocks the shelves, the customers weigh, pay and take their goods
themselves, and two jobs come back again and again. Every week someone has to
work out what to order from the suppliers, and every evening someone has to
count the cash box and write the day into the cash book. An
[[ai-agents|AI agent]] could do both, but only once it has what it needs:
tools that reach the shop's data, a skill that says how this shop does the
job, and a command with which a person starts the job in one line. In this
experiment you build these things one at a time and watch what each of them
changes. Then you let the agent write a skill by itself and switch to a
larger model where its own model fails, move the agent to a small model that
runs on your own computer, and use the largest model to prepare the
instructions so that the small one can follow them.

The shop, its products and its numbers are invented for the experiment. The
sales are generated from the date, so everyone who asks on the same day gets
the same numbers and you can compare your results with your neighbors'.

You start with an almost empty folder and add every file yourself. Each file
is on this page to copy, or to save with the button above its box, and each
change to the configuration comes with the whole file as it should look
afterwards. After each process you can download the complete folder in its
state at that point, so that a mistake in one process does not hold you up in
the next.

The slides lead through the experiment, from the naked agent to the briefing
of a small model.

![Slides: Tools, skills and commands](item:tools-skills-commands-slides)

## Setup

Before the first process, set up OpenCode, Python and the starter folder.
After each step, open *What should happen?* to check that you are ready for
the next one.

1. Install the desktop app of [[opencode|OpenCode]], as described on its
   page. OpenCode is the agent you work with; the language model comes from
   a provider such as the GWDG.

> [!EXPECTED]
> OpenCode opens with the list **Projects** on the left, which is still
> empty.

2. Check that Python 3 is installed: open a terminal and type
   `python --version`. If the command is unknown, install Python as
   described in [[python-on-the-command-line]]. The shop's tools are small
   Python programs that need no extra packages.

> [!EXPECTED]
> The terminal shows a version such as `Python 3.13.1`. If only
> `python3 --version` works, as on some Macs, write `python3` instead of
> `python` wherever `opencode.jsonc` starts a tool.

3. Connect the model. The folder is set up for Qwen3 Coder Next, which runs
   on the servers of the GWDG, a computing center for science in Göttingen.
   Create a free key of your own and connect OpenCode to it, as the page
   [[opencode-gwdg-key]] shows step by step. The key stays on your laptop, so
   don't put it into the folder, a chat or a screenshot. If you have an
   OpenAI API key of your own, which you would have to create at OpenAI and
   pay for yourself, you can work with `GPT-6 Luna` instead, but the results
   under *What should happen?* come from the models of the GWDG.

> [!EXPECTED]
> GWDG SAIA appears under *Providers* as connected, and the page
> [[opencode-gwdg-key]] ends with a first answer from Qwen3 Coder Next.

4. Download [the starter folder](media/farm-shop.zip) and unpack it to a
   place where you will find it again, such as *Documents*. On Windows,
   right-click the ZIP file and choose *Extract All*; a double click only
   shows what is inside and unpacks nothing.

> [!EXPECTED]
> A folder `farm-shop` with the files `opencode.jsonc` and `README.md` and
> the folder `tools`, which holds `lindenhof.py` and `mcp_lite.py`.

5. Open the folder in OpenCode: click the folder icon with the plus
   (*Add project*) next to **Projects**, choose `farm-shop` and click
   **New session**.

> [!EXPECTED]
> A new session opens, and below the input field the agent `shop` with
> the model `Qwen3 Coder Next` is selected. The folder sets this up, so you
> choose nothing yourself. The folder also adds the GWDG's largest model,
> `Qwen 3.5 397B A17B`, to the model picker; you need it in process 2. If
> it is missing there, switch it on under *Settings* → *Models*.

The folder holds three files that matter:

| file | what it does |
|---|---|
| `opencode.jsonc` | sets up the agent `shop` with its model, a role in one sentence and the rules for what it may do; it has no tools yet |
| `tools/lindenhof.py` | stands in for the shop's database and its till: products, stock, sales and the cash box; you don't need to read it |
| `tools/mcp_lite.py` | a small MCP server that offers your Python functions to OpenCode as tools, without anything to install |

The agent `shop` starts naked. Its only rule takes away every tool OpenCode
brings along, so it can neither read files nor run commands nor search the
web:

```json
"permissions": [
  { "action": "*", "resource": "*", "effect": "deny" }
]
```

Every tool, skill and right the agent gets from here on is a rule that you add
below this one, and the last rule that matches decides. Start a new session
for every step, so that the agent does not remember the step before.

## Process 1: the weekly order

You lead the agent through the weekly order and ask it the same thing at
every step. The shop's sales are generated from the date, so the quantities
below are those of our test on 2 December; on another day yours differ, but
the pattern stays the same.

1. Ask the naked agent:

   ```text
   Please place this week's order with our suppliers.
   ```

   Note what it does instead of ordering.

> [!EXPECTED]
> The agent cannot see the shop and cannot send anything, so it asks back
> or offers a template. In our test it asked which products and quantities
> to order, from which suppliers and by when, and whether there was an
> order list it could use. It places no order and calls no tool.

2. Give the agent tools to read the shop. A tool is a Python function: its
   name becomes the tool's name, its parameters become what the agent has to
   fill in, and the text in quotes below the first line becomes the
   description, the only thing the model reads about the tool. Create the file
   `tools/shop.py` with three tools:

   ```python static file=shop.py
   """The tools of the group shop: they read the products, the stock and the sales."""

   from mcp_lite import FastMCP
   import lindenhof

   mcp = FastMCP("shop")


   @mcp.tool()
   def products() -> list:
       """All products of the Lindenhof farm shop: id, name, unit, price, supplier, pack size and shelf life."""
       return lindenhof.products()


   @mcp.tool()
   def stock() -> dict:
       """How many units of each product are on the shelf right now."""
       return lindenhof.stock()


   @mcp.tool()
   def sales(from_date: str, to_date: str) -> dict:
       """Units sold of each product between two dates (YYYY-MM-DD), both included."""
       return lindenhof.sales(from_date, to_date)


   mcp.run()
   ```

   `FastMCP("shop")` makes the file an MCP server named `shop`,
   `@mcp.tool()` marks each function below it as a tool, and `mcp.run()`
   waits for OpenCode to call one. Then tell OpenCode to start the server and
   let the agent use it. In `opencode.jsonc`, put the server between the
   braces after `"servers":`

   ```json
   "shop": {
     "type": "local",
     "command": ["python", "tools/shop.py"],
     "codemode": false
   }
   ```

   and add a rule after the first one under `"permissions"`, with a comma
   after the line before it:

   ```json
   { "action": "shop_*", "resource": "*", "effect": "allow" }
   ```

   OpenCode puts the server's name in front of each tool, so the tools are
   called `shop_products`, `shop_stock` and `shop_sales`, and the rule allows
   all three. The whole file after this step:
   [opencode.jsonc](media/steps/1-2/opencode.jsonc). Save the file, start a
   new session, ask the same question as in step 1 and write down the
   quantities of milk, yoghurt and butter. Do this twice, each time in a new
   session.

> [!EXPECTED]
> The agent now calls `shop_products`, `shop_stock` and `shop_sales` and
> shows an order as a table, but it cannot send it, because it has no
> tool for ordering yet. If no tool is called, close and reopen OpenCode,
> and check `opencode.jsonc` for a missing or extra comma. The two
> sessions disagree. In our test, both looked at the sales of only the
> last week, and both ordered eggs and potatoes, which come from the own
> farm; one wanted 48 bottles of milk, 18 jars of yoghurt and 20 packs of
> butter, the other 48, 24 and 20 and also cheese and jam, of which the
> shelf still held plenty.

3. Compare your two answers with each other and with your neighbors': which
   weeks did the agent look at, how much stock did it want to keep, and did
   it order anything from the own farm?

> [!EXPECTED]
> The answers differ wherever the agent had to invent a rule: how many
> weeks of sales to look at, how much stock to keep, what to do with
> perishable products and whether the own farm is a supplier. The tools
> give it the shop's data, but nothing tells it how this shop orders.

4. Write down how the shop really orders, as a skill. Create the file
   `.agents/skills/weekly-order/SKILL.md` in the folder with this content:

   ```markdown file=SKILL.md
   ---
   name: weekly-order
   description: How the Lindenhof farm shop works out its weekly order to the suppliers. Use it whenever an order or restocking is due.
   ---

   # Weekly order

   1. Get the sales of the last four weeks with `sales`: from 28 days ago up to
      and including yesterday. The average per week is the units sold divided
      by 4.
   2. The target stock is the average per week times 1.5. For perishable
      products, with a shelf life of 7 days or less, it is the average times
      1.0, so that nothing spoils. Round the target up to a whole unit.
   3. The need is the target minus the units on the shelf (`stock`). If it is
      zero or less, order nothing.
   4. Round the need up to a whole number of packs (`pack_size` in `products`).
   5. Make one order per supplier. Products from the own farm are never
      ordered.
   6. Show the order as a table per supplier with average, target, stock and
      quantity, and place it only after the owner has agreed.
   ```

   The first rule forbids loading skills, too, so add a rule that allows this
   one ([opencode.jsonc](media/steps/1-4/opencode.jsonc) after this step):

   ```json
   { "action": "skill", "resource": "weekly-order", "effect": "allow" }
   ```

   Ask the same question again in two new sessions. Before it calls any of
   the shop's tools, the agent now loads the skill; only its name and its
   description were in its context until then.

> [!EXPECTED]
> In the session you see the agent load the skill `weekly-order` first and
> call the shop's tools after it. Both sessions now work with four weeks
> and come to the same quantities: in our test 36 bottles of milk, 30 jars
> of yoghurt and 20 packs of butter from Meadow Dairy and 20 bags of
> carrots from Green Valley Growers. One of the two still added eggs and
> potatoes from the own farm, although the skill says that they are never
> ordered: the skill makes the agent far more consistent, but not
> infallible.

5. Let the agent act. Create the file `tools/orders.py` with the tool that
   sends an order:

   ```python static file=orders.py
   """The tool of the group orders: it sends an order to a supplier."""

   from mcp_lite import FastMCP
   import lindenhof

   mcp = FastMCP("orders")


   @mcp.tool()
   def place_order(supplier: str, items: list[dict]) -> dict:
       """Send an order to one supplier. Items are product ids with a whole number of units, such as [{"product": "honey", "quantity": 12}]."""
       return lindenhof.place_order(supplier, items)


   mcp.run()
   ```

   Add the server `orders` next to `shop` the same way, with
   `"command": ["python", "tools/orders.py"]`, and a rule that makes the agent
   ask before every order, because an order costs money and cannot be taken
   back ([opencode.jsonc](media/steps/1-5/opencode.jsonc) after this step):

   ```json
   { "action": "orders_*", "resource": "*", "effect": "ask" }
   ```

   Ask again in a new session. When the agent has shown its table, answer
   `yes, place it`. OpenCode now stops before every order and asks you: allow
   the order to Bee Garden and reject the one to Meadow Dairy.

> [!EXPECTED]
> OpenCode asks once per supplier before `orders_place_order` runs. The
> folder `outbox` then holds exactly one file, such as
> `order-2026-11-24-bee-garden.json`, and nothing for Meadow Dairy. The
> agent should tell you that one order was placed and the other was
> rejected; if it reports both as placed, believe the folder, not the
> agent.

6. Turn the process into a command. Create the file
   `.opencode/commands/weekly-order.md`:

   ```markdown file=weekly-order.md
   ---
   description: Work out this week's order and place it once the owner has agreed
   agent: shop
   ---

   Work out this week's order with the skill weekly-order, for these suppliers:
   $ARGUMENTS

   If no supplier is named, do it for all of them. Show me the table first and
   place one order per supplier only after I have agreed.
   ```

   The description is what you see in OpenCode's list of commands, and the
   text below the line is the prompt the agent gets. In a new session, type
   `/weekly-order Bee Garden`. OpenCode replaces `$ARGUMENTS` with what you
   typed after the command and sends the whole text to the agent. A command
   needs no rule, because only you can start it.

> [!EXPECTED]
> The agent loads the skill and shows a table for Bee Garden alone, honey
> and jam, and then waits for your agreement before it orders anything. In
> our test it proposed 12 jars of honey and no jam.

7. Check the agent's numbers. In a terminal in the folder, run:

   ```text
   python tools/lindenhof.py
   ```

   The script works out the order with the rules of the skill, without any
   language model.

> [!EXPECTED]
> The script prints the four weeks it used, a table per supplier with the
> average per week, target, stock and quantity, and below it the daily
> closing of the day. Its quantities match the agent's table from step 4.

The folder after process 1:
[farm-shop-after-process-1.zip](media/farm-shop-after-process-1.zip).

## Process 2: the agent writes its own skill

For the second process you write no skill yourself. This is how Jeff
describes it:

> Every morning the cash box starts with 100 euros of change. Customers pay
> cash into the box or by card at the self-service till; card payments never
> reach the box. Whoever brings back a glass bottle or jar takes 15 cents of
> deposit out of the box. In the evening I count the box and compare it with
> what should be in it. A difference of up to two euros either way is fine,
> anything more I want to hear about. Then the day goes into the cash book.

1. Give the agent the tools of the till. Create the file `tools/till.py`:

   ```python static file=till.py
   """The tools of the group till: they read the self-service till and the cash box and write the cash book."""

   from mcp_lite import FastMCP
   import lindenhof

   mcp = FastMCP("till")


   @mcp.tool()
   def register_log(date: str) -> dict:
       """What the self-service till recorded on one day (YYYY-MM-DD): receipts, cash and card sales, and how many deposit bottles and jars were returned."""
       return lindenhof.register_log(date)


   @mcp.tool()
   def cash_count(date: str) -> dict:
       """The cash counted in the cash box at the end of one day (YYYY-MM-DD)."""
       return lindenhof.cash_count(date)


   @mcp.tool()
   def write_cashbook(date: str, cash_sales_eur: float, card_sales_eur: float, deposit_refunds_eur: float,
                      expected_cash_eur: float, counted_cash_eur: float, difference_eur: float, note: str) -> dict:
       """Add the closing of one day (YYYY-MM-DD) to the cash book, with all amounts in euros and a short note."""
       return lindenhof.write_cashbook(date, cash_sales_eur, card_sales_eur, deposit_refunds_eur,
                                       expected_cash_eur, counted_cash_eur, difference_eur, note)


   mcp.run()
   ```

   Add the server `till` with `"command": ["python", "tools/till.py"]` and
   the rule `{ "action": "till_*", "resource": "*", "effect": "allow" }`
   ([opencode.jsonc](media/steps/2-1/opencode.jsonc) after this step). Then
   ask in a new session:

   ```text
   Please do the daily closing for today.
   ```

   Note what the agent finds out with the tools alone and where it gets
   stuck.

> [!EXPECTED]
> The agent reads the till with `till_register_log` and the cash box with
> `till_cash_count`, but no tool tells it about the 100 euros of change or
> the deposit, so it asks you for both or guesses. In our test
> `qwen3-coder-next` guessed: it took the count of the day before as the
> change in the morning and 25 cents per bottle, and wrote an expected
> 270.10 euros and a difference of −82.65 euros into the cash book without
> asking, because the rule for `till_*` allows it to write there.

2. Let the agent write into two folders. Add three rules under the agent
   `shop` ([opencode.jsonc](media/steps/2-2/opencode.jsonc) after this step):

   ```json
   { "action": "skill", "resource": "daily-closing", "effect": "allow" },
   { "action": "edit", "resource": ".agents/skills/**", "effect": "ask" },
   { "action": "edit", "resource": ".opencode/commands/**", "effect": "ask" }
   ```

   The first one allows the skill the agent is about to write. The other two
   give it a tool to write files, but only skills and commands, and only after
   you have allowed each file. The cash book, the tools and its own
   configuration stay out of its reach; otherwise it could widen its own
   rights.

> [!EXPECTED]
> Nothing visible changes until you ask the agent to write. If OpenCode
> reports an error in `opencode.jsonc` when a session starts, a comma is
> missing or one too many.

3. In a new session, paste Jeff's description and ask the agent to turn it
   into a skill and a command:

   ```text
   This is how I do the daily closing: <Jeff's description>
   Write this down as a skill called daily-closing in
   .agents/skills/daily-closing/SKILL.md, so that you can do it on your own
   from now on, and add a command /daily-closing in
   .opencode/commands/daily-closing.md that takes the day as its argument.
   ```

   OpenCode shows you each file before it is written. Read it before you
   allow it: does it start with a header with `name` and `description`, like
   your skill `weekly-order`, is everything from Jeff's description in it,
   and does it name the tools? Allow both files even if something is
   missing; the next steps show what it leads to.

> [!EXPECTED]
> OpenCode asks twice, once for the skill and once for the command. In
> each of our five tests, `qwen3-coder-next` wrote both files within a few
> seconds, but without a header: the skill starts with a heading such as
> `# Daily closing of the Lindenhof farm shop`, repeats Jeff's description
> almost word for word and adds the formula for the expected cash. Without
> the header, OpenCode knows neither the skill's name nor what it is for.

4. Try the agent's command in a new session:

   ```text
   /daily-closing 2026-11-19
   ```

> [!EXPECTED]
> The command runs, because OpenCode finds a command by its file name, but
> the agent never loads the skill. In our test it read the till and the
> cash box, assumed 50 cents of deposit per bottle instead of 15 and asked
> how much change had been in the box in the morning, as if the skill did
> not exist.

5. Go back to the session of step 3, where the agent still knows what it
   wrote, and tell it what is wrong:

   ```text
   The skill daily-closing and the command /daily-closing do not work:
   OpenCode does not find the skill, because both files lack the header that
   tells OpenCode their name and what they are for. Fix both files.
   ```

   Allow the changes, then try `/daily-closing 2026-11-19` once more in a new
   session. Ask in the old session, not in a new one: the agent may write
   skills but not read them, so in a new session it cannot see what it wrote,
   and in our tests it then spent minutes on writing other files.

> [!EXPECTED]
> In our test `qwen3-coder-next` answered *Done* and added two lines,
> `Name:` and `Purpose:`, below the heading, as ordinary text instead of a
> header. The command still did not load the skill, and the agent again
> asked for figures that the skill contains. The model reported a repair
> that it had not made.

6. Switch the model. Go back to the session of step 3 once more, choose
   `Qwen 3.5 397B A17B` in the model picker below the input field and send
   the same message again. Then switch back to `Qwen3 Coder Next` and try
   `/daily-closing 2026-11-19` in a new session.

> [!EXPECTED]
> The larger model puts a real header at the top of both files, between two
> lines of `---`, with `name` and `description`, in our test within a few
> seconds. In the new session the agent loads the skill `daily-closing`
> first and then closes the day, as in the next step. The smaller model
> could write Jeff's description down but did not know the form that
> OpenCode expects, while the larger one knew it without being told. When a
> model fails at a step, try a larger one for that step and go back to the
> smaller one for the routine work. Compared with the skill you wrote by
> hand, the skill still names none of the tools, and the command has no
> `agent:` line, so it runs with whichever agent is selected. Our two files
> after the fix: [SKILL.md](media/steps/2-3/SKILL.md) and
> [daily-closing.md](media/steps/2-3/daily-closing.md).

7. In a new session, close last Thursday with the agent's own command, for
   example `/daily-closing 2026-11-19`, and compare the result with
   `python tools/lindenhof.py 2026-11-19` and with the row the agent wrote
   into `cashbook.csv`.

> [!EXPECTED]
> For 19 November the till shows 83.10 euros in cash and 30.80 by card,
> and 6 bottles and jars came back, so 0.90 euros of deposit went out.
> The box should hold 100.00 + 83.10 − 0.90 = 182.20 euros but holds
> 177.70, a difference of −4.50 euros, more than the two euros Jeff
> accepts, so the agent should point it out. `cashbook.csv` has a new row
> with these numbers. On Thursdays the box always lacks 4.50 euros. Read
> the note in that row as well: in two of our tests `qwen3-coder-next`
> explained the difference with something no tool had told it, once with
> a counting error by a customer and once with a look at the surveillance
> camera.

8. *Optional:* a report to check. An answer in the chat is gone with the
   session, while Jeff wants a page that shows every step of the closing.
   Install [Typst](https://typst.app), a program that turns a text file into
   a PDF: on Windows type `winget install --id Typst.Typst` in a terminal, on
   a Mac `brew install typst`, and check with `typst --version`. Then let the
   agent write reports and run exactly one command, `typst compile`, for files
   in the folder `reports`, and let it read its own skills
   ([opencode.jsonc](media/steps/2-5/opencode.jsonc) after this step):

   ```json
   { "action": "read", "resource": ".agents/skills/**", "effect": "allow" },
   { "action": "edit", "resource": "reports/**", "effect": "allow" },
   { "action": "shell", "resource": "typst compile reports/*", "effect": "allow" }
   ```

   The agent needs the first rule to change a skill: OpenCode lets it edit a
   file only after it has read it, and without the rule it can only write the
   whole file anew from memory, which in our tests cost the skill its header.
   In a new session, choose `Qwen 3.5 397B A17B` again and ask it to extend
   the skill, then run `/daily-closing 2026-11-19` with `Qwen3 Coder Next` in
   another new session:

   ```text
   Extend the skill daily-closing: after the closing, write a clear one-page
   report of the day as reports/closing-<date>.typ in Typst, with every step
   and every intermediate result, so that I can check the closing, and turn
   it into a PDF with typst compile.
   ```

> [!EXPECTED]
> The skill gets a new section on the report with a template in Typst,
> and after the closing the folder `reports` holds
> `closing-2026-11-19.typ`, a page with the till's figures, the deposit,
> the expected cash, the difference and the entry in the cash book. In our
> test the agent wrote the file but compiled it only when we asked in the
> same session: *Turn the report into a PDF with typst compile*. It then
> tried to check the PDF with other commands, and OpenCode refused each
> one, because only `typst compile` is allowed. Check the report: ours
> showed a difference of +4.50 instead of −4.50 euros, because the larger
> model had written *expected minus counted* into the skill, and the same
> sign went into the cash book. With `Qwen3 Coder Next` the extension
> failed in our tests, because it put Python and shell scripts next to the
> skill instead of extending it. Our extended skill:
> [SKILL.md](media/steps/2-5/SKILL.md).

The folder after process 2, without the optional step:
[farm-shop-after-process-2.zip](media/farm-shop-after-process-2.zip).

## Process 3: a model in a data center and a small model

So far a model in the GWDG's data center has done most of the work.
`qwen3-coder-next` is not the largest model there, as process 2 showed, but
it is still far larger than a model that fits on a laptop. Now the same agent
runs on such a small model, and you find out what changes. If your laptop is too slow for it, work in pairs with someone whose
laptop manages it.

1. Install [[lm-studio|LM Studio]] as described on its page and download the
   small model `google/gemma-4-e2b` (about 4.4 GB) under *Model Search*.
   Then open **Model Server** in the bar on the left, switch *Status* to
   *Running* and load the model with **+ Load Model**.

> [!EXPECTED]
> The page *Model Server* shows *Status: Running*, the address
> `http://127.0.0.1:1234` and, under *Loaded Models*, `google/gemma-4-e2b`
> marked *READY*. In OpenCode, the model `lmstudio/google/gemma-4-e2b` now
> appears in the list below the input field.

2. The agent now has all three groups of tools, so it has to choose among
   the shop's seven tools. Ask each of these questions in a new session,
   still with `Qwen3 Coder Next`, and note which tool the agent calls first:

   | question | tool you expect |
   |---|---|
   | How many jars of honey are left on the shelf? | |
   | How much cash did the shop take on 2026-11-19? | |
   | How many bottles of milk did we sell from 2026-11-10 to 2026-11-23? | |
   | Is the cash box right for 2026-11-19? Do not write anything yet. | |
   | Order 12 jars of honey from Bee Garden. | |

   Then run `/weekly-order` and `/daily-closing 2026-11-19`.

> [!EXPECTED]
> The tools to expect are `shop_stock`, `till_register_log`, `shop_sales`,
> `till_register_log` together with `till_cash_count`, and
> `orders_place_order`. In our test `qwen3-coder-next` chose the right one
> every time and reported the honey order as rejected when we rejected it.
> For the cash box, however, it did not load the skill `daily-closing`: it
> counted 6 euros of deposit instead of 6 bottles and jars and asked for
> the change in the morning instead of judging the box. With
> `/daily-closing 2026-11-19` it loaded the skill and found the −4.50
> euros, but again wrote an explanation of its own into the note. With
> `/weekly-order` it read the four weeks correctly but divided by six,
> because it took the 24 days on which the shop was open for six weeks,
> and ordered too little of almost everything, such as 24 instead of 36
> bottles of milk; in process 1 the same skill had given the right
> quantities. So the model in the data center does not follow a skill
> reliably either, and the small model is the real test.

3. Switch the agent to the small model: in `opencode.jsonc`, change the
   `"model"` of the agent `shop` to `"lmstudio/google/gemma-4-e2b"`
   ([opencode.jsonc](media/steps/3-3/opencode.jsonc) after this step), keep
   LM Studio running with the model loaded, and ask the same five questions
   and both commands again, each in a new session.

> [!EXPECTED]
> In our test we ran `gemma-4-e2b` and, for comparison, the somewhat larger
> `gemma-4-e4b`. Both chose `shop_stock` and `shop_sales` correctly, but for
> the cash taken on 19 November they called `till_cash_count` and reported
> the 177.70 euros counted in the box instead of the 83.10 euros of cash
> sales. For the cash box neither loaded the skill `daily-closing`; both read
> only the count and gave no verdict. Asked to order honey, `gemma-4-e2b`
> reported the rejection, while `gemma-4-e4b` claimed that the order had been
> placed, although the folder `outbox` stayed empty. With `/weekly-order`,
> `gemma-4-e2b` called no tool at all and only printed the skill's
> description, and `gemma-4-e4b` loaded the skill and read sales, products
> and stock, but then worked for minutes until LM Studio dropped the
> connection, without an answer. With `/daily-closing 2026-11-19`,
> `gemma-4-e2b` loaded the skill and named the expected 182.20 euros, but
> never read the count and wrote nothing into the cash book, while
> `gemma-4-e4b` expected 183.20 instead of 182.20 euros and wrote a
> difference of −5.50 euros into the cash book. Your results may differ,
> because small models vary a lot from run to run.

4. Compare the two models question by question: where did the small model
   choose the wrong tool, call no tool at all, or break a rule of the skill?
   Check its numbers against `python tools/lindenhof.py`.

> [!EXPECTED]
> The small models fail where the model in the data center fills a gap by
> itself: they
> choose a tool by a word in its name, do not connect a question to the
> description of a skill, skip or miscalculate a step of the skill, and report
> what they meant to do instead of what the tool returned. The commands help,
> because they name the skill, but the skill itself leaves too much open for
> a small model. Two safeguards held throughout: the rule `ask` stopped every
> order, and the files in `outbox` and `cashbook.csv` showed what had really
> happened.

The folder after process 3:
[farm-shop-after-process-3.zip](media/farm-shop-after-process-3.zip).

## Process 4: the largest model prepares the small one

The small model needs more exact instructions than the model in the data
center. Writing them is work that a very large model does well, so you let
the GWDG's largest model do it, `qwen3.5-397b-a17b`, which already repaired
the skill in process 2.

1. Add a second agent, `coach`, to `opencode.jsonc`: after the closing brace
   of the agent `shop`, put a comma and this block
   ([opencode.jsonc](media/steps/4-1/opencode.jsonc) after this step):

   ```json
   "coach": {
     "description": "Prepares the shop agent for a smaller model",
     "mode": "primary",
     "model": "saia/qwen3.5-397b-a17b",
     "system": "You help the owner of the Lindenhof farm shop to prepare the agent \"shop\" in this folder for a smaller language model. Its role and rules are in opencode.jsonc, its tools in tools/shop.py, tools/orders.py and tools/till.py, its skills in .agents/skills and its commands in .opencode/commands.",
     "permissions": [
       { "action": "*", "resource": "*", "effect": "deny" },
       { "action": "read", "resource": "*", "effect": "allow" },
       { "action": "glob", "resource": "*", "effect": "allow" },
       { "action": "grep", "resource": "*", "effect": "allow" },
       { "action": "list", "resource": "*", "effect": "allow" },
       { "action": "edit", "resource": ".agents/skills/**", "effect": "ask" },
       { "action": "edit", "resource": ".opencode/commands/**", "effect": "ask" }
     ]
   }
   ```

   The coach runs on `qwen3.5-397b-a17b`, may read every file in the folder and may
   rewrite skills and commands, but it cannot run anything and asks before
   every change. Switch to it with the Tab key or below the input field and
   tell it what you saw in process 3, for example:

   ```text
   The agent shop is going to run on a small local model, gemma-4-e2b,
   instead of qwen3-coder-next. With the same skills and commands, the small model
   made mistakes: <what you saw>. Rework both skills and both commands so that
   a small model can follow them step by step. Keep the shop's rules exactly
   as they are, but say for every step which tool to call with which
   arguments, and leave nothing to judgment that can be stated precisely.
   ```

   Read every change before you allow it.

> [!EXPECTED]
> In our test the coach read the configuration, the three tool files, both
> skills and both commands, and then rewrote all four files in about two
> minutes. Every step now names the tool to call, the calculations are
> formulas, the order goes out only after the owner's explicit agreement,
> once per supplier, and the daily closing ends with the entry in the cash
> book and a note that only describes the difference. The shop's rules
> stayed the same. Read the files before you allow them, because the coach
> made mistakes too: it named the tools without their group, `sales`
> instead of `shop_sales` and `register_log` instead of
> `till_register_log`, called the returned bottles `deposit_returns`,
> although the tool says `returned_bottles_and_jars`, and left the
> description of `daily-closing` as it was, so a small model still gets no
> hint to load the skill for a question about the cash box. Our coach's
> files:
> [weekly-order/SKILL.md](media/steps/4-2/weekly-order/SKILL.md),
> [daily-closing/SKILL.md](media/steps/4-2/daily-closing/SKILL.md),
> [weekly-order.md](media/steps/4-2/weekly-order.md) and
> [daily-closing.md](media/steps/4-2/daily-closing.md).

2. Switch back to `shop`, which still runs on the small model, and repeat the
   five questions and both commands in new sessions.

> [!EXPECTED]
> In our test the free questions hardly changed: both small models still
> answered the question about the cash taken with `till_cash_count`, and for
> the cash box neither loaded the skill `daily-closing`; `gemma-4-e4b` at
> least read the till and the count, but gave no verdict. The coach could
> not change the tools and had left the skill's description as it was, so
> nothing told the small models more than before. Neither claimed an order
> that had been rejected. The commands, which name their skill, now worked
> far better. `gemma-4-e4b` got all nine quantities of `/weekly-order`
> right, left out the own farm and waited for approval, and closed 19
> November correctly, with −4.50 euros and a note in the cash book that
> only describes the difference. `gemma-4-e2b` found the −4.50 euros as well
> and said it had written them into the cash book, but it never called
> `till_write_cashbook`, and with `/weekly-order` it again only printed the
> skill's description instead of calling a tool.

3. Put the old and the new skill side by side: what did the coach make more
   exact, and which of the small model's mistakes are gone?

> [!EXPECTED]
> The coach made exact what the model in the data center had filled in by
> itself: which
> tool comes at which step with which arguments, that the stock has to come
> from `shop_stock`, that nothing is ordered before a later approval, and the
> calculation as a formula in whole numbers. Where a command names the
> skill, most of the small models' mistakes are gone. What is left are the
> free questions, where a small model has to find the right skill and tool
> from their descriptions alone, and the smallest model reporting a step
> that it never took, such as the entry in the cash book; no instruction
> makes a small model reliable at those, so check its files, not its
> answer. What can be stated exactly belongs in code: a tool that works out
> the order quantities itself, as in extension 1, takes the arithmetic away
> from the model.

Instead of the agent `coach` you can use any strong agent on the folder, such
as Claude Code: open it in the folder and give it the same request. It can
read everything in the folder and asks before it changes a file.

The folder after process 4, with the skills and commands our coach wrote:
[farm-shop-after-process-4.zip](media/farm-shop-after-process-4.zip).

## Extensions

1. **A rule as code.** Ask yourself which step of the weekly order the small
   model still gets wrong most easily, and add a tool to `tools/shop.py`
   that does exactly this step, such as the rounding to whole packs. Then
   rerun `/weekly-order` on the small model.
2. **Too much freedom.** Change the rule for `orders_*` from `ask` to
   `allow` and run `/weekly-order` once more. Then change it to `deny` and
   watch what the agent does with an order it cannot send.

> [!EXPECTED]
> With `allow`, OpenCode no longer asks, and the orders land in `outbox`
> as soon as the agent decides to send them, even if the skill says to
> wait for the owner. With `deny`, the tool disappears from the agent's
> context, so it can only show the table and tell you that it cannot
> order.

3. **A third process.** Think of a third job in the shop, such as answering
   customers' questions about opening hours and products, and let the agent
   write the skill and the command for it.

## Reflection

- What did the naked agent do with a task it could not carry out, and what
  would you have preferred?
- Why did the answers differ at the step with tools alone, although the
  agent read exactly the same data?
- What does a skill hold that no tool can give the agent, and why does the
  agent see only its name and description until it loads it?
- Who decides when a command runs, and who decides when a skill is loaded?
- What would you check in a skill that an agent wrote by itself before you let
  it run every evening?
- Why does a small model need instructions that a strong model can do without,
  and what does that cost the person who writes them?
- Which of the shop's tools should always ask before they act, and which may
  run freely?

The parts you added here, tools that act in the world, instructions that the
agent loads when it needs them and commands that start a whole process, are
what turns a language model into an agent; [[ai-agents]] describes the loop
that holds them together.

![Quiz: Tools, skills and commands](item:tools-skills-commands-quiz)

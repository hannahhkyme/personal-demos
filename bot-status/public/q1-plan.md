# Hannah: Q1 2027 plan and big-project bet

## Recommendation in one line
Turn what your Modernization, Code refactor, iOS Engineer and Git Auto Merge bots each learned into one reusable **parity-gated migration bot squad**, prove it on two real migrations, and ship it as a template the field can hand to customers.

## Q1 plan

| When | Focus | Concrete outcome |
|---|---|---|
| Jan wk 1-2 | Close what's open | net48 Steps 2-6 ([COG-1784](https://linear.app/cog-gtm/issue/COG-1784) to [COG-1788](https://linear.app/cog-gtm/issue/COG-1788)) moving; [ClaimCheck PR #10](https://github.com/hannahhkyme/claimcheck-libreoffice/pull/10) landed or closed; iOS parity unblocked with Derek Wu; stale Linear issues closed (COG-863/865/992 are three copies of one bug from Aug, plus COG-864, COG-1606) |
| Jan wk 2 | Oncall launch tie-in (Jan 12) | Re-point David's incident-response workflow (Datadog alert, Jira check, human-gated PR) at Devin Oncall as a demo, since Oncall is the product team's #1 push |
| Jan-Mar | Big bet (below) | Squad template + two proof migrations + numbers |
| Ongoing | Bot ops | Daily standup across the five bots; ACU cost per bot tracked (cost is the top customer worry about bots) |

## Big bet: parity-gated migration bot squad

**What the bots have already seen (the pieces exist, separately):**
- Modernization: sliced a 13-project .NET 4.8.1 MVC monolith into a 6-step path to .NET 8, with a tracker app.
- Code refactor: characterization tests, module decomposition, drift detection and guardrails on ai-patent-analyzer.
- iOS Engineer: parity dashboard comparing iOS vs Android component/flow coverage.
- Git Auto Merge: PR backlog triage, duplicate cleanup and merge review.
- David: alert-to-PR loop with human approval gates.

**The squad:** a Chief of Staff bot over (1) a planner bot that slices the migration, (2) builder sessions per slice, (3) a parity/QA bot that writes characterization tests and records old-vs-new behavior, (4) a review/merge bot that pre-reviews and batches PRs so humans approve, not read 170 PRs. One tracker app shows parity per module.

**Prove it on:** net48 to .NET 8 (yours, already in flight) and one Java migration (Fund Accounting Java 21, led by Patrick Bradley, Planned), so it isn't a one-stack trick.

**Ship:** a template/plugin plus a short playbook; measure ACUs per migrated module, parity pass rate, and human review minutes per PR.

## Does it align with Product? Yes, closely
Evidence from shared Granola notes (not Slack/Notion, see gaps):
- [Weekly Automations Planning, Dec 15](https://notes.granola.ai/d/not_dnw3h1va21tne7) (Walden Yan, Jared Palmer's team): Q1 direction is "invest in bots broadly, with specialized bots (Oncall bot, security bot) as key pillars"; bots should run "a ticket state machine with a visible UI"; account teams need "repeatable plays".
- [Getting Started with Devin Bots, Dec 9](https://notes.granola.ai/d/not_ul8idsx023kpk1) (Toast): the named bot-shaped tasks are migration parity, code health, security remediation, CI maintenance; Toast's migration parity bot with recorded QA was the standout; open pain is reviewing 170-180 bot PRs and ACU budgets.
- [Ulta bots demo + 2027 roadmap, Dec 16](https://notes.granola.ai/d/not_jp12iryhg0shq8): customer has cart and search migrations in 2027; Chief of Staff bot pitched as the entry point for 8-10 bots; architecture-review bot asked for.
- Linear is full of migration demo projects (Java 21, Spring Boot 4, VB6 to .NET 8, Angular, COBOL to Spring Boot), so field demand is already there.

Where it is weaker: Product's loudest Q1 item is Oncall (ARR ~$10M toward $30M, ~5% adoption, launch Jan 12). The squad doesn't serve that directly, which is why the Jan Oncall tie-in is in the plan.

## Gaps (not checked)
- Notion: workspace not authorized; personal Notion needs sign-in.
- Google Drive and Calendar, Slack MCP: need OAuth sign-in.
- Granola is connected as Christian Wencel's account, so only workspace-shared meetings were visible, not your own notes.
- Slack channels visible to me are demo channels; no real Product-team channel.

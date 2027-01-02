---
title: "Who decides what an agent should improve?"
description: "A team can work around an assistant’s blind spot without ever filing a complaint. A study of support threads asks whether the assistant can learn to spot those patterns."
tags: ["rsi", "agents", "evaluation", "memory"]
publishDate: 2027-01-02T03:48:51Z
seriesOrder: 1
---

Imagine a support channel where one person asks an assistant for a report, a second person checks which week the numbers cover, and a third quietly rebuilds the spreadsheet. Each exchange might look successful in isolation. Across the thread, the team has done most of the work it hoped to delegate.

What would have to go into an agent’s evaluation set for that pattern to count as a failure?

Florin Cuconasu, Kwei-Herng Lai and Mohammad Alqudah study this early decision in a self-improvement loop. Their system learns a written rule for deciding which problems an agent could reasonably address. The rule spells out the evidence needed to raise an issue and includes examples on both sides of the boundary.

## Why keep two kinds of memory?

One record follows the group. It links a potential problem to the people who encountered it, the evidence they supplied and whether the issue is still open. A later conversation can strengthen a weak signal from an earlier one.

The other record follows the rule. After reading a batch of conversations, the system proposes changes to the definition. It can look back at the reasoning behind earlier revisions, including ideas it tried and discarded. That history gives the next revision a starting point even if the group has moved on to a different task.

Figure 1 shows the version tested on synthetic conversations. Each proposed rule has to hold its ground on labeled validation data. The internal support channel supplied no such validation set, so the authors let the rule evolve without that check.

## The cost of finding more problems

The authors used 153 support threads for adaptation. Experts marked 17 gaps in 30 later threads for testing. An independent model judged how well the detector’s reports matched the annotations. The team ran the full process three times for each of four detector models.

Tables 1 and 2 give two views of the outcome. On the support threads, mean recall rose from **46.1% to 63.7%**. Mean precision fell from **93.2% to 84.2%**. A reviewer would see more of the issues the experts had identified, alongside more reports that had no match in their list.

Seventeen annotated gaps leave considerable room for one disputed case to matter. And detecting a gap still leaves the work of fixing it.

I’d give two reviewers the same amount of time, one with reports from the original rule and one with reports from the learned rule. Then I’d count how many distinct problems each reviewer could turn into a reproducible test. That would tell me which list to give the agent that writes the next patch.

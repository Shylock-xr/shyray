---
title: "Should a robot remember a recipe or a set of moves?"
description: "Kinex saves successful robot behavior in two forms. A new combination of familiar moves helps distinguish their value."
tags: ["rsi", "agents", "skills", "robotics"]
publishDate: 2026-12-27
seriesOrder: 10
---

Kinex offers two ways to keep a robot’s successful work. Consider a simulated kitchen where the robot has just moved a cup from a shelf to a tray. Tomorrow the job could be identical, or the cup might belong in a cupboard.

## Two futures for one program

In the first version, called Code-as-Policy, the agent turns its solution into a standalone program. The program can perform the task without consulting a language model again.

Code-as-Skill keeps a collection of procedures that a model can call while it decides what to do. A useful procedure might handle picking up a cup, leaving the destination open. The model still has to recognize when the procedure applies and choose what follows.

## The size of the gain depends on the kitchen

On the RoboCasa simulator, the authors report zero-shot success rising from 41% to 82% with Code-as-Skill. On RoboDojo at the highest reasoning effort, the corresponding change was much smaller, from 77.4% to 79.8%. These figures describe separate benchmark settings.

One way to study reuse is to hold back a particular pairing of object and destination during practice. Let the agent encounter both separately. Then ask for the missing combination and inspect which functions it calls.

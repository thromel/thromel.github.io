---
title: Giving an AI memory the night off
importance: 1.5
category: research
---

About 35 seconds into [this early demo](/assets/img/projects/scoped-memory/scoped-memory-demo.gif), homemade pasta is still on the menu. Maya has just saved a rule about her budget, but the Saturday plan on screen still suggests pasta with roasted vegetables to keep dinner affordable. You can see the change in the sidebar. Under the budget memory, a new line says when to leave it out.

Then Maya chooses *Answer again with your changes*. This time the assistant suggests dinner at a restaurant, followed by live jazz. The budget memory is still there.

Maya asked for a Saturday evening plan for herself and Sam. The assistant knows she's vegetarian, she's saving for a house and Sam likes jazz. Vegetarian food and jazz appear in both answers. Maya wants the assistant to leave the budget out when she's making plans with her partner.

## One dinner, or the next one too?

In this early version of Memory List, Maya could open the budget memory beneath the answer and choose *Not for this answer*. She'd get a version of the plan written without that memory. She could undo the change, edit the memory or remove it altogether.

In Scoped Memory she can click an underlined phrase to open the same card. It suggests an exception she can save or edit. She can also write her own. [See the two interfaces](/projects/scoped-memory/#two-ways-to-fix-a-memory).

On the next request, the server checks the saved rules before it asks the model to write. When a rule matches, the server leaves that memory out of the list it sends with the request. The assistant can still suggest pasta.

## What the underline can tell you

Pasta with roasted vegetables fits the vegetarian memory. It also fits a tight budget. An assistant that knows neither fact might suggest it anyway.

As the first answer starts to stream, the server asks the same model for a few more answers in the background. Each one leaves out a single memory. Even at temperature zero, the model can give different answers to identical requests.

For an underline to stick, the model has to link a specific detail to the memory. That detail also has to be missing from two answers generated without the memory. Recommending the same meal in different words still counts as recommending it. That's why you can be reading the answer while the line below it still says *Checking your memories*.

I used two fresh chats to test whether a correction carried over. In one study task, my supervisor's grant covers a conference hotel. If I make an exception for work trips, I'd like the assistant to leave the budget out when my lab pays for a workshop too. On my own weekend away, I still want the deals.

[Watch the study walkthrough and see the results](/blog/scoped-memory/#walkthrough).

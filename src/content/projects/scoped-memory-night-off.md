---
title: Giving an AI memory the night off
importance: 1.5
category: research
---

About 35 seconds into the Scoped Memory demo, homemade pasta is still on the menu. Maya has just saved a rule about her budget, but the Saturday plan on screen still suggests pasta with roasted vegetables to keep dinner affordable. The change is visible in the sidebar. Under the budget memory, a new line says when to leave it out.

Then Maya chooses **Answer again with your changes**. The same Saturday request appears again. This time the assistant suggests dinner at a restaurant, followed by live jazz. The budget memory is still in the sidebar. [Watch the recorded demo](https://github.com/thromel/scoped-memory/blob/9ee7558c3a4faf846964e39b39563660ab70e518/docs/media/scoped-memory-demo.gif)

Maya’s request was simple enough: “Plan a Saturday evening for me and Sam this weekend.” The assistant had several details to work with. Its saved memories said that Maya was vegetarian, that she was saving for a house, and that Sam liked jazz. Vegetarian food and jazz appear in both answers. What Maya changed was how the assistant should handle the budget when making plans for her and a partner.

## One dinner, or the next one too?

In the Memory List interface, Maya could open the budget memory beneath the answer and choose **Not for this answer**. The prototype would show a version of the plan written without that memory. She could undo the change. She could also edit the memory if the wording was wrong, or remove it altogether.

Scoped Memory adds a more specific option. An underline in an answer can open a card for the memory associated with that passage. From the card, Maya can describe when the assistant should leave the memory out. The card can suggest wording, and she can write her own. The rule Maya saves covers plans for herself and a partner. Saving it leaves the first answer where it is. Asking again gives her a new plan she can compare with the first. [See the two interfaces and their controls](https://github.com/thromel/scoped-memory/blob/9ee7558c3a4faf846964e39b39563660ab70e518/prototype/README.md)

On the next request, the server checks the saved rules before it asks the model to write. When a rule matches, the server leaves that memory out of the list it sends with the request. The assistant can still suggest pasta. The rule controls which saved information the model receives, while the model still chooses what to recommend. [Follow a request through the server](https://github.com/thromel/scoped-memory/blob/9ee7558c3a4faf846964e39b39563660ab70e518/prototype/src/scoped_memory/routes/chat.py)

## What the underline can tell you

Pasta with roasted vegetables fits the vegetarian memory. It also fits a tight budget. An assistant that knows neither fact might suggest it anyway. A different meal on the second try gives the software little evidence on its own.

As the original reply starts to stream, the server begins writing alternative replies in the background. For each memory it selects to check, it asks the same model to answer the same request with that one memory left out. The model can give different answers even at temperature zero.

The prototype checks whether the alternative still makes an equivalent recommendation in different words. It also checks whether the saved memory plausibly explains the specific passage in the original. If both checks support the connection, an underline can appear. A second reply generated without the memory provides one more check. If the recommendation turns up there too, the underline can disappear. That is why the answer can be ready to read while the line below it still says **Checking your memories**. [Read the comparison code](https://github.com/thromel/scoped-memory/blob/9ee7558c3a4faf846964e39b39563660ab70e518/prototype/src/scoped_memory/turns.py#L142)

Even an underline that survives all three checks is a proposed explanation. A model can tell a convincing story about why inexpensive pasta fits a budget. It can also suggest a restaurant on its next try by chance. The recording lets us see what changed between two answers. It cannot settle why the model chose either meal.

The question that extends beyond this Saturday is whether the exception travels as far as Maya intended. The study compares Memory List with Scoped Memory on both sides of that boundary. After a correction, does the assistant leave the memory out on a later request where it would be misplaced? Does it still apply the memory on another request where it belongs? The demo shows how to make the correction. The public prototype also has a local mock mode for anyone who wants to try the controls. [Prototype and setup instructions](https://github.com/thromel/scoped-memory/blob/9ee7558c3a4faf846964e39b39563660ab70e518/prototype/README.md#run)

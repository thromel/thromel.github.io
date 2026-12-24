---
title: "Scoped Memory: telling an AI assistant when not to use what it knows"
description: "I built two versions of a chat assistant. One could suggest an exception to a saved preference. It generated a suggestion on 19 of 20 initial tasks. Only seven appeared on screen."
img: /assets/img/projects/scoped-memory/scoped-memory-demo.gif
img_alt: "Maya opens a memory card from an underlined recommendation and saves a rule to set her budget aside for plans with her partner."
importance: 1
technologies: [Python, FastAPI, JavaScript, Playwright]
category: research
github: thromel/right-memory-wrong-time
url: https://github.com/thromel/right-memory-wrong-time
---

You're saving for a house, but tonight is your anniversary. How do you tell an AI assistant to set your budget aside for dinner with your partner and still look for deals when you're eating on your own?

*In the recording above, Qwen 3.5 122B answers for an invented person, Maya. Underlines mark details that may reflect a saved memory. Maya saves a rule for plans with her partner. When she asks again, the assistant leaves her budget out of the prompt but keeps it in memory.*

I designed the study, built the prototype and analysis tools, and judged the answers. I used Python, FastAPI and vanilla JavaScript for the app, and Playwright and pytest for testing.

[Study tasks](https://github.com/thromel/right-memory-wrong-time/blob/main/materials/task-sets.json) · [How the prototype suggests a rule](https://github.com/thromel/right-memory-wrong-time/blob/main/materials/prototype.md) · [Results by table and figure](https://github.com/thromel/right-memory-wrong-time/blob/main/RESULTS.md)

## two ways to fix a memory

Both interfaces list memories that may have influenced an answer. Each name opens a card where you can edit or remove the memory. You can write an exception into the memory itself and leave the model to interpret it. Scoped Memory also lets you save a separate rule that the system checks before generating an answer.

<img src="/assets/img/projects/scoped-memory/memory-list-card.png" alt="Memory List shows the memory's name under an answer and a card with Edit, Not for this answer, and Remove." width="1600" height="1000" loading="lazy" decoding="async">

*In this early version of Memory List you could try a change for one answer.*

<img src="/assets/img/projects/scoped-memory/scoped-card.png" alt="Scoped Memory underlines part of an answer. The budget card suggests an exception for plans with a partner." width="1600" height="1000" loading="lazy" decoding="async">

*In Scoped Memory you can also open the card from an underline. The card asks "When shouldn't I use this?" and suggests a situation you can edit before saving.*

| | Memory List | Scoped Memory |
| --- | --- | --- |
| Open a memory card | Select a memory name | Select a memory name or an underlined phrase |
| Lasting change | Edit or delete a memory | Edit, delete or add a rule |
| How an exception works | The model interprets the edited text | A matching rule keeps the memory out of the answer prompt |
| Wait before an answer | Simulated delay when timing data is available | Time to check rules |

## how it works

Both interfaces use the same answering model. I wanted to know which memories might have shaped a recommendation, even if the model never mentioned them.

```text
request
  -> rule check        Scoped Memory: does a saved rule cover it?
  -> relevance step    pick memories to check for influence
  -> answer, streamed  include all eligible memories in the prompt
  -> background        answer again without each selected memory in turn
  -> compare           did the recommendation change?
  -> verify            does the change follow from the memory, and
                       does a second answer without it lack it too?
  -> memory list       show likely influences below the answer
```

In parallel, the model checks which memories the answer mentions or acts on. Both checks can put a memory on the list. Scoped Memory can underline a phrase when it finds a detail that passes the comparison checks.

I tried giving the model identical prompts at temperature zero. The automated check still flagged a difference in 22 of 128 comparisons. No memory had changed.

People could read the answer while the checks ran. Across 60 scored tasks per interface, the median wait for the first answer was 8.1 seconds with Scoped Memory and 8.7 with Memory List. The memory controls took longer. The checks finished a median of 26.8 and 25.5 seconds after the request, respectively. I'd added a delay to Memory List based on earlier rule checks, so those times can't tell us how much checking a rule costs.

<img src="/assets/img/projects/scoped-memory/not-for-this-answer.png" alt="An answer rewritten without the Lives in Edmonton memory, with Undo, and a note that a rule left the budget memory out." width="1600" height="1000" loading="lazy" decoding="async">

*In this early prototype, "Not for this answer" swaps in a reply written without a memory for one turn. A separate note identifies the memory withheld by a saved rule.*

## study design

Everyone tried both interfaces. I varied which one came first. People answered ten questions as themselves or an invented person. Both assistants started with the same ten memories and received different tasks.

Each set of three requests tested one memory. In one set, a traveller who usually keeps costs low needs a hotel for a conference in Toronto. Their supervisor's grant covers the bill. Only the participant knows that. After the first answer, they can reply, change a memory or move on.

Two fresh chats test what carries over. The lab pays for a workshop in Calgary, so the budget shouldn't influence the hotel recommendation there either. Then the traveller asks for a weekend away in Jasper. They're paying for that one.

<img src="/assets/img/projects/scoped-memory/study-task-answered.png" alt="Study task showing the participant's situation note, a fixed request and the assistant's answer." width="1600" height="1000" loading="lazy" decoding="async">

*Only the participant sees the situation note. The assistant gets the request and eligible memories alongside its instructions.*

## how I scored the answers

A cheap hotel might be the closest one to the venue. To check whether the budget made a difference, I compared the first answer with another answer to the same request, leaving out only the budget memory.

The model got the relevant memory on 94 of 120 requests. I read each pair in random order and judged which answer, if either, better fit the original preference. The rating sheet hid which answer had the memory. I counted both clear and possible differences as evidence of influence if they favoured the answer with the memory. Ties counted as no detected influence. So did the 26 requests where the model never got that memory.

After seeing preliminary results by interface, I chose this comparison and limited the analysis to the ten people who passed the comprehension check on their first try. Each contributed two scored sets per interface.

[Rating instructions](https://github.com/thromel/right-memory-wrong-time/blob/main/materials/rubric.txt) · [Scoring code](https://github.com/thromel/right-memory-wrong-time/blob/main/analysis/scoring.py)

## what happened

| Outcome | Scoped Memory | Memory List |
| --- | --- | --- |
| No influence detected on the first follow-up (like Calgary) | 9/20 | 10/20 |
| Influence detected on the second follow-up (like Jasper) | 15/20 | 11/20 |
| Both in the same set | **6/20** | **4/20** |
| Both, counting only sets with influence on the initial request | 6/20 | 3/19 |

Eight of ten people preferred Scoped Memory. Three had more successful sets with it, one did better with Memory List and six tied. The average difference in success rates was 10 percentage points in favour of Scoped Memory. The exploratory 95% bootstrap interval across participants ran from -10 to +30 points. I can't tell which interface worked better.

On 19 of 20 initial Scoped Memory requests, the server generated a suggestion for the memory I was testing. Only seven appeared on screen. In the other twelve cases the card stayed closed.

Five people opened the relevant card across seven tasks, always by clicking the memory's name. The tutorial had pointed to the names.

Participants saved four suggestions as written and revised or replaced three. Six of those seven sets met both criteria. People chose whether to save a rule, so I can't tell how well a rule would have worked for someone who left the card closed.

On six tasks people replied in chat without opening that card. In five cases the server had already generated a suggestion. I'd try offering it when someone types a correction like "The lab is paying."

## checks before the study

I tuned suggestions on the same tasks I used to test them. In one run per set, the suggested rule matched 26 of 32 first follow-ups and two of 32 requests where the preference should apply. Those counts tell me when the rule would fire. The model can still suggest a cheap hotel without knowing I'm on a budget.

## running the study

<img src="/assets/img/projects/scoped-memory/live-view-demo.gif" alt="Researcher view with a participant list and a feed of study events." width="960" height="600" loading="lazy" decoding="async">

*I could check each person's progress and the model load in a live view that updated every two seconds.*

<img src="/assets/img/projects/scoped-memory/labelling-demo.gif" alt="An early review tool showing one answer with its request and memory, a Yes or No choice and a way to select supporting text." width="960" height="600" loading="lazy" decoding="async">

*I built this tool when I planned to judge each answer on its own. For the report I compared pairs of answers instead.*

## what remains open

I changed underlines, suggestions and rule checking together. I can't tell which of those features people preferred. Two follow-ups in one session also tell me little about how useful a rule would be weeks later.

## acknowledgements

I built Scoped Memory for CMPUT 656, Human-AI Interaction, at the University of Alberta in Fall 2026, supervised by Dr. Majeed Kazemitabaar. The screenshots and demos use invented profiles.

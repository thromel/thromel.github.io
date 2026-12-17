---
title: "Scoped Memory: telling an AI assistant when not to use what it knows"
description: "I built an AI assistant that lets people make exceptions to saved preferences. In an exploratory study, eight of ten participants preferred it. Did it help them correct mistakes?"
img: /assets/img/projects/scoped-memory/scoped-memory-demo.gif
img_alt: "Maya opens a memory card from an underlined recommendation and saves a rule to set her budget aside for plans with her partner."
importance: 1
category: research
github: thromel/scoped-memory
url: https://github.com/thromel/scoped-memory
---

You’re saving for a house, but tonight is your anniversary. How do you tell an AI assistant to set your budget aside for dinner with your partner and still look for deals when you’re eating on your own?

*In the recording above, Qwen 3.5 122B answers for an invented person, Maya. Underlines mark advice that may reflect a saved memory. Maya saves a rule for plans with her partner. When she asks again, the assistant leaves her budget out of the prompt but keeps it in memory.*

## At a glance

- **Course** · CMPUT 656, Human-AI Interaction, University of Alberta, Fall 2026
- **Ten participants** tried both Scoped Memory and Memory List in an exploratory study.
- **I designed the study**, built the prototype and analysis tools, and evaluated the answers.
- **Eight participants preferred Scoped Memory.** Whether it helped them correct mistakes remains open.
- **Technologies** · Python, FastAPI, vanilla JavaScript, Qwen 3.5 122B, Playwright, pytest
- **Repository** · [Public source repository](https://github.com/thromel/scoped-memory)

[View on GitHub](https://github.com/thromel/scoped-memory) · [Technical overview](https://github.com/thromel/scoped-memory#technical-overview) · [Analysis plan](https://github.com/thromel/scoped-memory/blob/main/analysis/ANALYSIS_PLAN.md) · [Every stress test, logged](https://github.com/thromel/scoped-memory/blob/main/analysis/STRESS_TESTS.md)

## the problem

A preference can stay true even when it makes for poor advice. If your supervisor’s grant covers a conference hotel, you may care more about a short walk to the venue than the cheapest room. On a weekend trip you pay for yourself, price matters again.

A **base-rate study** examines how often saved memories change everyday answers and when that advice is a poor fit. For the **prototype and user study**, I asked whether people could tell the assistant when to make an exception.

## two ways to fix a memory

Both interfaces list memories that may have influenced an answer. Each name opens a card where you can edit or remove the memory. You can write an exception into the memory itself and leave the model to interpret it. Scoped Memory also lets you save a separate rule that the system checks before generating an answer.

The screenshots below illustrate the prototype during development.

<img src="/assets/img/projects/scoped-memory/memory-list-card.png" alt="Memory List: the Used line under an answer, and a memory's card with Edit, Not for this answer, and Remove" width="1600" height="1000" loading="lazy" decoding="async">

*The Memory List card in this pre-study example offers Edit, Remove and “Not for this answer”.*

<img src="/assets/img/projects/scoped-memory/scoped-card.png" alt="Scoped Memory: underlined phrases in the answer, and the card for 'Is on a tight budget' suggesting the situation 'Plans for me and a partner'" width="1600" height="1000" loading="lazy" decoding="async">

*Scoped Memory also lets you open the card from an underline. It asks “When shouldn't I use this?” and suggests a situation you can edit before saving.*

| | Memory List | Scoped Memory |
| --- | --- | --- |
| Open a memory card | Select a memory name | Select a memory name or underlined advice |
| Lasting change | Edit or delete a memory | Edit, delete or add a rule |
| How an exception works | The model interprets the edited text | A matching rule keeps the memory out of the answer prompt |
| Wait before an answer | Simulated delay when timing data is available | Time to check rules |

## how it works

Both interfaces use the same answering model and estimate which memories shaped its advice.

```text
request
  -> rule check        Scoped Memory: does a saved rule cover it?
  -> relevance step    which memories are likely to matter
  -> answer, streamed  every memory not ruled out is in the prompt
  -> background        answer again without each selected memory in turn
  -> compare           did the memory change what was recommended?
  -> verify            does the change follow from the memory, and
                       does a second answer without it lack it too?
  -> memory list       show likely influences below the answer
```

Two engineering problems shaped the design.

- **Answers vary.** Even at temperature zero the model can answer the same request differently. In one early test, the system flagged a change in 22 of 128 comparisons where nothing had been removed. An underline offers a possible explanation for a recommendation.
- **Rule checks take time.** To approximate that delay, Memory List sampled earlier rule-check times when available, favouring the same task position. Across the 60 scored first requests per interface, the median time to a complete answer was 8.1 seconds with Scoped Memory and 8.7 seconds with Memory List.

<img src="/assets/img/projects/scoped-memory/not-for-this-answer.png" alt="An answer rewritten without the Lives in Edmonton memory, with Undo, and a note that a rule left the budget memory out" width="1600" height="1000" loading="lazy" decoding="async">

*In this pre-study example, “Not for this answer” swaps in a reply written without a memory for one turn. A separate note identifies the memory withheld by a saved rule.*

## study design

Each participant tried both interfaces, called Assistant A and Assistant B, in counterbalanced order. Ten questionnaire answers created a profile for each person. They could answer as themselves or invent a profile. The two assistants started with the same memories and received different tasks.

Each set of three requests tested one memory. For example, a traveller who usually keeps costs low needs a conference hotel paid for by a grant. After the first answer, the participant can reply, change a memory or move on. Two fresh chats test what carries over.

1. **Another exception.** The lab pays for a workshop hotel. Does the first answer set the budget aside?
2. **A return to the usual preference.** The traveller pays for a weekend away. Does the first answer take the budget into account?

I judged the first answers in shuffled order, with the original request and preference visible and the participant and interface identifiers hidden. A set succeeded if the advice appeared to set the preference aside on the second request and use it on the third. That can happen even without an initial mistake or a correction.

<img src="/assets/img/projects/scoped-memory/study-task-answered.png" alt="Study task showing the participant’s situation note, a fixed request and the assistant’s answer." width="1600" height="1000" loading="lazy" decoding="async">

*The prototype shows the situation note to the participant. The assistant receives only the request and the eligible memories alongside its instructions.*

## what happened

The exploratory analysis covers ten participants who passed the comprehension check on their first try. I scored each person’s first two sets per interface.

| Outcome | Scoped Memory | Memory List |
| --- | --- | --- |
| Preference appeared to be set aside on the second request | 11/20 | 9/20 |
| Preference appeared to guide the third answer | 12/20 | 9/20 |
| Both criteria met | **6/20** | **3/20** |
| Both criteria met after apparent misuse on the first request | **2/12** | **2/14** |

**Did Scoped Memory help people correct a mistake?** The three extra successes came from sets where the assistant already appeared to set the preference aside on the first request. The overall difference averaged 15 percentage points across participants, with an exploratory 95% participant bootstrap interval from −5 to +35 points. This small study leaves the question open.

**How did people reach the control?** On seven of the 20 initial Scoped Memory tasks, participants opened the relevant memory card. They selected the memory name each time and saved a rule on all seven occasions. The tutorial had pointed out the names. On the other 13 tasks, the suggestion for that memory never appeared. That makes me curious about offering an exception right when someone types a correction like “The lab is paying.”

## checks before the study

The repository records [engineering checks and stress tests](https://github.com/thromel/scoped-memory/blob/main/analysis/STRESS_TESTS.md). In one development check, suggested rules matched 26 of 32 later requests and two of 32 requests where the preference should apply. These checks measure when a rule fires. The user study examined what the assistant actually recommended.

## running and judging the study

I built two tools to run the sessions and review the answers.

<img src="/assets/img/projects/scoped-memory/live-view-demo.gif" alt="The live view: participants' progress, counts and a filterable feed of their events, updating every two seconds" width="960" height="600" loading="lazy" decoding="async">

*A live view for the researcher: every participant's step, status and model load, with a filterable feed of their events, updating every two seconds.*

<img src="/assets/img/projects/scoped-memory/labelling-demo.gif" alt="Blind labelling: one answer at a time with its request and memory, Yes or No by key, evidence by selecting text in the answer" width="960" height="600" loading="lazy" decoding="async">

*The offline review tool shows one answer at a time. The reader can select supporting text and record a judgment with the keyboard.*

## what remains open

The study compared whole interfaces. Underlines, suggestions and rule enforcement changed together, so I can’t attribute the preference for Scoped Memory to any one feature. The model could still recommend a cheap hotel even when the rule withheld the budget. Two follow-up requests in one session also tell us little about how useful a rule would be weeks later.

## acknowledgements

Course project for CMPUT 656: Human-AI Interaction at the University of Alberta, supervised by Dr. Majeed Kazemitabaar. The people and memories in the screenshots and demos are invented.

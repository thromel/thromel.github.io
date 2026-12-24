---
title: Formal Verification Guided Schema Generation
description: A CMPUT 664 course project on turning written requirements into database tables. When does it help to give a language model a verifier, and when can a classical algorithm do the job?
importance: 6
technologies: [Qwen, Z3, SQLite]
category: research
github: ferdouszislam/text2schema
---

By Ferdous Zeaul Islam and Tanzim Hossain Romel, University of Alberta.

Imagine a library that owns two copies of the same book. One reader borrows copy A and another borrows copy B. Suppose a database stores which readers borrowed the title in one table and which copies belong to the title in another. Join those tables on the title and both readers appear to have borrowed both copies. The table names sound reasonable and the SQL can run. The design has still lost the fact the library needed to keep.

Could a language model catch a mistake like that if a verifier told it what went wrong? In our CMPUT 664 project, we compared three ways of turning a written specification into database tables. Across 375 specifications and three Qwen configurations, a model with verifier feedback recovered more reference table and column names than a model given one attempt. The closer contest was with a classical algorithm. At 35 billion parameters, the algorithm recovered more names, passed the formal checks more often, and used fewer tokens.

## What the model had to design

We used RSchema, a dataset that pairs a description of what a database should store with a reference SQLite schema. Of its 381 examples, 66 had errors in the reference SQL. Preprocessing left 375 usable pairs. The average description was about 120 words long, with four tables and 21 columns in its reference schema.

Some of the most important information in a description takes the form of a *functional dependency*. In the library example, a copy ID determines a book title. The same copy ID must give the same title wherever it appears. The reverse need not hold, since two copies can share a title. Which direction the model infers matters to every design step that follows.

## Three routes from a description to tables

1. **One-shot generation.** We gave the model the description and asked for SQLite table definitions in a single prompt. This was the simplest way to see how far the model could get on its own.
2. **Generation with Z3 feedback.** The model first extracted attributes, their types, and functional dependencies. It then proposed tables and keys. A verifier used the Z3 solver to check the proposal. If a check failed, the model received the reason and could revise its design. We capped attempts at ten and stopped early when a proposal and its feedback kept repeating.
3. **Bernstein synthesis.** Starting with the same extracted attributes and dependencies as the verifier route, Bernstein’s third normal form (3NF) algorithm constructed the relations. Sharing those inputs let us compare two ways of arranging the tables after the model had interpreted the text.

The verifier checked second and third normal form, which restrict how attributes can depend on keys and on one another. It also checked *dependency preservation*, whether the original rules can be enforced within the individual tables, and *lossless join*, whether putting the tables back together reconstructs the original relation. The library example fails that last check. With two copies of the same title and two different borrowers, the join produces four loans where only two existed.

## Which designs recovered the reference schema?

We ran all three routes with Qwen 3.5 9B, Qwen 3.8 27B, and Qwen 3.5 35B under comparable conditions on the Fir cluster. We paired table names one to one, ignoring case and underscores, then paired column names inside matched tables. For each specification, we divided the matches by the total reference tables or columns and averaged those percentages across specifications. A missing or unreadable SQL result scored zero. We still scored readable SQL when a formal check failed.

<table>
<caption>Mean exact name recovery with Qwen 3.8 27B (report Table 3)</caption>
<thead><tr><th scope="col">Method</th><th scope="col">Tables</th><th scope="col">Columns</th></tr></thead>
<tbody>
<tr><th scope="row">One-shot</th><td>32.88%</td><td>26.20%</td></tr>
<tr><th scope="row">Bernstein</th><td>51.04%</td><td>31.66%</td></tr>
<tr><th scope="row">Z3 feedback</th><td>53.74%</td><td>33.47%</td></tr>
</tbody>
</table>

The 27B configuration gave each method its highest exact scores. For tables, Z3 feedback gained 20.86 percentage points over one-shot generation. Yet its lead over Bernstein was just 2.70 points for tables and 1.81 for columns. At 9B the leads were smaller still. At 35B the ordering reversed. Bernstein recovered 45.16% of table names and 30.45% of column names, compared with 44.21% and 29.03% for Z3 feedback.

## What each method cost

<table>
<caption>Mean cost per specification with Qwen 3.5 35B (report Table 5). Tokens include input and output.</caption>
<thead><tr><th scope="col">Method</th><th scope="col">Tokens</th><th scope="col">Seconds</th></tr></thead>
<tbody>
<tr><th scope="row">One-shot</th><td>622.86</td><td>19.37</td></tr>
<tr><th scope="row">Bernstein</th><td>2,102.05</td><td>28.70</td></tr>
<tr><th scope="row">Z3 feedback</th><td>39,871.04</td><td>96.76</td></tr>
</tbody>
</table>

Bernstein’s total includes the language model’s work to extract the inputs. Even counting that step, it used about 5% of the tokens consumed by the feedback route at 35B. The two routes were close on naming, but far apart on verification. With the same extractions, 349 of 375 Bernstein schemas passed the checks, compared with 130 of 375 for Z3 feedback. In 209 feedback runs the model repeated itself or ran out of attempts. Among the final proposals in those 209 runs, 178 failed the lossless-join check. Those failures help explain why counting familiar table names tells only part of the story.

## What the scores leave open

A valid design can use an unexpected name. In a second analysis of the verifier outputs, we kept exact table matches and used a separate model, GPT-6-Luna, to judge whether remaining names referred to the same concept. For the 27B verifier, mean table recovery rose from 53.74% to 73.18%, and column recovery from 33.47% to 67.86%. Pairing two differently named tables can give their identically named columns credit, too. The generated SQL stayed the same throughout this rescoring.

Our three-way comparison covered one benchmark of small schemas and one model family. The 27B run also used a different Qwen release from the 9B and 35B runs, which limits what we can attribute to model size alone. And a verifier can only check the dependencies it receives. If the model mistakenly decides that a title identifies a unique copy, even a design that passes its checks can misrepresent the library.

For these specifications, Bernstein synthesis was a strong baseline once the model had extracted the dependencies. The choice of method turned on what we measured. At 27B, the feedback method had a modest lead over synthesis on exact names. The comparison measured the whole method, including its extraction and proposal steps, so it cannot tell us how much any single revision contributed. At 35B, synthesis produced many more designs that satisfied the formal rules while using a fraction of the tokens.

## Report, code and background

- [Read the final CMPUT 664 project report (PDF)](https://raw.githubusercontent.com/ferdouszislam/text2schema/518c128202078039d9af524d2a1d5a3be19838de/report/report.pdf)
- [Browse the project code and LaTeX at the report revision](https://github.com/ferdouszislam/text2schema/tree/518c128202078039d9af524d2a1d5a3be19838de)
- [Wang and colleagues’ Text2Schema paper introducing RSchema](https://arxiv.org/abs/2503.23886v2)
- [Philip A. Bernstein’s paper on third normal form synthesis](https://doi.org/10.1145/320493.320489)

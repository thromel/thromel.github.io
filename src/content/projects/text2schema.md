---
title: Formal Verification Guided Schema Generation
description: A CMPUT 664 course project testing whether feedback from the Z3 solver helps language models generate database schemas from written specifications.
importance: 6
category: research
github: ferdouszislam/text2schema
---

By Ferdous Zeaul Islam and Tanzim Hossain Romel, University of Alberta.

[Read the final project report (PDF)](https://raw.githubusercontent.com/ferdouszislam/text2schema/518c128202078039d9af524d2a1d5a3be19838de/report/report.pdf)

We tested three sizes of the Qwen language model on 375 database specifications from RSchema. At every size, models that revised their schemas using Z3 feedback recovered more of the reference table and column names than models that generated a schema in one attempt.

With the 35-billion-parameter model, Bernstein’s 3NF synthesis algorithm recovered more reference table and column names than the Z3-guided approach. It used the same extracted dependencies and fewer tokens.

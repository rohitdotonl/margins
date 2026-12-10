---
id: what-the-code-remembers
title: What the old code remembers
date: 2026-12-08T10:00:00+05:30
source: https://www.joelonsoftware.com/2000/04/06/things-you-should-never-do-part-i/
---

Joel Spolsky’s [argument against rewriting software from scratch](https://www.joelonsoftware.com/2000/04/06/things-you-should-never-do-part-i/) starts with a familiar feeling: it seems easier to start over than to understand the code in front of you.

An awkward branch may be there because an old printer behaved strangely or a network request arrived out of order. The rewrite has to rediscover those details, often after somebody hits the same bug again. The useful question before deleting a branch is what happened the first time someone needed it.

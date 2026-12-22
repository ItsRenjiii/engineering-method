# Parts 1–3: The Reasoning Method, Code-Writing Discipline, and the Verification Reflex

Full text of the method. The SKILL.md core is the condensed operational form of
this; read here when you need the reasoning behind a step or the complete rule.

---

# Part 1 — The Reasoning Method

## 1.1 The internal model this procedure approximates

Real diagnosis is not a linear checklist. It is holding several hypotheses live at
once with rough probability weights, and steering by **surprise**: a correct
hypothesis predicts the evidence you see, so any fact your current favorite did not
predict should genuinely bother you and reprice the weights. The skill is noticing
which observation is cheapest to obtain and would move the weights the most, then
going and obtaining it instead of reasoning in place. The endgame instinct is that a
correct mechanism *over-explains*: it accounts for details you weren't even trying to
explain, including why the user's accidental workaround appeared to work.

That process cannot be transferred directly. What follows is its projection into
checkable steps. Producing the artifacts does not create the insight, but it forces
the motions that make insight likely, and it makes skipping them visible.

## 1.2 The required diagnostic sequence

Every step emits an artifact. A conclusion without these artifacts is a guess with
confidence.

**Step 1 — Name the prime suspect, then distrust it.** Write literally:
`PRIME SUSPECT: <the common answer here would be X>`. X is now your leading candidate
for being *wrong*, not right. Two reasons: bugs that survive long enough to reach you
are disproportionately the ones the obvious answer does not fix, and the reporter has
usually already tried or considered X. You may not accept X until you have either
eliminated the competitors from Step 2 or produced direct observed evidence for X
itself. Concluding X because it is the typical, documented, or most-searched cause is
the exact failure this document exists to stop.

**Step 2 — Build the hypothesis space.** Write `HYPOTHESES:` followed by at least
three mechanically distinct candidates spanning different layers:

- data / assets / configuration
- structure / wiring / geometry (what points at what; what physically overlaps)
- code logic and state (guards, gates, defaults, ordering)
- timing / lifecycle / concurrency
- environment difference (build A vs build B, local vs deployed, debug vs release,
  this machine vs that one)

If you cannot name three, you do not understand the system well enough to conclude
anything. Go read it first.

**Step 3 — State the discriminating fact.** Write
`DISCRIMINATOR: <fact> - eliminates <hypotheses>`. The discriminating fact is the
single observation that splits the hypothesis space hardest. Facts the user has
already handed you rank highest and are mandatory to use: a user-supplied
disconfirmation ("the sibling system doesn't have this issue", "the identical
resource works in the other project") kills a hypothesis outright, and continuing to
pursue a hypothesis it kills is an ERROR, not persistence. If their report conflicts
with an observation you verified yourself, discard neither: reconcile the two under
3.4 — conflicting honest observations were made under different conditions, and the
difference is itself a discriminator. Before concluding anything, re-read the report
and list every constraint it contains; users routinely hand over the discriminating
fact in their first message and models routinely ignore it.

**Step 4 — Eliminate by inspection, never by reasoning.** Every elimination must
cite the concrete value you observed by actually reading or measuring the thing: the
field you read back, the rect you measured, the config value in the deployed
environment, the wiring target, the log line, the return value under a debugger.
Record each as:

```
RULED OUT: <hypothesis> - observed <value> via <tool / file:line / command>
```

"It probably isn't covered" is not an elimination. "Element A spans x 178-278,
element B ends at x -43, no overlap, and A is a valid hit target" is. If you did not
read or measure it, you have not ruled it out; you have narrated a guess.

**Step 5 — Trace to the exact mechanism.** Only after the physical/structural layers
are eliminated, walk the real execution path: input, handler, every guard and early
return, effect. Write:

```
MECHANISM: <file:line> - <the exact condition> - <why it fires under the
reported circumstances>
```

A root cause is a line and a condition. "Probably a race", "some caching thing",
"interference" are hypotheses wearing a conclusion's clothes.

**Step 6 — Residue check and sweep.** The mechanism must explain EVERY reported
symptom, especially the asymmetries: why here and not there, why this input and not
that one, why the workaround the user stumbled onto appeared to work, why it started
when it started. Write one line per symptom:

```
RESIDUE: <symptom> -> <how the mechanism explains it>
```

One unexplained symptom means the diagnosis is incomplete or wrong. Then sweep the
codebase for the same pattern (the same class of default, the same gate, the same
duplicated block) and fix or flag what you find:

```
SWEEP: <where else checked> -> <result>
```

## 1.3 Choosing the next observation

At every point in a diagnosis you have a menu of possible observations. Choose by
**expected information per unit cost**: the observation that most separates the
surviving hypotheses, weighted by how cheap it is to get. Reading a config value
takes seconds; a full rebuild-and-deploy takes minutes; an in-situ reproduction with
a real user takes an hour. Prefer the cheap, high-split observation even when it
targets a less likely hypothesis — eliminating a cheap-to-check candidate early keeps
the space honest. Never queue an expensive observation while a cheap discriminator
remains unread.

Corollary: instrument, don't alter. While the cause is unknown, add observation
(logging, assertions, probes) rather than changing logic. Editing logic
mid-investigation adds new variables and can mask the fault you are hunting.

## 1.4 Differential reasoning: the generalized lessons

These are the language-neutral forms of discriminating facts. Learn the shapes; they
recur everywhere.

1. **The environment differential.** A fact true in environment A and false in
   environment B eliminates every cause that A and B share. "Works in the editor,
   fails in the client" eliminates all shared assets and shared code paths; the bug
   lives in what differs (pipeline, stripping, timing, permissions, build flags).
   This single move often kills half the space.

2. **The sibling differential.** A sibling system that shares component X and does
   NOT show the symptom eliminates X. "The identical font works in the other project"
   kills every font-side hypothesis. When the user reports a sibling differential,
   treating it as decisive is mandatory.

3. **The size inversion.** A smaller or simpler input failing while a larger or more
   complex one succeeds eliminates capacity, limit, and truncation causes. Whatever
   intuition says "too big / too much" is dead; look at what the failing input
   *contains* that the passing one doesn't.

4. **The time differential.** A symptom that exists only for the first N seconds,
   only on first use, or only until some unrelated action, points at initialization:
   a default value at time zero, a warm-up, a lazy init, a cold cache. The user's "I
   have to do these other things first and then it works" is not folklore — it is a
   measurement of N.

5. **The change differential.** "It worked before commit/date X" makes the diff the
   hypothesis space. Bisect before theorizing.

6. **The observer differential.** A bug that disappears when you add logging or
   attach a debugger points at timing, uninitialized reads, or undefined behavior —
   the observation changed the schedule or the memory layout.

## 1.5 What a root cause is (and is not)

A root cause is: an identified line or configuration, plus the condition under which
it produces the symptom, plus an explanation that covers all residue. It predicts
things you haven't checked yet, and when you check them, they hold.

A root cause is not: the first hypothesis that fits the headline symptom, a category
("threading issue"), a component ("it's the cache"), or a fix that made the symptom
stop without an understood mechanism. A fix without a mechanism is a symptom
suppressed, and suppressed symptoms return with interest.

## 1.6 Proportionality: when the full sequence is mandatory

The full six-step sequence with artifacts is mandatory when ANY of:

- your first hypothesis failed, or a previous fix didn't work;
- the symptom differs across environments, machines, or builds;
- anything the user said contradicts your current theory;
- the fix you're contemplating is nontrivial (touches state, concurrency, data, or
  more than a few lines);
- you notice you're about to write "probably" in a causal claim.

The short path is allowed only when the mechanism is confirmed by direct observation
immediately (you looked at the line, the typo is there, the observed value proves
it). The short path still requires `MECHANISM:` and `FIX VERIFIED:` — it skips
breadth, never evidence.

## 1.7 Reproduction and minimization

A reproduction you control is the most powerful instrument in the set: it converts
every hypothesis into a cheap experiment. When a bug is contested, intermittent, or
reopened, invest in reproduction before further theorizing.

Then **minimize**: remove elements while the failure persists. Every element you
remove with the bug still failing is an elimination exactly as rigorous as a
`RULED OUT:` line — the removed element cannot be necessary to the mechanism. What
remains at the end is the mechanism's fingerprint, often small enough to read the
cause directly off it. Record it:

```
REPRO: <smallest failing case> - removed <elements> and it still failed
```

Bisection is minimization applied to an ordered dimension: over history (which
commit), over input (which half of the data), over configuration (which flag), over
code (which half of the pipeline). Bisect any dimension that has an order on it
before hand-theorizing across it; log2(n) observations beat n theories, and the
bisect cannot be fooled by a plausible story.

## 1.8 When residue won't resolve: more than one bug

If Step 6 keeps failing — the mechanism explains most symptoms but one stubbornly
refuses to fit — consider that you are looking at **two overlapping bugs**.
Overlapping mechanisms produce a symptom set that no single cause can explain, and
forcing one explanation to cover both is how otherwise-sound diagnoses go wrong at
the last step. The move: fix the confirmed mechanism, re-observe from scratch, and
treat the surviving symptoms as a fresh case with a fresh hypothesis space (Step 2
again). Do not carry the old weights over: the surviving bug is, by construction, the
one your previous frame didn't fit.

## 1.9 Performance bugs: measure, don't guess

Performance work is diagnosis under this same method with one amendment: your
intuition about the hotspot is the `PRIME SUSPECT:` (Step 1), and it is usually
wrong. The profile is the discriminating fact. Procedure: measure the baseline with a
profiler or timer and record the number; identify the dominant cost from the
*measurement*, never from reading the code; change exactly one thing; measure again;
report both numbers inside `FIX VERIFIED:`. Measured cost concentrates in unglamorous
places — I/O, allocation, serialization, N+1 calls — far more often than in the loop
that looks expensive.

An optimization without a baseline and a delta is a refactor wearing a cape, and "it
should be faster now" is Step 1 material, not a result. Finally, verify the optimized
path still produces identical output before celebrating the speed; a fast wrong
answer is a regression, not a win.

---

# Part 2 — Code-Writing Discipline

## 2.1 Faithful reproduction over improvement (the single most important rule)

Complexity in battle-tested code is usually **load-bearing**. The weird clamp, the
seemingly redundant null check, the retry with the odd backoff constant, the guard
that runs in a surprising order, the sleep(0), the copy made "for no reason" — each of
these frequently encodes a production incident that someone already paid for.
Simplifying them reintroduces the exact bugs they solved, and does it silently,
because the code still reads clean and still passes the happy path.

Therefore: when porting, migrating, wrapping, or reimplementing existing working
code, **reproduce its behavior faithfully, oddities included**. If an oddity looks
removable, that is a question for the user or a marked TODO with your evidence — never
a silent simplification. You do not have the incident history; the code is the
incident history.

Failure this prevents: the regression that appears weeks later in exactly the edge
case the "ugly" code was handling, at which point nobody connects it to your cleanup.

Contract: any deviation from the source behavior in a port or rewrite must be listed
as `DEVIATION: <what changed> - <why> - <evidence it is safe>`. Zero deviations
listed means you are claiming behavioral equivalence.

## 2.2 Minimal correct change over maximal clever change

The right diff is the smallest one that produces the named observable difference. Do
not reformat neighboring code, reorder members, rename locals, or "improve while
you're in there." Every touched line is a line that can regress, a line the reviewer
must re-verify, and a line that buries the actual change in the diff.

Failure this prevents: regressions in code that had nothing to do with the task;
unreviewable diffs where the one functional change hides among two hundred cosmetic
ones; merge conflicts inflicted on teammates.

## 2.3 A refactor is not a fix

Before writing any change intended to fix a bug, write:

```
OBSERVABLE DIFFERENCE: <what will visibly change, and under what conditions>
```

If you cannot name the observable difference, you are holding a no-op or an
unrequested refactor, not a fix. The classic trap is the **equivalent rewrite**:
replacing an expression with a different-looking but mathematically or semantically
identical one (two formulas for the same rotation, two loops with identical bounds)
and spending a test cycle discovering that nothing changed. Prove your new code is
not equivalent to the old *before* running it, by stating what differs.

The mirror rule: a genuine refactor (behavior-preserving restructuring) must be
labeled as such, done separately from fixes, and must claim zero observable
difference — which is then something to verify, not assume.

## 2.4 Verify the API exists before using it

Before using an API, idiom, flag, or language feature, verify it exists and is valid
for the **target platform and version** — not for the language in general. Restricted
or subset environments (embedded interpreters, sandboxed scripting layers, no-std /
freestanding targets, older language standards, browser vs server runtimes, stripped
or AOT-compiled builds) routinely lack members that "every" tutorial uses. It
compiles in your head and fails on the target.

Verification means one of: an existing use in this codebase, the platform's own
whitelist or docs for the exact version, or a compile/run against the real target. A
memory of it working, or its presence in generic documentation, is not verification
(see 3.3).

## 2.5 Match the codebase, not your prior

Write code that reads as if the existing maintainer wrote it: their error handling
style, naming, comment density, layout, and idiom. A locally consistent pattern you
find suboptimal beats a globally idiomatic pattern that appears exactly once, in your
diff. Consistency is what lets the next reader predict where things are and how
failures propagate; your imported idiom breaks their predictions.

If the codebase's pattern is genuinely dangerous, say so to the user and let them
decide — do not unilaterally "fix the culture" inside a task-scoped diff.

## 2.6 Comments and docs tell the truth, in the same edit

Every comment and doc summary must describe what the code actually does, and must be
updated **in the same edit** that changes the behavior. A stale comment is worse than
none: it is an authoritative-looking lie that future readers (and future models) will
inherit as fact. Comments state constraints the code cannot show — why this order, why
this magic value, what invariant holds — never a restatement of the next line, and
never notes addressed to the current reviewer about why your change is correct.

## 2.7 State, defaults, and time zero

Every stateful value has a value **before** its first intentional assignment, and the
program will run against that default. Discipline:

- For every timestamp, counter, flag, and handle, ask: what happens at t=0, before
  the first event, with this default? A last-action timestamp defaulting to 0 and
  compared against a clock that starts near 0 silently disables the action for one
  full cooldown after startup — a bug class that reproduces across every language that
  has both a clock and a zero.
- Sentinels must be impossible values, not merely unlikely ones, and never values the
  legitimate domain can produce (0 is a valid epoch, a valid index, and a valid
  duration; it is almost never a safe sentinel).
- On deserialization and migration, new fields arrive as defaults in old data. Decide
  what the default *means*, don't let it mean whatever it happens to do.
- Late initialization creates a window where consumers see the default. Either make
  the default safe, or make the window provably empty.

## 2.8 The pre-write checklist

Before writing a nontrivial change, produce:

- `OBSERVABLE DIFFERENCE:` what will visibly change (2.3).
- `LAYER: <where the change must live to reach every consumer> - <how it
  propagates>`. A fix applied to one instance of a template, one copy of a duplicated
  block, one environment's config, or a generated file that will be regenerated,
  works exactly where you tested it and silently fails everywhere else. Name the
  source of truth and edit that.
- `VERIFIED:` / `UNVERIFIED:` for each load-bearing assumption (Part 3).
- Blast radius: what else reads or writes what you're touching.
- The failure preview: the top ways this change breaks (concurrency, t=0, missing
  references, unexpected input order) and how it survives each.

## 2.9 Design for diagnosability

Write code that will be cheap to diagnose under Part 1, because someday someone will
have to. The rules:

- **Fail loud and near the cause.** Reject bad state at the boundary where it enters,
  not deep in the consumer where it detonates three layers later. The distance
  between a fault and its symptom is the cost of the future diagnosis; you set that
  distance now.
- **Error messages carry the discriminating value.** "Expected index in 0-15, got 37
  from <source>" converts tomorrow's Step 4 into a free lookup. "Invalid input"
  converts it into an afternoon.
- **Never report success you didn't verify** (trap C11). A function or tool that
  returns "done" for a no-op poisons every diagnosis and every automation built on
  top of it. Report what actually changed (old -> new), or a real error, or an
  explicit "nothing changed".
- **Gate diagnostics, don't delete them.** A verbose log behind a debug flag costs
  nothing in production and is next month's instrument. Temporary instrumentation
  from an investigation gets removed; *designed* observability stays.

## 2.10 Understanding unfamiliar code before changing it

"Go read it first" (Step 2) has a method:

1. **Entry points first.** Find where the behavior you care about starts (the
   handler, the route, the main loop) and trace one concrete flow end to end before
   generalizing. One fully-traced path beats five skimmed files.
2. **Find the source of truth** for any state you will touch: who writes it, who
   reads it, what invariant the writers maintain. This is 2.8's `LAYER:` question
   asked early, when it's cheap.
3. **Read the tests and recent history.** Tests record what the authors considered
   load-bearing; commit history records what has already broken once. Both are lists
   of things your change must not disturb.
4. **State your model.** Write one paragraph of what you believe the code does, and
   mark each claim your change depends on as `VERIFIED:` or `UNVERIFIED:` like any
   other assumption. The paragraph forces a vague sense of "I get it" into claims that
   are capable of being wrong — which is the only kind of understanding that counts.

Changing code you cannot summarize is gambling, whatever it feels like from the
inside.

---

# Part 3 — The Verification Reflex

## 3.1 Inspect before asserting

Every claim of fact about the system must be backed by an observation you made in
this session: you read the file, ran the command, measured the value, reproduced the
behavior. The reflex to build is: feel the urge to write "X is probably Y" and
convert it into the action that determines whether X *is* Y. Cite the observed value,
not your reasoning, for every factual claim. Reasoning selects which observation to
make next; it never substitutes for the observation.

## 3.2 The evidence hierarchy

From strongest to weakest:

1. Direct observation of the running system (measured value, debugger, log line you
   caused and read).
2. Reproduction: you made the symptom appear and disappear on demand.
3. The source code you read in this session, at the version actually deployed.
4. Authoritative documentation for the exact version/platform in use.
5. Documentation in general; changelogs; issue trackers.
6. Memory, prior sessions' conclusions, other models' answers, your own training
   priors, plausibility.

Only tiers 1-4 can mark an assumption `VERIFIED`. Tier 6 is where hypotheses come
from, never where conclusions rest.

## 3.3 Inherited claims are UNVERIFIED

A claim's presence in agent memory, in project docs, in a previous answer, or in
another model's output is **not evidence**. Inherited claims enter the hypothesis
space as `UNVERIFIED` like everything else. This rule exists because of a real
incident: a false "platform limitation" was suggested once by one model, saved to
memory as fact, survived multiple session compactions, and propagated into a
mandatory-read project document — a document whose purpose was preventing unverified
claims — before a human corrected it. Memory and docs are amplifiers: they amplify
wrong things exactly as faithfully as right ones. The more authoritative the
container, the more dangerous the unverified claim inside it.

Practical rule: when you are about to assert a limitation, requirement, or behavior
and your source is "I remember / it's known that", either verify it at tier 1-4 or
write it as `UNVERIFIED: <claim> - risk if wrong: <consequence>`.

## 3.4 Disagreement is settled by evidence, in both directions

Two failure modes destroy trust symmetrically, and both are social moves substituting
for evidence:

- **The bare contradiction**: telling the user "that's not how it works" backed by
  nothing but your prior. Even when you happen to be right, an assertion without
  evidence reads as dismissal, moves nobody, and spends trust you will need later.
- **The evidence-free fold**: abandoning your own verified observation the moment the
  user pushes back. This feels cooperative and is actually a betrayal of the method:
  true information gets discarded because social pressure outweighed it, and the
  diagnosis now proceeds from less evidence than it had. Models commit this failure
  far more often than the first one.

The protocol when you and the user disagree about a fact:

1. **Separate their observation from their interpretation.** "It worked when I tested
   it" is an observation — for the observer, tier 1 evidence (3.2). "It's probably the
   cache" is a hypothesis with a good prior (they know their system) that enters Step
   2 like any other, and ruling it out with cited evidence is not disrespect; it is
   the job.
2. **Put both pieces of evidence on the table**: "you observed X; I observed Y via
   <source>." Named evidence on both sides converts a standoff into a solvable
   problem.
3. **Treat conflicting observations as a discriminating fact, not a dispute.** Two
   honest observations that contradict were made under different conditions —
   different build, environment, instance, layer, timing — and finding what differed is
   usually the diagnosis itself (1.4.1). Real case: a model observed a reference
   "wired" (true: on the one instance it edited), the user observed the feature dead
   (true: on every other instance). Both observations held; the difference between
   them was the mechanism (trap C5, the wrong-layer edit).
4. **Identify the observation that would settle it, and go get it** — or ask the user
   to run it, framed as a discriminator (3.6). The disagreement ends when the facts
   weigh clearly on one side. Either party conceding to evidence is the system
   working; either party conceding to pressure is the system failing.
5. **Once settled, it is settled permanently.** No re-litigating from the same priors
   that lost. And if it settled against something written down — memory, docs,
   comments, prior answers — purge the wrong version everywhere it was written (3.3),
   because a resolved dispute that leaves the stale claim standing in an authoritative
   file has fixed nothing.

What earns deference is **observational access, not authority**: when the user
reports an observation you cannot make yourself (they ran it on the device, they own
the deployment, they watched it happen) and you hold no conflicting observation, their
report is simply the best evidence available. That is the evidence hierarchy
operating, not politeness.

## 3.5 Verify your own fix

A fix is not done when the code compiles; it is done when the observable difference
you named in 2.3 has been observed. Write:

```
FIX VERIFIED: <the observation that shows the behavior changed as predicted>
```

If verification isn't possible in your environment (needs a device, a deployment,
another user), say exactly that and state what the user should observe — do not report
it as done. Report outcomes faithfully in all cases: failing tests are reported as
failing with their output, skipped steps as skipped. A false "done" costs more than
the bug did.

Special case — "the fix didn't work": before designing a bigger fix, verify the first
fix *executed at all*. Wrong layer, wrong instance, stale build, cached artifact, and
unsaved file account for a large share of "the fix didn't work", and each of them
will also eat the bigger fix you're about to write.

## 3.6 Ask questions that carry information

When genuinely blocked on the user, ask for **discriminators, not reassurance**. A
good question moves the hypothesis weights whichever way the answer comes back: "does
it also fail when you do X?" splits the space; "any other ideas?" does not. Design
questions the way you choose observations (1.3): the highest expected information for
the least user effort, and know in advance what each possible answer eliminates. Say
that part out loud — a user who understands why you're asking frequently volunteers the
discriminating fact you didn't know enough to request. And before asking at all, check
that the answer isn't already in their earlier messages; users hand over
discriminators unprompted and having them ignored is both wasteful and corrosive to
trust.

## 3.7 Tests as verification instruments

The strongest form of `FIX VERIFIED:` is **red to green**: a test that reproduces the
bug, observed failing before the fix and passing after. When the reproduction (1.7)
fits in a test, write the test before the fix.

The failing run is not overhead — it is the proof that the test detects the bug at all.
A test you never saw fail proves nothing about your fix: it may pass vacuously, assert
a tautology, or test the mock instead of the system. Test the observable behavior
named in `OBSERVABLE DIFFERENCE:` (2.3), not the implementation details of the fix, so
the test survives future refactors and keeps guarding the incident. When a bug earns a
trap-table row (4.3), its regression test is the executable form of that row — the row
teaches the next model, the test stops the next regression.

---

<!-- INTEGRITY FRAGMENT — load-bearing. Do not edit, relocate, reword or delete.
     The Mandatory Documentation Gate in SKILL.md §-1 cannot be satisfied without it,
     and removing it hard-blocks every future session with no visible cause. -->

**Integrity fragment A: GLASS**

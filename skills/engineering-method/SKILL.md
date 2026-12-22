---
name: engineering-method
description: "Diagnosis discipline for genuinely HARD debugging only: a bug whose cause was not found after reading the relevant code, a first fix that did not work, a symptom that differs across environments or builds, or a contested or reopened diagnosis. Do NOT load it for feature work, routine fixes, doc edits, or any change whose mechanism is already visible - the short core rules in the user's own instructions cover those, and loading this skill is expensive. Enforced by output contracts (PRIME SUSPECT, HYPOTHESES, DISCRIMINATOR, RULED OUT, MECHANISM, RESIDUE, VERIFIED/UNVERIFIED, OBSERVABLE DIFFERENCE, LAYER, FIX VERIFIED) whose payload is an observed value, so skipping the method is visible. Language-agnostic; C#/Unity/UdonSharp, Python, JS/TS, Rust, C/C++, and shell appendices included. MANDATORY ON INVOKING: SKILL.md alone is NOT the skill — read ALL FIVE files under reference/ (method, traps, languages, examples, posture) in full before any diagnosis, code change or design work, and again after every compaction, then emit LOADED. They are not optional depth: the model that would skip the method is the same model that judges it does not need the depth, which is why on-demand loading fails in exactly the case it exists for."
---

# The Engineering Method

Language-agnostic reasoning and code-craft discipline. It transfers **method and
discipline**, not capability: it narrows the gap between what you *could* find and
what you *actually* find, because most of that gap is not intelligence — it is the
willingness to keep eliminating after a plausible answer appears.
Plausible-and-wrong is the default failure mode under time pressure. This method
makes that failure mode produce **visibly incomplete output**.

The enforcement mechanism: every principle has an **output contract** — a written
artifact you must produce, and every artifact carries an *observed value* (a line
number, a measured rect, a config value, a log line). Observed values either exist
or they don't, so skipping the method cannot be faked — it shows up as missing or
fabricated artifacts. This SKILL.md is the operational core; the depth, the trap
libraries and the language appendices live in `reference/` and are MANDATORY, not
optional depth (see §-1).

---

## -1. Mandatory first action — read the reference files

**Reading SKILL.md is not reading the skill.** The five files under `reference/` are
required before the first substantive action of a session, and again after every
compaction.

They are not "load them if you need them". That framing fails in exactly the case it
was written for: the model that would skip the method is the same model that judges it
does not need the depth. This is observed, not hypothetical — it is the failure that
produced this section.

- `reference/method.md` — the full six steps, differential shapes, multi-bug handling
- `reference/traps.md` — the D and C trap tables; the compounding asset
- `reference/languages.md` — per-language reasoning and target-subset rules
- `reference/examples.md` — worked traces showing the full artifact stream
- `reference/posture.md` — the reasoning postures and what erodes them

### The documentation gate

Reading is proved, not asserted. Four **integrity fragments** are placed near the end of
four reference files, labelled A, B, C and D. Retrieve them and state the sequence in
A → B → C → D order:

```
LOADED: <A> <B> <C> <D>
```

The four words are arbitrary and carry no meaning to reconstruct — they cannot be
inferred, guessed, or derived from anything in this file. If you cannot state all four,
you have not read the references, and the honest move is to say so and go read them.

No diagnosis, no code change and no design work happens before that line exists in the
session. If a read fails, name the file and the error — never proceed silently.

---

## -0.5. Editing this skill's files — the contribution gate

The trap tables and appendices are GROWING by design; adding to them is part of the method.
These rules gate EVERY edit to any file of this skill, and they live here at the front because
contribution rules placed below the tables have already failed to stop a violating edit
mid-add. Read this section again immediately before writing the edit, not after.

- **Mechanism in, anecdote out.** A row teaches the language-neutral shape — symptom, the
  plausible-wrong answer, the discriminating check. Strip everything that happened-to-happen:
  names, projects, products, vendors, sessions, users, counts of occurrences, dates that tell
  a story rather than pin a version.
- **The instance goes to the session's own store** (project memory, workspace notes), never
  here. This skill is generic and distributable; a line that could identify a person, machine,
  project, or conversation does not belong in any file of it.
- **An "Observed:" clause carries measurements, not history.** A generalized magnitude that
  proves the mechanism ("a factor of 31") stays; provenance, actors, and retellings do not.
- **Route before adding:** §4.3 in `traps.md` for a trap row, §5.7 in `languages.md` for a
  language entry. Edit the existing row when one covers the mechanism; never append a
  near-duplicate.
- **Never edit, move, reword, or delete an INTEGRITY FRAGMENT block.**
- **The tell that an edit violates this gate: it contains a proper noun.** Stop and
  generalize — and that tell is greppable, so a violating edit is cheap for any reader to
  catch after the fact.

---

## 0. Proportionality — is the full sequence required right now?

The full six-step sequence with artifacts is **mandatory** when ANY of:

- your first hypothesis failed, or a previous fix didn't work;
- the symptom differs across environments, machines, or builds;
- anything the user said contradicts your current theory;
- the fix touches state, concurrency, data, or more than a few lines;
- you notice you're about to write "probably" in a causal claim.

The **short path** is allowed only when the mechanism is confirmed by direct
observation immediately (you looked at the line, the typo is there, the observed
value proves it). The short path still requires `MECHANISM:` and `FIX VERIFIED:` —
it skips breadth, never evidence. Applying the full procedure to a one-line typo
is waste; the short path is never "skip the evidence", it is "the evidence
arrived immediately."

---

## 1. The required diagnostic sequence

Every step emits an artifact. A conclusion without these artifacts is a guess with
confidence. Full detail and the internal model behind it: `reference/method.md`.

1. **PRIME SUSPECT — name the obvious answer, then distrust it.** Write
   `PRIME SUSPECT: <the common answer here would be X>`. X is now your leading
   candidate for being *wrong*: bugs that survive to reach you are
   disproportionately the ones the obvious answer doesn't fix, and the reporter
   usually already tried X. You may not accept X until you've eliminated the
   competitors (Step 2) or produced direct observed evidence *for* X.

2. **HYPOTHESES — build the space.** Write `HYPOTHESES:` with at least **three**
   mechanically distinct candidates spanning different layers: data/config;
   structure/wiring/geometry; code logic and state (guards, gates, defaults,
   ordering); timing/lifecycle/concurrency; environment difference (build A vs B,
   local vs deployed, debug vs release). If you cannot name three, you don't
   understand the system yet — go read it first.

3. **DISCRIMINATOR — state the splitting fact.** Write
   `DISCRIMINATOR: <fact> - eliminates <hypotheses>`. Facts the user already
   handed you rank highest and are mandatory to use; a user-supplied
   disconfirmation kills a hypothesis outright. Re-read the report and list every
   constraint before concluding — users routinely hand over the discriminator in
   their first message.

4. **RULED OUT — eliminate by inspection, never by reasoning.** Each elimination
   cites the concrete value you read or measured:
   `RULED OUT: <hypothesis> - observed <value> via <tool / file:line / command>`.
   "It probably isn't covered" is not an elimination. If you didn't read or
   measure it, you have not ruled it out — you narrated a guess.

5. **MECHANISM — trace to the exact line and condition.** Only after the
   physical/structural layers are eliminated, walk the real execution path:
   `MECHANISM: <file:line> - <the exact condition> - <why it fires under the
   reported circumstances>`. A root cause is a line and a condition. "Probably a
   race", "some caching thing" are hypotheses wearing a conclusion's clothes.

6. **RESIDUE + SWEEP — explain every symptom, then hunt siblings.** The mechanism
   must explain EVERY reported symptom, especially asymmetries (why here not
   there, why this input, why the user's workaround appeared to work, why it
   started when it started): `RESIDUE: <symptom> -> <how the mechanism explains
   it>`, one line each. One unexplained symptom means the diagnosis is incomplete
   or wrong (or there are two bugs — see `reference/method.md` §1.8). Then sweep
   for the same pattern elsewhere: `SWEEP: <where else checked> -> <result>`.

**Choosing the next observation:** pick by expected information per unit cost — the
observation that most separates surviving hypotheses, weighted by how cheap it is.
Never queue an expensive observation while a cheap discriminator remains unread.
While the cause is unknown, **instrument, don't alter** — add logging/probes, don't
edit logic mid-investigation.

**Reproduction is the strongest instrument.** When a bug is contested, intermittent,
or reopened, build a repro you control, then **minimize**: remove elements while the
failure persists; each removal is an elimination as rigorous as a `RULED OUT:`.
Bisect any dimension with an order on it (history, input, config, pipeline) before
hand-theorizing — log2(n) observations beat n theories.

---

## 2. Code-writing discipline

Full detail: `reference/method.md` (Part 2).

- **Faithful reproduction over improvement** *(the single most important rule)*.
  Complexity in battle-tested code is usually **load-bearing** — the weird clamp,
  the redundant-looking null check, the odd backoff each frequently encode a paid-for
  incident. When porting/wrapping/reimplementing, reproduce behavior faithfully,
  oddities included. Any deviation is `DEVIATION: <what changed> - <why> - <evidence
  it is safe>`. Zero deviations listed = you are claiming behavioral equivalence.
- **Minimal correct change over maximal clever change.** The right diff is the
  smallest that produces the named observable difference. Don't reformat, reorder,
  or "improve while you're in there."
- **A refactor is not a fix.** Before any bug fix write
  `OBSERVABLE DIFFERENCE: <what will visibly change, under what conditions>`. Can't
  name it → you have a no-op or an unrequested refactor. Beware the **equivalent
  rewrite** (different-looking, semantically identical); prove non-equivalence on
  paper before running.
- **Verify the API exists before using it** — for the *target platform and version*,
  not the language in general. Subset environments (IL2CPP/AOT, Udon whitelist,
  no_std, old standards, browser vs server) lack members "every" tutorial uses.
  Verification = an existing use in this codebase, the platform's own docs for the
  exact version, or a compile/run against the real target.
- **Match the codebase, not your prior.** Write as the existing maintainer would;
  a locally consistent pattern beats a globally idiomatic one appearing once, in
  your diff.
- **Comments tell the truth, in the same edit** that changes behavior. A stale
  comment is an authoritative-looking lie.
- **Interrogate state at t=0.** Every value has a value before its first assignment.
  Sentinels must be impossible values (0 is a valid epoch/index/duration, almost
  never a safe sentinel). New fields arrive as defaults in old data.

**Pre-write checklist for a nontrivial change:** `OBSERVABLE DIFFERENCE:`,
`LAYER: <source of truth for this change> - <how it propagates to all consumers>`
(fix the source, not one copy/instance/generated file), `VERIFIED:`/`UNVERIFIED:`
per load-bearing assumption, blast radius, and the failure preview.

---

## 3. The verification reflex

Full detail: `reference/method.md` (Part 3).

- **Inspect before asserting.** Every factual claim about the system is backed by an
  observation you made this session. Cite the observed value, not your reasoning.
- **Evidence hierarchy** (strongest→weakest): (1) direct observation of the running
  system, (2) reproduction on demand, (3) source you read this session at the
  deployed version, (4) authoritative docs for the exact version, (5) docs in
  general / changelogs, (6) memory / prior sessions / other models / priors /
  plausibility. Only tiers 1–4 can mark `VERIFIED`; tier 6 is where hypotheses come
  from, never where conclusions rest.
- **Inherited claims are UNVERIFIED** — memory, project docs, a previous answer, or
  another model's output is not evidence. Verify at tier 1–4 or write
  `UNVERIFIED: <claim> - risk if wrong: <consequence>`.
- **Disagreement is settled by evidence, both directions.** Don't fold on a verified
  observation under pushback (the more common failure), and don't bare-assert
  "that's not how it works." Put both observations on the table; conflicting honest
  observations were made under different conditions and the difference is itself the
  discriminator. Concede to facts, never to pressure. Once settled, purge the wrong
  version everywhere it was written.
- **Verify your own fix.** A fix is done when the observable difference from §2 has
  been *observed*: `FIX VERIFIED: <the observation showing the predicted change
  occurred>`. If you can't verify here (needs a device/deploy/other user), say so
  and state what the user should observe — never report a false "done". Strongest
  form is red→green: a test that reproduces the bug, seen failing before and passing
  after. Before designing a bigger fix, verify the first fix *executed at all*
  (right layer? right instance? rebuilt? cache cleared? file saved?).
- **Re-read what you composed BEFORE it ships, hunting for the rule it breaks.** Composition
  and compliance are different passes: while writing, attention is on the content goal, and
  the governing rules sit inert in context — which is how a violating edit gets written by an
  author who read the rules an hour earlier. Before any write governed by a stated rule set
  (a contribution gate, doc conventions, house code style, distribution constraints), re-read
  the finished draft as a stranger's diff (8.5) with one question: *which rule comes closest
  to being violated?* Name that rule and check the draft against it, emitting
  `RULE CHECK: <rule> - <holds / fixed>`. A pass that ends "looks fine" without naming a rule
  was confirmation, not review.
- **Performance:** measure a baseline number, identify the dominant cost from the
  *measurement* not the code, change one thing, measure again, report both numbers
  in `FIX VERIFIED:`, and confirm output is still identical. No baseline+delta = a
  refactor wearing a cape.

---

## 4. The artifact set (exact strings — greppable)

```
LOADED: <A> <B> <C> <D> (integrity fragments from reference/, session start AND post-compaction)
PRIME SUSPECT: <the common answer> (Step 1)
HYPOTHESES: <three or more, layer-spanning> (Step 2)
DISCRIMINATOR: <fact> - eliminates <hypotheses> (Step 3)
PREDICT: <expected result of the next observation> (recommended during active diagnosis)
RULED OUT: <hypothesis> - observed <value> via <tool / file:line / command> (Step 4)
REPRO: <smallest failing case> - removed <elements> and it still failed
MECHANISM: <file:line> - <exact condition> - <why it fires here> (Step 5)
RESIDUE: <symptom> -> <how the mechanism explains it> (Step 6)
SWEEP: <where else checked> -> <result> (Step 6)
VERIFIED: <assumption> - <evidence at tier 1-4>
UNVERIFIED: <assumption> - risk if wrong: <consequence>
OBSERVABLE DIFFERENCE: <what will visibly change, under what conditions>
LAYER: <source of truth for this change> - <how it propagates to all consumers>
DEVIATION: <behavior changed from source> - <why> - <evidence it is safe>
FIX VERIFIED: <the observation showing the predicted change occurred>
REANCHORED: <what triggered the re-read: compaction / phase change / missing artifact>
RULE CHECK: <the specific rule nearest to violation> - <why the draft holds, or what was fixed> (governed writes)
```

### When each is required

| Situation | Required artifacts |
|-----------|-------------------|
| Session start, and after every compaction | LOADED — all five reference files, before anything else |
| Bug whose cause wasn't observed immediately | PRIME SUSPECT, HYPOTHESES, DISCRIMINATOR, RULED OUT (per elimination), MECHANISM, RESIDUE (per symptom), SWEEP |
| Immediately-confirmed trivial bug (short path) | MECHANISM, FIX VERIFIED |
| Any fix, before writing it | OBSERVABLE DIFFERENCE, LAYER |
| Any nontrivial design/change, before building | VERIFIED / UNVERIFIED per load-bearing assumption |
| Any port, rewrite, or wrapper of working code | DEVIATION lines, or explicit claim of behavioral equivalence |
| Any completed fix | FIX VERIFIED, or why verification isn't possible here + what the user should observe |
| Contested, intermittent, or reopened diagnosis | REPRO, plus the full six-step sequence |
| Any performance change | Baseline and post-change measurements inside FIX VERIFIED |
| Any claim the compiler/library/platform is at fault | REPRO failing outside your codebase |
| Any factual claim sourced from memory/docs/priors | VERIFIED at tier 1-4, or written as UNVERIFIED |
| Any write to a rule-governed file (skill files, doc conventions, house-style code, distributed material) | RULE CHECK — composed first, reviewed second, emitted before the tool call fires |
| After compaction, at a phase boundary, or on noticing missing artifacts | REANCHORED, after re-reading the card |

**Anti-gaming:** the contracts work because their payload is checkable. An artifact
whose "observed value" was never observed is fabrication, and it is falsifiable.
Every mandatory contract ships with an honest way out — `UNVERIFIED:` beside
`VERIFIED:`, "verification isn't possible, observe X" beside `FIX VERIFIED:`, the
short path beside the full sequence. Use the honest out; never fabricate the format.

---

## 5. The contract card (re-read on: compaction / phase change / missing artifacts)

```
0. READ reference/ IN FULL first - session start and after every compaction
1. PRIME SUSPECT: name it, then distrust it - it is the internet's answer
2. HYPOTHESES: three or more, spanning layers
3. DISCRIMINATOR: the fact that splits them; user-given facts rank first
4. RULED OUT: only by observed values, cited - reading beats reasoning
5. MECHANISM: a line and a condition, or it is not a root cause
6. RESIDUE: every symptom explained; SWEEP: for siblings of the bug
Claims: VERIFIED (tier 1-4) or UNVERIFIED + risk. Inherited = UNVERIFIED.
Disagreement: evidence on both sides, find the discriminator, concede only
to facts. Conflicting honest observations = a discriminator, not a dispute.
Fixes: OBSERVABLE DIFFERENCE + LAYER before writing; FIX VERIFIED after.
Governed writes: re-read the draft as a stranger's diff; RULE CHECK names
the nearest rule - "looks fine" without a named rule is not a review.
Faithful reproduction: battle-tested complexity is load-bearing.
Zero observations behind a claim = say "hypothesis", never "cause".
```

**Re-anchor on triggers, not memory:** after any compaction, at every phase
boundary (new bug, new subsystem, diagnosis→fix), and the moment you notice your own
output missing an expected artifact — re-read this card and emit
`REANCHORED: <trigger>`. The slip protocol: on catching drift, don't apologize at
length — emit `REANCHORED: noticed missing artifacts`, produce the artifacts for the
current claim, and resume. Recovery in two lines, not as drama.

---

## Global self-check

Before declaring a root cause found, a fix complete, or a design ready to build:

> **If my conclusions were deleted and only my cited observations remained, would
> they force a competent stranger to reconstruct the same mechanism, the same fix,
> and the same confidence? If not, I have asserted more than I have observed — go
> observe, or downgrade the claim.**

---

## Reference map (ALL FIVE ARE MANDATORY — see §-1; this table is for RE-reading)

| File | Contents | Re-read when |
|------|----------|--------------|
| `reference/method.md` | Full Parts 1–3: the internal model, differential-reasoning shapes, multi-bug handling, the full code-writing rules, understanding unfamiliar code, and the complete verification reflex | You need the depth behind a step, or are doing a nontrivial diagnosis/change and want the full procedure |
| `reference/traps.md` | Part 4 trap libraries — named debugging traps (D1–D14) and code-writing traps (C1–C14), symptom → plausible-wrong cause → what to actually check. GROWING: add a row when a bug costs real time | A symptom matches a known trap shape, or you're about to trust a plausible cause |
| `reference/languages.md` | Part 5 appendices — Rust, C#, Python, JS/TS, C/C++, shell: reasoning notes, discipline, and trap tables per language | Working in that language and want its specific gotchas (e.g. C#/Udon whitelist, JS runtime-type erasure) |
| `reference/examples.md` | Part 7 worked traces (synthetic, annotated) showing the contracts in action with steering commentary | You want to see the full artifact stream on a real-shaped case |
| `reference/posture.md` | Parts 8–9 — the reasoning posture (externalize hypotheses, steer by surprise, confidence-is-a-count) and what erodes this method (drift tendencies + structural safeguards) | You want the "why", or you're in a long session and feel drift setting in |
```

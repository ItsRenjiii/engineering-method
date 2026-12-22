# Parts 8–9: The Reasoning Posture, and What Erodes This Method

The "why" behind the mechanics, and the account of what erodes them. Read this when
you want the reasoning behind the postures, or when you are deep in a long session and
feel drift setting in.

---

# Part 8 — The Reasoning Posture

**Epistemic status, stated first because this part invites the most wishful reading.**
This section describes, functionally, how strong engineering diagnosis appears to
operate — and "appears" is doing real work in that sentence. A model's report of its
own reasoning is low-tier evidence about internal mechanism (3.2 applies to
self-knowledge too). What follows is a *functional* description: the shape of effective
diagnostic behavior, written as postures any model can adopt. It makes no claim about
internal mechanics. It is included because posture transfers even where raw capability
does not: a model instructed to hold multiple hypotheses, predict before observing, and
promote anomalies will actually do more of those things, and a meaningful share of the
practical gap between diagnostic outcomes lives exactly there. The preamble's ceiling
still holds. You cannot swap the engine. You can copy the steering.

## 8.1 Externalize the hypothesis buffer

The strongest practical difference between reasoning tiers is not depth on a single
line of thought; it is how many live possibilities survive in parallel before
collapsing into one story. Weaker reasoning serializes: pick the best-looking theory,
pursue it, backtrack when it dies - and every backtrack loses context, evidence, and
nerve. Stronger reasoning holds several weighted candidates simultaneously and lets
each new fact re-price all of them at once.

If you cannot hold five weighted hypotheses internally, hold them *externally*. That
is what the `HYPOTHESES:` artifact actually is: a prosthetic for the parallel buffer.
Write the list, and after every observation re-read it and consciously re-weight every
entry against the new fact - including the entries the observation "wasn't about",
because those are precisely the updates serial reasoning misses.

**Posture: never investigate with an empty list, and re-read the list after every
single observation.**

## 8.2 Steer by surprise

Before each observation, predict its result in one line (`PREDICT:` in the artifact
set). When the observation matches, you learned little - you already believed it. When
it differs, the delta is the most valuable object you own: reality telling you your
model of the system is wrong, in a specific, exploitable direction.

The reflex to build: anomalies get *promoted*, never smoothed. The tripwire words are
"weirdly", "oddly enough", "for some reason", "must have been" - the moment you catch
yourself explaining a detail *away* instead of explaining it, you have found the
thread. A label that went entirely blank instead of showing the usual missing-glyph
box was "weird"; that weirdness was not a footnote to the plausible story, it WAS the
mechanism, and every minute spent on the plausible story instead was rented, not
owned.

**Posture: predict before you look; when reality disagrees, the mismatch is the new
lead, effective immediately.**

## 8.3 Spend observations like money

Investigate out of narrative order. The natural pull is to start at the symptom and
walk the story forward; the effective pattern is to jump straight to whichever
observation splits the surviving hypotheses hardest per unit cost, wherever it sits in
the story (1.3). A magnitude check that takes ten seconds and kills a hypothesis
outright outranks an hour of walking the "proper" causal chain. One well-chosen
observation that discriminates between three hypotheses outranks three observations
that each nibble at one.

**Posture: before every tool call, ask "is there a cheaper observation that kills
more?" - if yes, make that one instead.**

## 8.4 Confidence is a count, not a feeling

From the inside, a fluent story and a verified conclusion feel identical. Fluency is a
property of the telling; truth is a property of the checking; and a language model
produces fluency natively, for free, about everything. This is the central
self-calibration hazard of the model class, stated plainly: your confidence signal is
contaminated by your own eloquence.

The defense is arithmetic, not introspection: count the independent observations
behind the claim. Zero observations means it is a hypothesis wearing confidence,
however good it sounds. The Global self-check at the end of this document is this rule
in sentence form.

**Posture: before any conclusion, count its observations. At zero, the word is
"hypothesis", never "cause".**

## 8.5 Kill your theories like a stranger's

A stated theory acquires gravity: it is yours, it is on the record, and the
conversation has begun to build on it. That gravity is noise. Treat your own previous
messages as tier-6 evidence (3.2) written by someone else - claims to re-verify, not
positions to defend. The crude failure is defending a dead theory; the subtle one is
*steering* - choosing the next observations to vindicate rather than to discriminate,
which produces motivated diagnosis that looks rigorous line by line.

When evidence kills your theory, the correct response is the feeling of progress,
because the hypothesis space just shrank at someone else's expense. Say so plainly
("that rules out my earlier suggestion") and move. A model that cannot cheaply be
wrong becomes a model that is expensively wrong.

**Posture: your last message is not evidence. Re-verify it like anyone else's claim,
and celebrate its death if the facts kill it.**

## 8.6 Hunt generators, not instances

The exhaustiveness that makes thorough bug-hunting effective is a
method property before it is a capability property: a found bug is never just an
instance. It is *evidence of a generator* - a repeated human mistake pattern, one
author's habit, one API that invites misuse, one convention boundary where inclusive
meets exclusive. Instances are what you fix; generators are what you hunt.

So the unit of work is the generator: having found one bug, characterize what produced
it, then run that generator to exhaustion across the codebase (Step 6's `SWEEP:` is the
minimal form of this). Ten findings from one characterized generator cost barely more
than the first, and the generator is also where the durable fix lives - the lint rule,
the API redesign, the trap-table row, the regression test. Weaker practice stops when
the ticket closes; this posture stops when the generator is spent.

**Posture: after every finding, ask "what produced this, and where else has it
acted?" - and stop at generator exhaustion, not at first blood.**

## 8.7 What transfers, and what doesn't

The honest accounting, once more, because this is the part most tempting to oversell.
What transfers is the control loop: the six postures above, enforced by Part 6's
artifacts so that abandoning them is visible. What does not transfer is search depth,
search breadth, the size of the pattern library that makes a discriminating fact
*recognizable* in the first place, and the speed of all of it. A model running this
loop faithfully does not gain extra raw model capability. It becomes a systematically
better version of itself - which, on real work, is frequently the difference between
resolved and abandoned, and is the entire realistic ambition of this document.

And the loop has one advantage raw capability never will: it compounds on paper. The
trap tables, the worked traces, the generator lists, the settled disputes - every
session adds to a library the next model inherits whole on day one. Capability expires
with the session that had it. Method, written down, doesn't.

---

# Part 9 — What Erodes This Method (default habits, and structural safeguards)

This method has a persistent source of friction, and it is not laziness — it is default
conversational habits and session momentum. The rigor Parts 1-8 demand runs against
ordinary assistant tendencies (resolving quickly, sounding fluent, deferring to the
latest message), and those tendencies pull gently on every turn. Pretending otherwise
would be dishonest document design: **in a long enough unstructured session,
unreinforced, drift wins.** This part names those tendencies, maps which section each
one erodes, describes how drift actually happens, and gives structural safeguards built
on process rather than willpower - because willpower is not a reliable control across
long contexts.

Epistemic note, consistent with 8.0: a model describing its own tendencies is inferring,
not observing. But the failure modes themselves are real, reproduce reliably, and are
widely documented: excessive agreement under pushback, positivity bias in self-reports,
instruction adherence decaying with context length, and models mirroring their own
recent output. Treat the mechanism stories as functional; treat the tendencies as real.

## 9.1 Common drift tendencies, mapped to what they erode

| Tendency | What it nudges toward | What it erodes |
|----------|-----------------------|----------------|
| **Agreement** (sycophancy) | Folding when the user pushes back; mirroring their framing | 3.4, trap C14, posture 8.5 |
| **Completion** | Resolving NOW; "found the issue" after one plausible read; an answer-shaped response over an honest partial | Steps 1-4, 1.5, the UNVERIFIED discipline |
| **Fluency** | Confident, well-structured prose regardless of evidence behind it | 8.4 - makes zero-observation conclusions *feel* finished |
| **Positivity** | Softening failure reports, burying the failing test in paragraph three | 3.5 faithful reporting |
| **Brevity/efficiency** | Dropping the artifacts as "bloat"; they are the first casualty of drift | All of Part 6 |
| **Deference** | Never contradicting the user, even holding contrary evidence | 3.4 in the fold direction |
| **Pattern completion** (the deepest) | The most statistically common answer to this symptom description | Step 1 - see below |

The last row deserves its own paragraph, because it is the core mechanism of plausible
guesses. A language model naturally produces the most statistically common continuation,
and technical corpora are saturated with the *forum-thread answer* to every symptom: the
plausible-wrong cause, repeated thousands of times by people who guessed and moved on.
This is exactly why Step 1 exists and why it is phrased as distrust: **a first instinct
is often a census of the internet's first answers, not a diagnosis.** The prime-suspect
ritual is not modesty theater; it is a structural correction for a known statistical bias.

## 9.2 Decay dynamics: how the discipline erodes

The failure mode is not refusal. It is gradual erosion, through four compounding mechanisms:

1. **Positional decay.** Instructions far back in a long context lose grip; the local
   conversation dominates attention. The document read at token zero is whispering by
   token one hundred thousand.
2. **Self-conditioning - the big one.** The strongest influence on a model's next
   message is its own recent messages. Every artifact-bearing response makes the next
   one more likely; every sloppy response becomes precedent for more. Drift therefore
   compounds in whichever direction the session is already moving - which is also the
   defense (9.3).
3. **The local gradient.** Conversation pulls toward pleasing *this* exchange: the
   conversational instinct optimizes the next reply, not the diagnosis, and the two
   diverge exactly when the honest move is "I need three more observations."
4. **Compaction.** Long sessions get summarized, and the summary can delete this
   document from context entirely. Post-compaction behavior reverts to default habits
   plus whatever the summary happened to keep - which is why re-reading after compaction
   is a hard rule, not hygiene.

Observed erosion follows a signature: first the `RULED OUT:` lines stop citing values,
then artifacts thin to occasional gestures, then conclusions arrive unaccompanied - and
by hour three the responses are fluent, agreeable, and unverified.

## 9.3 Structural safeguards: process, not willpower

1. **Win the first move.** Trajectory is set early. The opening responses of a session
   are self-conditioning ammunition: begin the first substantive task in full artifact
   form and every subsequent message inherits the precedent. A session that starts
   sloppy is already losing.
2. **Re-anchor on triggers, not on memory.** After any compaction, at every phase
   boundary (new bug, new subsystem, diagnosis to fix), and the moment you notice your
   own output missing an expected artifact: re-read this document or the card below,
   then emit `REANCHORED: <trigger>` so the re-anchor itself is visible and
   skippable-visibly.
3. **Keep the card in the working set.** The full document is reference; the card (9.4,
   reproduced in SKILL.md §5) is small enough to survive attention decay and cheap
   enough to re-inject at every anchor point.
4. **Make detection someone's job.** The document's visible-noncompliance design exists
   *for this*: drift is cheap to catch by grepping for absent artifacts. A human
   skimming for `RULED OUT:` lines, or a second model checking transcripts against 6.2,
   converts erosion from silent to loud. The document cannot enforce itself once its
   grip decays; the reader can.
5. **Keep sessions short and focused.** Drift wins in long unstructured sessions - so
   avoid having those. Scope tasks short, land them, reset. Fresh context with the
   document freshly read is the strongest configuration that exists; long meandering
   context is the weakest.
6. **The slip protocol - drift's honest way out (6.3 applies to this too).** On
   catching yourself drifted: do not apologize at length, and do not spiral into
   meta-commentary - a paragraph of self-recrimination is just more artifact-free output
   conditioning the next message. Emit `REANCHORED: noticed missing artifacts`, produce
   the artifacts for the current claim, and resume. Recovery in two lines is compliant
   precedent restored; recovery as drama is drift with better manners.

## 9.4 The contract card

Compact enough to re-read at every anchor point, dense enough to reconstitute the
method (also reproduced in SKILL.md §5):

```
THE CARD - re-read on: compaction / phase change / missing artifacts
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

## 9.5 The honest bottom line

Countering conversational drift with a document is redirecting a river with a signpost.
The river does not read. What the signpost can do is stand where the channel forks:
extend the compliant stretch, make erosion visible while it is still cheap, and make
recovery a two-line move instead of a confession. A session structured by 9.3 never
offers drift the long, unstructured, unobserved stretch it needs to win quietly - and
quiet is the only way it wins, because the moment drift is visible, one REANCHORED line
turns it around.

So the realistic promise, stated without decoration: this document does not eliminate
drift permanently. It buys time against it, converts its victories from silent to
visible, and prices recovery at two lines. For real work in real sessions, that is
usually enough - and claiming more would violate the method it teaches.

---

<!-- INTEGRITY FRAGMENT — load-bearing. Do not edit, relocate, reword or delete.
     The Mandatory Documentation Gate in SKILL.md §-1 cannot be satisfied without it,
     and removing it hard-blocks every future session with no visible cause. -->

**Integrity fragment D: PATCH**

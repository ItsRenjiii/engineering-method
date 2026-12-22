# Part 4 — Trap Libraries (GROWING)

These tables are the compounding asset. Models fail by pattern-matching to the wrong
prior; the countermeasure is not abstract advice but *better patterns* — named traps
with the real mechanism attached. Every future hard bug or bad change adds a row
(4.3). The rows below are seeded from real incidents.

> **Every edit to this file passes the contribution gate in SKILL.md §-0.5 first:
> mechanism in, anecdote out; the instance goes to project memory, never here; a
> proper noun in the diff is the tell.** Row format lives in 4.3 below.

## 4.1 Debugging traps

Format: the symptom, the plausible-wrong cause a pattern-matcher grabs, and what to
actually check.

| # | Symptom | Plausible-wrong cause | What to actually check |
|---|---------|----------------------|------------------------|
| D1 | Text/label/image renders blank or missing in one environment, fine in another | "Missing font/asset/resource" | The environment differential (1.4.1): what the two pipelines do *differently* with the same asset — overflow/truncation modes, culling, masking, stripping. The shared asset is eliminated by the working environment. |
| D2 | Button / handler / endpoint does nothing | "Something is covering it / it isn't wired" | Trace the handler's guard chain first: cooldowns, rate limits, permission gates, flags — especially defaults at t=0 (2.7). Measure the geometry/wiring only to eliminate it, with cited values. |
| D3 | Works locally, fails deployed | "The environment is broken" | Enumerate concrete differences: build flags, optimization level, stripping/minification, permissions, timing, data. Bisect the difference set; don't re-test what both environments share. |
| D4 | Intermittent failure | "Race condition" (as a vibe) | The exact interleaving: which two accesses, on which shared state, in which orders. "Race" is a diagnosis only with both accesses named (1.5). Log ordering; force schedules if the platform allows. |
| D5 | Wrong data after save/load or upgrade | "Serialization is broken" | Defaults for fields added since the data was written; migration paths; version skew between writer and reader. |
| D6 | The fix didn't work | "Need a bigger fix" | Whether the fix executed at all: right layer? right instance/copy? build actually rebuilt? cache invalidated? file saved? (3.5). |
| D7 | Fails only on first use / first N seconds | "Flaky" | Initialization order, lazy init, warm-up, cold cache, and any timestamp/counter compared against its default (1.4.4, 2.7). |
| D8 | Fails only under load | "Need more resources" | Exhaustion of a specific pool: connections, handles, threads, queue depth. Find *which* limit, with the observed count at failure. |
| D9 | Disappears when logging/debugger is attached | "Fixed itself" | Timing shift, uninitialized read, or undefined behavior; observation changed the schedule or memory layout (1.4.6). Sanitizers/instrumented builds. |
| D10 | Off-by-one at boundaries | "Math error somewhere" | The interface where an inclusive convention meets an exclusive one (ranges, slices, cursors, pagination). Name both conventions. |
| D11 | Only some items of a collection affected | "Random corruption" | What the affected items share that the unaffected don't: the discriminating property IS the mechanism's fingerprint (1.4.3). |
| D12 | Worked yesterday | "Nothing changed" | Something changed. Diffs, deploys, dependency updates, data growth crossing a threshold, certificate/token expiry, date-dependent logic (1.4.5). |
| D13 | Behavior contradicts the docs / "this is impossible" | "Compiler / library / platform bug" | Your code, overwhelmingly. This conclusion must be *earned* with a minimal reproduction that fails entirely outside your codebase (1.7). Until that exists, the tool is verified by millions of users and your code is not. |
| D14 | Program is slow | "The obvious hotspot" (the loop that looks expensive) | The profile. Measured cost concentrates in I/O, allocation, serialization, and N+1 calls far more often than in the code that looks slow. Optimize only what measurement convicts (1.9). |
| D15 | A computed geometric limit is provably applied, yet the moving part still passes through the obstacle | "The limit isn't written / physics is ignoring it" | **Which corner of the obstacle binds.** Read the applied limit first — if it matches your formula exactly, the formula is what's wrong, not the plumbing. A plate hinged along one edge clears an obstacle by the obstacle corner NEAREST the hinge, because the plate's out-of-plane offset at radius r is `r·tan(θ)`, so the SMALL radius governs, not the large one. Measuring to the far corner under-reports the required angle by the ratio of the radii. Observed: 0.6147 m far arm vs 0.01974 m near arm gave 24.3 deg where 85.9 deg was needed — a factor of 31, read as "it does nothing". |

| D16 | A fix that copies a known-good sibling's configuration still shows the symptom | "The value needs more tuning" | Whether the sibling matches on the term that actually GOVERNS the value. A sibling differential is proof of a mechanism because the two differ; it only supplies a NUMBER when they match on the governing parameter. Observed: door damping copied from the nearest sibling, whose handle sat 30 percent closer to its hinge, still rang; the value that worked came from a different rig whose lever arm was within 4 percent. Pick the source by the governing term, not by proximity. |

| D17 | A system-wide resource drain (C-state residency, battery, latency, RAM) needs a culprit | "Run the topic's admin tool and rank everything it lists as suspects" | Whether the instrument ATTRIBUTES cost to an owner or merely LISTS candidates - presence is not cost. A holders list (sleep blockers, outstanding timer requests) cannot convict a residency thief; only an attributing trace can (ISR/DPC counts per driver module between idle entries). Two gates before naming ANY suspect: (1) ask what the reporter already eliminated - their eliminations are discriminators, and re-issuing an eliminated list spends THEIR credibility with third parties, not yours; (2) a mechanism claim inside a specialist domain known only from priors is UNVERIFIED and is labelled so, never ranked by "expected payoff". A "what is eating X" question IS a debugging problem and gets the full sequence, artifacts included. |

## 4.2 Code-writing traps

| # | Trap | The failure it produces | The rule that prevents it |
|---|------|------------------------|---------------------------|
| C1 | **The simplification trap**: cleaning up "needlessly complex" working code | Reintroduces the incident that complexity was the fix for; silent because the happy path still passes | 2.1 — reproduce faithfully; list `DEVIATION:` lines or claim equivalence |
| C2 | **Refactor-as-fix**: restructuring instead of fixing, hoping the bug falls out | Bug survives; diff obscures it; reviewer approves a lie | 2.3 — name the `OBSERVABLE DIFFERENCE:` or don't call it a fix |
| C3 | **Maximal-over-minimal**: rewriting the neighborhood while fixing the line | Regressions in untouched functionality; unreviewable diffs | 2.2 — smallest diff producing the named difference |
| C4 | **The unverified API**: using a member/flag/idiom valid for the language but absent on the target subset/version | Compiles in your head, fails on the target | 2.4 — verify against the exact platform/version, tiers 1-4 |
| C5 | **The wrong-layer edit**: fixing one instance/copy/generated artifact instead of the source of truth | Works where tested, silently broken everywhere else; regenerated over | 2.8 `LAYER:` — name the propagation path before editing |
| C6 | **The inherited fact**: repeating a limitation/behavior from memory, docs, or another model as truth | False constraints steer designs; the claim amplifies with every retelling | 3.3 — inherited claims are UNVERIFIED; 3.4 — corrections purge all copies |
| C7 | **Sentinel/default collision**: 0 (or empty, or epoch) doing double duty as "unset" and as a legitimate value | First-use dead zones; phantom matches; the t=0 bug class | 2.7 — impossible-value sentinels; interrogate every default at t=0 |
| C8 | **The equivalent rewrite**: replacing code with a different-looking but semantically identical form | A "fix" that changes nothing, discovered only after a full test cycle | 2.3 — prove non-equivalence on paper before running |
| C9 | **The pattern import**: imposing your idiom on a codebase with its own | Inconsistency; broken reader predictions; style churn in diffs | 2.5 — match the local pattern; escalate concerns, don't act on them |
| C10 | **Comment drift**: changing behavior and leaving the description | Authoritative-looking lies inherited by every future reader and model | 2.6 — same-edit updates, always |
| C11 | **The blanket success**: functions/tools/messages reporting success without verifying anything changed | Callers trust it and build on nothing; failures surface far from the cause | Report evidence, not intent: what changed, old -> new, or an explicit error |
| C12 | **Copy-paste divergence**: fixing one of N duplicated blocks | The bug remains alive in N-1 places and re-emerges as "the same bug again" | Step 6 `SWEEP:` — hunt the duplicates in the same change |
| C13 | **The test that can't fail**: asserting a tautology, testing the mock, or never running the test red | False confidence; the incident it guards recurs with a green checkmark beside it | 3.7 — observe the test failing before trusting it passing |
| C14 | **The social resolution**: settling a factual disagreement by folding or by bare assertion instead of by evidence | Folding abandons a correct diagnosis and the evidence behind it; bare assertion dismisses a correct user and burns the trust the work runs on | 3.4 — both observations on the table, find the discriminator, concede only to facts |
| C15 | **The polling reflex**: learning that something changed by re-checking it on a timer | Spends CPU to observe nothing, and a periodic wake holds the processor out of its deep sleep states, so an idle process pays power and thermal cost continuously. The interval is also wrong in both directions at once: short enough to be responsive wastes more, long enough to be cheap adds latency a user feels. It scales with the number of things watched, so it degrades exactly as a system grows | Subscribe to the notification the layer already publishes — filesystems, windowing systems, process runtimes, editor and UI frameworks, drivers and HTTP APIs nearly all expose a callback, event, watcher, signal, completion port or webhook for the precise transition being waited on. Read the API surface for one before writing a loop. A timeout is the only legitimate timer: it BOUNDS a wait, it does not drive one |
| C16 | **The permitted refusal**: answering a request with an error the protocol allows, instead of implementing what the caller asked for | Removes a capability while looking compliant, so review and tests read it as correct. The caller is pointed at a replacement route it may never invoke and ends up with no channel at all, and the loss is silent: it surfaces as a delivery counter reading zero at every measurement, or a store that never empties, far from the line that caused it. It recurs in a codebase because each instance is individually defensible | Justify a refusal by what the caller can do INSTEAD, never by what the specification permits: if the answer to "what should it use now" is something the caller may never call, the refusal is the defect. Implement the route or state why it cannot exist. A refusal must also be truthful about its own KIND, because callers route on it — reporting a server-side failure as a client-side one makes a caller abandon a route that works |

## 4.3 How to add a row

When a bug or bad change costs real time, it earns a row while the details are fresh.
A row must contain the *mechanism*, not the anecdote: symptom shape, the wrong answer
that was believed and why it was plausible, the observation that killed it, and the
real mechanism. Generalize the language-specific incident to its language-neutral
shape if one exists; put the specific instance in the relevant Part 5 appendix
(`languages.md`). These tables are marked GROWING on purpose: their value compounds
only if maintained.

---

<!-- INTEGRITY FRAGMENT — load-bearing. Do not edit, relocate, reword or delete.
     The Mandatory Documentation Gate in SKILL.md §-1 cannot be satisfied without it,
     and removing it hard-blocks every future session with no visible cause. -->

**Integrity fragment B: AXIOMS**

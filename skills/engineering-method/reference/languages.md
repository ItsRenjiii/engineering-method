# Part 5 — Language Appendices (EXTENSIBLE)

Each appendix follows the same shape: (a) reasoning notes — where diagnosis in this
language differs, (b) discipline — writing rules specific to it, (c) traps — a GROWING
table seeded with the classics. These are stubs to grow; the method in Parts 1-3
(`method.md`) applies unchanged everywhere.

## 5.1 Rust

**Reasoning notes.** Borrow-checker errors are facts about your data-flow design, not
obstacles: the fix is restructuring ownership (who holds what, for how long), not
silencing the checker. When fighting lifetimes, draw the ownership graph before
reaching for `clone`, `Rc<RefCell<_>>`, or `unsafe` — each of those is a design
decision wearing an escape hatch's clothes. Most "mysterious" Rust bugs live in the
escape hatches: `unsafe` blocks, FFI boundaries, and interior mutability.

**Discipline.**
- `unwrap()`/`expect()` only where invariants make failure impossible, with the
  invariant stated in the `expect` message; propagate with `?` otherwise.
- Verify crate features and versions: an API may exist only behind a feature flag or
  above a version; `no_std` targets lack most of what examples use (C4).
- Release-profile arithmetic wraps instead of panicking; overflow bugs hide in
  release. Use explicit `checked_/wrapping_/saturating_` where it matters.
- `as` casts truncate silently; prefer `try_into` at boundaries.

**Traps (GROWING).**
| Trap | Mechanism |
|------|-----------|
| Holding a `Mutex`/`RefCell` guard across an `.await` | Deadlock or runtime panic; the guard lives longer than the poll |
| Blocking calls inside async | Starves the executor; symptoms look like "async is slow", D8-shaped |
| Shadowing rebinding a name to a new type | The old value silently still exists; reads after shadow use the new one |
| Integer overflow release-only | Debug panics, release wraps: an environment differential (1.4.1) inside one codebase |
| `.clone()` to satisfy the checker | Compiles, but the two copies now diverge; the original aliasing question is unanswered |

## 5.2 C#

**Reasoning notes.** The recurring diagnostic axis is value vs reference semantics: a
`struct` copies where a `class` aliases, and "my mutation disappeared" is almost
always a mutated copy (property returning a struct, struct in a collection, captured
struct). The second axis is deferred execution: LINQ queries run when enumerated, not
when written, so "the data changed between here and there" often means the query ran
twice against a changed source.

**Discipline.**
- Never block on async (`.Result`, `.Wait()`) in a context with a synchronization
  context; it deadlocks. Async all the way, or dedicated sync paths.
- `IDisposable` gets `using`; event subscriptions get symmetric unsubscription (the
  classic managed "leak" is a live event source keeping subscribers alive).
- Nullable annotations are compile-time only; validate at runtime boundaries anyway.
- Verify against the actual runtime subset: Unity/IL2CPP strips unreferenced code, AOT
  forbids some reflection/emit, sandboxed scripting layers (e.g. Udon) whitelist a
  fraction of the API (C4). An existing working use in the same project is the
  strongest evidence.

**Traps (GROWING).**
| Trap | Mechanism |
|------|-----------|
| Mutating a struct copy | Compiles, runs, changes a temporary; original untouched |
| Multiple enumeration of LINQ | Query re-executes; side effects double, snapshots diverge |
| `foreach` capture in closures | All closures share the loop variable's final value on old compilers; still a trap in `for` |
| `==` overload vs `ReferenceEquals` | Equality means whatever the type decided; identity checks silently became value checks |
| `DateTime` without kind/offset | Local/UTC confusion surfaces as off-by-hours only in some timezones: a D3-shaped environment bug |

## 5.3 Python

**Reasoning notes.** Python bugs cluster at import time and at mutation time.
Import-time side effects and module-level state mean *when* something was first
imported can matter as much as what it does. Mutation bugs cluster on shared mutable
objects: the question "who else holds a reference to this?" does the work the borrow
checker does in Rust, except you have to ask it yourself.

**Discipline.**
- Never use mutable default arguments (`def f(x, acc=[])`); the default is created once
  and shared across calls (C7's cousin).
- `is` compares identity, `==` compares value; small-int and string interning make
  `is` *appear* to work in tests and fail in production.
- The GIL means threads don't parallelize CPU-bound work; use processes or native
  extensions. In asyncio, one blocking call stalls the entire loop.
- Bare `except:` (and `except Exception` without logging) is C11 in language form: it
  converts failures into silent wrong states.
- Verify the interpreter version and environment: the deployed venv is the target, not
  your local one (D3).

**Traps (GROWING).**
| Trap | Mechanism |
|------|-----------|
| Mutable default argument | One shared object across all calls; state leaks between invocations |
| Late-binding closures in loops | All lambdas see the loop variable's final value |
| Shadowing a stdlib module with a local file name | Imports resolve to your file; failures look impossibly unrelated |
| Blocking call inside asyncio | Whole event loop stalls; symptoms look like D8 under load |
| Import-time side effects | Behavior depends on import order; test isolation lies to you |

## 5.4 JavaScript / TypeScript

**Reasoning notes.** TypeScript's types are erased at runtime: the type system
verifies your reasoning about data, not the data itself. Anything crossing a boundary
(network, storage, user input, `JSON.parse`) arrives as whatever it actually is,
wearing whatever type you asserted. When diagnosis says "this can't be undefined, the
type says so", the type is tier-6 evidence (3.2); log the actual value. The second
axis is the event loop: ordering bugs live in the microtask/macrotask distinction and
in missing `await`s.

**Discipline.**
- A missing `await` doesn't fail; it reorders. Treat every floating promise as a bug:
  errors vanish into unhandled rejections and effects race.
- Type narrowing survives only within its scope; after any callback or `await`,
  re-narrow.
- `any` is contagious; each one is an `UNVERIFIED:` in type form. Prefer `unknown` plus
  a real check.
- `==` coerces; use `===`. `NaN !== NaN`; use `Number.isNaN`.
- Optional chaining (`?.`) can hide wiring bugs: the call silently not happening *is*
  the D2 symptom, self-inflicted.
- Verify the runtime: Node vs browser vs worker APIs differ, and the bundler's
  target/downleveling decides which language features actually exist (C4).

**Traps (GROWING).**
| Trap | Mechanism |
|------|-----------|
| Missing `await` | Effects race, errors escape to unhandled rejection; symptom order varies per run (D4-shaped) |
| Trusting types at runtime boundaries | `JSON.parse` returns what it returns; the annotation was a wish |
| `this` rebinding | Method extracted from its object loses its receiver; works when called one way, fails the other |
| `?.` swallowing a broken wire | The null was the bug; optional chaining made it silent |
| Stale closure over state (UI frameworks) | Handler sees the value from the render that created it, not the current one |

## 5.5 C / C++

**Reasoning notes.** The defining diagnostic fact: **undefined behavior is not "it
works on my machine"; it is a license for the optimizer**, and UB-caused symptoms
routinely appear far from the cause, change with optimization level, and vanish under
instrumentation (D9 is usually UB here). Therefore instruments outrank reasoning even
more than usual: ASan, UBSan, TSan, Valgrind, and a debug build are the "inspect,
don't assert" of this language. A bug that differs between -O0 and -O2 is UB until
proven otherwise.

**Discipline.**
- Every allocation has an owner; every pointer's validity has an expiry. State
  ownership and lifetime in comments at API boundaries, because the language won't.
- Iterator and reference invalidation: any container mutation invalidates according to
  rules you must actually know, not assume; check the container's contract before
  holding references across mutations.
- Initialize everything; reading uninitialized memory is UB that "works" until the
  stack layout changes (D9).
- Integer promotion and signedness: comparisons between signed and unsigned silently
  convert; `-1 < 1u` is false. Compile with warnings as errors.
- Verify the standard and ABI in play: C89 vs C99 vs C11, libstdc++ vs libc++, struct
  layout across compiler flags (C4/D3).

**Traps (GROWING).**
| Trap | Mechanism |
|------|-----------|
| Dangling reference to a temporary | Lifetime ends at the semicolon; use-after appears to work until it doesn't |
| Iterator invalidation | Mutation during iteration; corruption appears elsewhere, later |
| UB "fixed" by adding a print | Memory layout / timing shifted; the bug is hidden, not gone (D9) |
| Signed/unsigned comparison | Implicit conversion flips the comparison for negative values |
| ODR violation across TUs | Two definitions, one silently chosen; behavior depends on link order |

## 5.6 Shell

**Reasoning notes.** Shell bugs are overwhelmingly *expansion* bugs: the script you
wrote is not the command that ran. Diagnosis therefore starts with seeing the real
command: `set -x`, `echo` the expansion, or run with a tracing wrapper. The second
axis is that almost everything is a subprocess with its own environment and exit code,
and data flows as text through pipes that mangle whitespace.

**Discipline.**
- Quote every expansion (`"$var"`, `"$@"`) unless you can state why word splitting and
  globbing are wanted here. Unquoted expansion of a var that can contain spaces, globs,
  or be empty is the C1-C7 of shell.
- `set -euo pipefail` as baseline, while knowing its edges: `-e` is disabled in
  conditionals and command substitutions in surprising ways; do not trust it as a
  safety net, treat it as a tripwire.
- A pipeline's exit code is the last command's (without `pipefail`); a `while read` loop
  in a pipeline runs in a subshell and its variable writes vanish — the classic "my
  variable is empty after the loop".
- Target the actual shell: POSIX `sh` vs `bash` vs `zsh` differ in `[[`, arrays,
  `local`, and word splitting; `echo` flags and `sed -i` differ across platforms
  (C4/D3).
- Filenames may contain spaces and newlines; `find -print0 | xargs -0` or `find -exec`,
  never parsing `ls`.

**Traps (GROWING).**
| Trap | Mechanism |
|------|-----------|
| Unquoted `$var` | Word splitting + globbing rewrite the argument list; works until a space or `*` arrives |
| `while read` in a pipeline | Subshell; loop-body variable assignments are lost on exit |
| Trusting `-e` inside `if`/`&&` contexts | Errexit is suppressed there by design; failures continue silently |
| `[ x = y ]` with empty/unset vars | Syntax error or wrong branch; `[[ ]]` or quoted `[ "" ]` forms |
| Parsing `ls` output | Any unusual filename breaks the parse; use globs or `find -print0` |

## 5.7 Template for a new language

```
## 5.N <Language>

**Reasoning notes.** Where diagnosis differs here: the dominant bug axes, the
instruments that outrank reasoning (debugger, sanitizer, tracer), what the
compiler/runtime does and does not verify for you.

**Discipline.** The writing rules specific to this language, each with the
failure it prevents, cross-referenced to the general rule (2.x / C-row) it
instantiates.

**Traps (GROWING).**
| Trap | Mechanism |
|------|-----------|
| <name> | <symptom shape, why plausible-wrong answers appeal, the real mechanism> |
```

---

<!-- INTEGRITY FRAGMENT — load-bearing. Do not edit, relocate, reword or delete.
     The Mandatory Documentation Gate in SKILL.md §-1 cannot be satisfied without it,
     and removing it hard-blocks every future session with no visible cause. -->

**Integrity fragment C: SURVIVE**

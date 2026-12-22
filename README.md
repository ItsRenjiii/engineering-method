# engineering-method

A multi-agent skill (and optional Claude Code plugin) that installs a
reasoning and code-craft discipline for hard debugging and nontrivial code
changes — so an agent diagnoses by **cited observation**, not on vibes.

The method transfers *discipline*, not capability: it narrows the gap between
what a model could find and what it actually finds, because most of that gap is
the willingness to keep eliminating after a plausible answer appears. Every
principle has an enforceable output contract whose payload is an observed value
— so skipping the method produces visibly incomplete output rather than
confident guesses.

## What's inside

```text
engineering-method/
├── skills/
│   └── engineering-method/
│       ├── SKILL.md           # Operational core, output contracts & documentation gate
│       └── reference/         # Mandatory companion references (verified via LOADED gate)
│           ├── method.md      #   Parts 1–3: reasoning + code-writing + verification
│           ├── traps.md       #   Part 4: debugging (D1–D17) & code (C1–C16) traps
│           ├── languages.md   #   Part 5: Rust, C#, Python, JS/TS, C/C++, shell
│           ├── examples.md    #   Part 7: worked traces
│           └── posture.md     #   Parts 8–9: reasoning posture + anti-drift safeguards
├── .claude-plugin/            # Claude Code plugin & marketplace manifests
│   ├── plugin.json
│   └── marketplace.json
└── hooks/                     # Optional Claude Code SessionStart standing directive
    ├── hooks.json
    └── session-start.js
```

## Install

### Quick install (multi-agent CLI)

```bash
npx skills add ItsRenjiii/engineering-method
```

### Antigravity

Copy `skills/engineering-method` into your global or workspace skills folder:

- **Global:** `~/.gemini/config/skills/engineering-method`
- **Workspace:** `<project>/.agents/skills/engineering-method`

### Claude Code

Install as a plugin (includes the `SessionStart` standing directive hook so no
`CLAUDE.md` edits are required):

```text
/plugin marketplace add ItsRenjiii/engineering-method
/plugin install engineering-method@itsrenji
```

Or copy `skills/engineering-method` manually into `~/.claude/skills/engineering-method`.

### Codex / Cursor / OpenCode

Copy `skills/engineering-method` into your agent's skills directory:

- **Codex:** `~/.codex/skills/engineering-method` (or `<project>/.codex/skills/engineering-method`)
- **Cursor:** `<project>/.cursor/skills/engineering-method`
- **OpenCode:** `<project>/.opencode/skills/engineering-method`

## When to invoke it

Designed for **genuinely hard debugging** — a bug whose cause was not found
after reading the relevant code, a first fix that didn't work, a symptom that
differs across environments or builds, or a contested/reopened diagnosis.

Because loading all five `reference/` files is intentionally thorough, avoid
loading it for routine one-line fixes, doc edits, or feature work whose
mechanism is already visible.

## Local dev (Claude Code plugin)

Load the plugin straight from a local checkout to test the hook without pushing:

```bash
claude --plugin-dir /path/to/engineering-method
```

- `/hooks` — verify the `SessionStart` entry is registered.
- `/reload-plugins` — pick up local edits without restarting.

*(Requires **Node.js** on `PATH` for `hooks/session-start.js`; without Node the
hook is a no-op and the skill itself still works normally.)*

## Growing the trap tables

Parts 4 and 5 (`traps.md` and `languages.md`) are marked **GROWING** on
purpose. When a hard bug costs real time, follow the contribution gate in
`SKILL.md` §-0.5:

- **Mechanism in, anecdote out:** capture the symptom shape, plausible-wrong
  cause, discriminating observation, and real mechanism — with no proper nouns,
  project names, or machine-specific details.
- **Keep integrity fragments untouched:** never edit, move, reword, or delete
  any `INTEGRITY FRAGMENT` block.

## Credit

Method authored by Fable. Packaged for distribution by ItsRenji.

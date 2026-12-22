// SessionStart hook for the engineering-method plugin.
//
// Emits the standing directive as `additionalContext` so it is injected into
// every session automatically — this is what makes the discipline "always-on"
// without the user editing their own CLAUDE.md. The payload lives in JS (not an
// inline shell string) so the command is a plain `node <path>` invocation that
// behaves identically under sh (macOS/Linux) and Git Bash (Windows), and so the
// JSON needs no cross-shell quote escaping.

const directive = [
  "Engineering discipline is ON for this session.",
  "",
  "For any NON-TRIVIAL debugging or code change, load the `engineering-method`",
  "skill and work under its contracts. Triggers (any one is enough): a bug whose",
  "cause you did not observe immediately; a first fix that didn't work; a symptom",
  "that differs across environments/builds; a change touching state, concurrency,",
  "data, or more than a few lines; a port/rewrite/wrapper of working code;",
  "performance work; or you're about to write \"probably\" in a causal claim.",
  "",
  "Core discipline, present even before the skill loads: name the obvious cause",
  "and distrust it; eliminate hypotheses by cited observed values, never by",
  "reasoning; a root cause is a line and a condition; every symptom must be",
  "explained; a fix is done only when the predicted observable change is observed.",
  "Zero observations behind a claim means the word is \"hypothesis\", never \"cause\".",
  "",
  "Trivial one-liners (an obvious typo you can see) take the short path — state the",
  "mechanism and verify the fix, skipping breadth but never evidence. Re-load the",
  "skill after any context compaction or at a phase boundary.",
].join("\n");

const output = {
  hookSpecificOutput: {
    hookEventName: "SessionStart",
    additionalContext: directive,
  },
};

console.log(JSON.stringify(output));

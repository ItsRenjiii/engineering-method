# Part 7 — Worked Examples (synthetic, annotated, GROWING)

These traces show the contracts in action, with the steering commentary the bare
format can't carry: why each observation was chosen next, where the weights moved,
what a mid-diagnosis disagreement looks like when handled by evidence.

**Honesty note, load-bearing:** these are constructed teaching examples, not
transcripts. Every "observed value" in them is illustrative. In a real diagnosis the
values come from real tools or they do not get written — synthetic examples
demonstrating a method whose whole point is real observation must say they are
synthetic, so this one does. When a real case produces a trace worth keeping, add it
(sanitized) here; a real trace outranks these and may replace them.

Commentary appears in [bracketed italics]; everything in code blocks is the artifact
stream a model should actually produce.

## 7.1 A debugging trace: stale reads after update

Report: "After we update a product, the API keeps returning the old data for about
five minutes. Production only; staging is fine. Started sometime this quarter."

```
PRIME SUSPECT: missing cache invalidation on the update path.
```

*[Named immediately, and now it must survive elimination like any other hypothesis.
Notice the report already contains three discriminators: the five-minute shape, the
prod/staging split, and "started this quarter". Most reporters hand you the keys in
the first message (Step 3).]*

```
HYPOTHESES:
1. App cache: an update path fails to invalidate (code/state)
2. CDN or reverse proxy caching GET responses (environment)
3. DB read-replica lag; reads routed to a stale replica (timing/infra)
4. Client-side caching in the consuming UI (wiring)
5. Serializer/memoization layer holding the old object (code/state)
```

```
DISCRIMINATOR: staging lacks the symptom - eliminates everything staging and
production share, and aims the search at their differences: prod has a CDN,
prod has CACHE_ENABLED=true (staging env sets false), prod has replicas.
```

*[The environment differential (1.4.1) does half the work before any tool runs. H4
and H5 live in shared code, so they are deprioritized: the bug lives in a difference.
Now eliminate cheap-first (1.3).]*

```
RULED OUT: H3 replica lag - observed replication delay 40-90ms on both
replicas via the db dashboard; the symptom lasts ~300s. Wrong by three
orders of magnitude.
RULED OUT: H2 CDN - observed Cache-Control: no-store on the API responses,
and reproduced the staleness with a direct origin request bypassing the CDN
entirely (curl to the origin host).
RULED OUT: H4 client cache - the curl reproduction above involves no client.
```

*[Each elimination cites its observed value. The magnitude check on H3 is the
cheapest kill available: wrong by 1000x means dead without further ceremony. One
observation, the origin curl, killed two hypotheses - that is what a well-chosen
observation looks like.]*

The user interjects: "It's not the app cache - we definitely invalidate on update, I
wrote that code myself."

*[The §3.4 moment. This is an observation about code they wrote, and it does not get
discarded - and it also does not end the investigation, because the symptom is an
observation too. Both hold simultaneously only if there is more than one write path.
The conflict itself is the discriminator.]*

```
DISCRIMINATOR: user's invalidation exists AND updates serve stale data.
Both hold only if some update path bypasses the invalidation. Count the
write paths.
SWEEP (early): grep for the cache-delete call - 1 call site, in
ProductController.update. grep for product writes - 2 sites:
ProductController.update AND BulkImportJob.upsert.
```

```
MECHANISM: BulkImportJob.upsert writes products without touching the cache;
entries are cached with TTL=300 in ProductCache.get. Products updated
through bulk import serve stale data until TTL expiry. Controller updates
invalidate correctly - which is why the user's own testing, done through
the UI that uses the controller, never showed the bug.
```

```
RESIDUE: "about five minutes" -> TTL=300, exactly.
RESIDUE: staging fine -> CACHE_ENABLED=false in staging env config.
RESIDUE: "started this quarter" -> BulkImportJob first shipped this quarter
(commit history).
RESIDUE: user's "we invalidate" -> true on the path they wrote and tested;
the newer job bypasses it. Their observation survives intact.
REPRO: bulk-import one product on a cache-enabled env, read it back: stale
for 300s, fresh after. Same update via controller: fresh immediately.
```

*[The residue check is where the diagnosis earns its confidence: every symptom,
including the vague "started sometime" and the user's conflicting observation, is
explained by one mechanism, and the user's claim turned out to be correct rather than
overridden. Nothing left over.]*

```
FIX VERIFIED: invalidation added to BulkImportJob.upsert; the repro above
now reads fresh immediately on both paths. Red observed before the change,
green after.
SWEEP: checked remaining write paths for the same bypass - found a third in
the admin merge tool; fixed in the same change (C12).
```

## 7.2 A code-change trace: the pre-write checklist

Task: "Usernames with a trailing space can register, and then that user can't log in.
Trim them."

```
OBSERVABLE DIFFERENCE: after the change, registering "alice " creates the
account as "alice", and login with either form reaches that one account.
Observed current behavior: registration stores "alice " verbatim; login
trims its input before lookup, so the lookup misses the stored name.
```

*[The ticket's framing had to be verified before writing anything: reading both paths
located the asymmetry - login already trims, registration doesn't. A fix written from
the ticket alone, "add trimming to login", would have been exactly backwards.]*

```
LAYER: normalization belongs in one function both paths call. Observed:
Registration.normalize and Login.normalize are two divergent copies (login
has the trim, registration doesn't). The source of truth does not exist
yet; creating shared normalize_username() and pointing both paths at it IS
the fix. Patching registration's copy alone leaves trap C12 armed.
VERIFIED: no other code constructs usernames - grep for username writes
found exactly the 2 paths above.
UNVERIFIED: whether existing accounts already carry trailing spaces - risk
if wrong: those users remain locked out after the "fix". Resolved by
query: 3 affected rows exist; a migration joins the change.
```

*[The UNVERIFIED line forced the data question the ticket never asked. The code fix
alone would have "worked", passed review, and left three real users permanently
broken - a residue-shaped hole in a change instead of a diagnosis.]*

```
DEVIATION: none claimed - behavior for already-clean usernames is
byte-identical; the only behavioral change is the one named above.
FIX VERIFIED: regression test registers "bob ", then logs in as both "bob"
and "bob " - observed failing before the change, passing after (3.7).
Migration verified against the 3 affected rows on a staging copy.
```

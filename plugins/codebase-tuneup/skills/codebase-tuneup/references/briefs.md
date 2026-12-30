# Brief for an audit subagent

Fill in the brackets. Give each agent an area that does not overlap with the others, and no hint of what you expect to find: an agent told a theory tends to confirm it.

```
Read-only audit of [area: folders or files] in [repo path]. Do not edit, create or delete anything in the repository, and do not
run anything that writes to [user data, saves, database]. [Rules of this project that apply.]

What the project is: [two lines]. How the code is started and tested: [commands or files].

Read the files whole where you can. Report, in this order:

1. Bugs. For each: file and line, what a person does to trigger it, what goes wrong, how sure you are and why, and the guard
   you looked for and did not find. No style remarks and no "could be fragile".
2. Things that say they worked and did nothing (sent, saved, applied), and names used but never defined.
3. Code nobody uses. For each: file and lines, how many, how you searched for callers (also by string, configuration, templates
   and reflection), and who still refers to it.
4. The same thing written several times. Only when joining it would remove more than it adds.
5. Tests that prove nothing: what each one checks and which other test covers it.

Write the full list to [scratch file] and answer with the ten findings that matter most, the most harmful first. Finish with
what you did not read.
```

After the reports arrive, follow each bug in the code yourself before it enters any table. Expect to drop some.

## Second look at a claim that decides something

For a big deletion or a surprising bug, ask a fresh agent to refute it. Give it the code and the claim, not your reasoning:

```
Claim: [one sentence]. Try to prove it wrong in [repo path], read-only. Look for callers, guards and configuration that would make
it false. Answer with "stands" or "falls", and the lines that decide it.
```

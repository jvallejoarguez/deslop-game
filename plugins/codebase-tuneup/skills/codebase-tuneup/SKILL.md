---
name: codebase-tuneup
description: Full tune-up of any codebase - finds where time is lost, bugs nobody reported, dead code and useless tests, proves each finding, fixes what is safe and leaves a health report. Use it whenever someone asks to audit, clean up, tune up, speed up or "review the whole" repository, says the build, start-up, tests or CI are slow, asks what is slop or dead code, wants to know what agents keep getting wrong in a project, or asks in Spanish for "una puesta a punto", "limpiar el código", "revisar todo el proyecto" or "qué sobra aquí". For the whole repository, not for reviewing one diff or pull request.
---

# Codebase tune-up

The goal is a repository that is measurably faster and less wrong than an hour ago, with proof for each claim. Four things make the difference:

- **Bugs are worth more than lines.** A deleted file saves nobody. A lost save does.
- **Say how you know each thing: seen (you ran it), read (you followed the code to the damage) or suspected.** Agents report plausible bugs and bottlenecks with the same confidence as real ones, so never present one kind as another.
- **One big win beats thirty small ones.** Look for the thing that is slow for no good reason, not for micro-optimisations.
- **The repository belongs to someone who is working in it.** Leave their unfinished work, their data and their decisions alone.

## Agree on the reach

Take it from the request:

- **Audit** ("look at", "what's wrong with", "don't change anything"): read, measure and report. Change nothing in the repository. Experiments go in a scratch copy.
- **Tune-up** ("fix", "clean", "do it"): the same, then fix on a separate branch.

Commit, push, open a pull request or merge only as far as the user or the repository's own rules allow. Follow `CLAUDE.md`, `AGENTS.md` and similar files over anything here. Deleting code in bulk, changing what a feature does and touching production always need the user's word.

Work through the steps in order and skip what the project does not have (no CI, no database, no pull requests). Say in one line what you skipped.

## 1. Look before touching

1. Run `git status`, `git worktree list`, `git fetch` and list the recent branches. If there are uncommitted changes you did not make, never stage, stash or revert them. For a tune-up, work in a new worktree cut from the remote tip, and check which files that pending work touches: changes there will collide. For an audit, read in place. A fresh worktree or clone has no installed dependencies: do not link the user's `node_modules` or build caches into it, because builds write there. Ask before installing.
2. Read the project's rules and how it is run, tested and released. Agents obey those files, so report any rule the code contradicts.
3. Find what must not be damaged: user data, saves, `.env` files, databases, paid APIs. Decide how every run stays away from them (a scratch home folder, a test database, a dry-run flag) before the first run. If you come across a secret in the code or its history, report the file and the kind, never the value.
4. Run the whole test suite once, untouched, and keep the result with its times. Without that baseline, an old failure looks like yours. Slow suite: run it in the background and go on. No tests: use the build, the type check and the linter. If nothing can run, say so at the top of the report.

## 2. Ask the history

The agents' transcripts show what the project really costs. For Claude Code:

```bash
node <this skill's folder>/scripts/agent-time.mjs <repo> --days=90
```

It prints where the tool time went, the errors that came back in several sessions and the slowest calls. Give it the folder where the user works, not a clone. If it finds nothing, check the path once and move on. Codex keeps its own under `~/.codex/sessions`, one file per session with its folder in the first lines. In `git log`, look for the files changed and reverted most often, and use `git log -S"<code>"` to date a suspicious line.

Turn what repeats into a fix at its source: a command that fails in many sessions wants a line in `CLAUDE.md` or a script that works, and several sessions writing the same helper want it in the repository. Transcripts can hold secrets and private messages: quote counts and commands, never contents.

Claude Code deletes transcripts after 30 days unless `cleanupPeriodDays` in `~/.claude/settings.json` says otherwise. Read the current value. If it is unset or under 180, suggest raising it. It is the user's setting, so change it only if they agree.

## 3. Find the one big win

Pick what people wait for most: start-up, build, tests, the slowest request, the heaviest page. Then:

1. **Measure it** three times on a quiet machine and write the numbers down.
2. **Look first for waits somebody wrote on purpose** (timers, sleeps, splash screens, retries) and for the largest files loaded. Then split what is left until one part owns most of the time: a profiler, timestamps, or turning halves off.
3. **Prove the cause** in the smallest case that still shows it. Remove the suspect and see the time go. If the time stays, the theory is wrong: drop it and say so.
4. **Fix it** with the smallest change and measure again, same machine, same commit, same way. In an audit, do this in a scratch copy only, or stop at the cause and give the gain as an estimate.
5. **Check that nothing else changed**: the same tests pass and the same input gives the same output.

Suspect your tools too. A crash or a slowdown that only appears with a profiling flag belongs to the flag.

For tests and CI, look at the longest chain and not at the sum: run independent parts at once, start the longest first, stop waiting on the real clock, cache what is rebuilt, and stop a hung test early. Never make it faster by checking less.

## 4. Audit without changing anything

If you can read all the code yourself (roughly under 3,000 lines), do that. Otherwise split it into 3 to 5 areas and give each to a read-only subagent, with the brief in [references/briefs.md](references/briefs.md), or go through them one by one. Look in this order:

1. **Bugs**, starting with the paths where people lose something: work, money, progress, messages.
2. **Things that only pretend to work.** For every action that tells the user it worked (sent, saved, paid, applied), find the line that does it. Search for `TODO`, `mock`, `simulate` and timers standing in for work.
3. **Names used but never defined**: styles, assets, routes, settings, events.
4. **Code nobody uses, code written several times and tests that prove nothing.**

**Then check every bug yourself.** Open the code, follow the path from the trigger to the damage, and look for the guard the report missed. Drop what does not hold. Do the same with a sample of the dead code: names built from strings, reflection, configuration files, templates and public APIs all hide callers from a search. Before trusting an empty search, run it on something you know is used.

Sort dead code by what it costs to be wrong: **low** (nothing refers to it and nobody outside can reach it), **medium** (only tests or tools do, or it is served at a public address), **high** (a rewrite in disguise), and **theirs** (an old feature or look that somebody may still want). Report the last group as questions.

For tests, ask which ones have ever caught a real mistake. Good reasons to propose deleting one: it repeats another, it tests the mock, or it films something nobody looks at any more. If the project has them, list the pull requests nobody has touched in weeks and the slowest or most expensive queries. Only propose: closing and migrating are the user's call.

## 5. Fix what is proven

Skip this step in an audit.

1. **Write the check first and see it fail** on the untouched code. Include the opposite cases, so that the fix cannot pass by breaking its neighbour. If it does not fail, you have not understood the bug.
2. **Make the smallest fix** that follows what the code already promises in its names, comments and interface. When two readings are honest, take the one the user sees promised on screen, and tell them.
3. **Be careful with old tests that fail.** Find out why before correcting the expectation: among a dozen outdated checks there may be one that is right.
   A test that fails now and then needs the seed or the order that breaks it, run on both versions, before you call it chance.
4. **Look at anything visible.** If the fix changes a screen, render it before and after.
5. **Leave bulk deletions out** of the same change, above all while somebody else has work open on those files.
6. Run the checks you touched, then the whole suite once, and compare with the baseline. A new failure is yours until you have seen it fail without your change.

Keep each kind of change in its own commit, so that any of them can be reverted alone.

## 6. Leave a record

Write or update one page in the repository's documentation, for example `docs/code-health.md`, from the template in [references/report.md](references/report.md). It is what lets the next session start from here instead of repeating the audit. In an audit, write no page: the answer below is the report, and you can offer the page.

Answer the user in their language, with the most valuable result first:

- the big win, with its before and after
- the bugs, by what the user would notice, and which are fixed
- what could go, and which part is theirs to decide
- what you did not check: platforms, real use, parts nobody read
- one question, if something is waiting for them

Keep numbers honest. Say how each was measured, and do not compare runs made in different conditions as if they were a pair.

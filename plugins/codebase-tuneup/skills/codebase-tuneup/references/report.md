# Template for the code health page

Replace the page on each pass instead of adding dated layers. Leave out the sections that do not apply.

```markdown
# Code health

**[The bottom line: what was found, what is fixed, what waits.]** [Date, commit, who or which model did it.]

## Bugs
| # | What happened | Now |
[In the words of somebody who uses the product. "Now" says fixed and where, or open and why.]

## The big win
[What was slow, why, and the change.]
| | Before | After |
[Each number with how it was measured.]
Ruled out by measuring: [...]

## What could go
| Group | Where | Lines | Risk |
[Low, medium, high, or the owner's decision. Nothing here has been deleted unless it says so.]

## Tests
[To delete, to trim, to repair, and the ones that have earned their place.]

## Checks
[Suite result and time, against the baseline. Failures that were already there.]

## What the agents' history says
[Hours by activity and what was done about each. Counts and commands only, no contents.]

## Handoff
**State.** [Branches, what is merged.]
**Next task.** [Do and don't.]
**Open questions for [owner].**
**Not read or not tried.** [...]
```

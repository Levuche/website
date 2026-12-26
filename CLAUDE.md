# Claude Code notes for this repo

This repo is levuche.com, the marketing site. It is public: never commit secrets, tokens, client or
account ids, emails or anyone's personal data.

## Start here

1. Read the shared skills `levuche-skills`, then `levuche-map`. They live
   only in `Levuche/design`, and `.claude/shared-skills.mjs` copies them
   into this repo's `.claude/skills/` (git-ignored) at the start of every
   session, from `../design` when it's beside this repo or from a clone in
   `.claude/.design-cache` (design#100). So your Skill tool lists them
   with this repo's own. If it doesn't (a session started above the repos
   runs no hook), run `npm run skills` and read
   `.claude/skills/<name>/SKILL.md`. The copies are replaced on every run:
   change a shared skill only in `Levuche/design`.
2. Read README "Start here", then `docs/` (BUILDBASE, BRANCHES, DEPLOY, TESTING, DOCS, BLOG).
3. Load the skills for the job (each one's description says when).

## The rule

Whenever you fix, decide or find out something another session could run
into, **update the matching skill in the same pull request** as the work,
and say so in the PR under What changes. This repo's skills live in
`.claude/skills/<name>/SKILL.md`. A shared skill lives only in
`Levuche/design`: change it there, in a PR into `main`, and link that PR
from this one (see `levuche-skills`).

## A new section isn't done at the component

When the app offers a new or changed section, read the shared skill
`levuche-new-section` and do every step it lists for this repo: the ui
bump, `GALLERY`, its `GUIDES` entry, its component doc in Buildbase Docs
(written in dev, published by the owner), its share picture, the docs
check and search. Say in the pull request what's left, with an issue for
each. Nobody should have to ask.

Every component is tested in the scenarios in `levuche-new-section`
"Test every scenario", and each piece of work has one issue, linked or
opened first and kept current. `AGENTS.md` says the same for agents that
don't read this file.

## This repo's own skills

| Skill           | Use it for                                                                    |
| --------------- | ----------------------------------------------------------------------------- |
| `website-pages` | Routes, Buildbase content slugs, contact form, components, SEO and Lighthouse |
| `website-blog`  | Blog posts: planning, writing, the draft checker and hook, publishing         |
| `website-docs`  | Help docs: one home per fact, voice, front matter, screenshots, the review    |

Shared skills (in `Levuche/design`, used by every repo): `levuche-skills`, `levuche-map`,
`levuche-brand`, `levuche-words`, `levuche-design-system`, `levuche-release`,
`levuche-new-section`,
`levuche-live-check`, `levuche-ui-review`, `levuche-sign-in-billing`, `buildbase`, `cloudflare`,
`github`, `stripe-checkout`, `google-analytics`, `nextjs`, `testing`.

## Before you push

Branch `type/short-name` from `dev` (feature, fix, hotfix, chore, docs,
ci), run `npm run check`, `npm run build && npm run e2e`, open a PR into `dev` with the template filled. The
owner merges.

Every word people read is an everyday word: shops, teachers and creators
use Levuche, not programmers. Load the shared skill `levuche-words`, then run
`npm run skills` and `npm run words -- --base origin/dev`. CI runs the same
check and fails on a hard word in new or changed text until it's changed.

For anything people see, do the UI review in the shared skill
`levuche-ui-review` first: the layout check passes, and you have looked at
screenshots at 320, 390, 1024 and 1440 px in light and dark and put them in
the thread and the PR.

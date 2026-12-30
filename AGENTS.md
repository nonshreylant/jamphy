# Working on jamphy

Three contributors share this repo: Shreyansh, Claude and Antigravity. Read this before every task.

The live site deploys from `main` of `nonshreylant/jamphy`. It has paying users. Do not use or merge the old `jamphyadmin-cell/jamphy` repo; port anything needed from it by hand.

## Branches
- Start every task on a new branch from the latest `main`: `claude/<task>`, `antigravity/<task>` or `shreyansh/<task>`.
- Never push to `main`. Open a pull request, test the Vercel preview, then a human merges.
- Each tool works in its own clone. Never edit another tool's folder or branch.
- Say your plan before coding. When done, list the files changed and how to test by hand.

## Who owns what
| Round | Claude | Antigravity |
|---|---|---|
| 1 | Refunds, server-side Pro limits, admin tools | `/pyq` figures and image options, mobile layout |
| 2 | SEO, one domain, `/questions` server rendering | Exam mode |
| 3 | Funnel tracking | `/pricing` page and Pro prompts |

- `src/app/questions/page.js` has one editor per round: **Antigravity in 1 and 3, Claude in 2**.
- Only Claude changes `prisma/schema.prisma`, payments, login, Pro access and admin permissions.
- If you find a problem in someone else's area, report it. Don't fix it.

## Hard rules
- Never reset or drop data. Schema changes are additive and need Aaditya's approval before they run.
- Never run tests or `prisma db push` against the live database.
- Admin checks on the server use `isAdminRequest()` from `src/lib/requireAdmin.js`. Never compare the cookie or an email directly. Every server action checks for itself.
- Price and Pro access are decided on the server.
- Never send `Account` rows, tokens or unneeded user fields to the browser. Use an explicit Prisma `select`.
- AI calls use Gemini, server-side only. No secrets in code, commits or `NEXT_PUBLIC_` variables.
- Don't guess missing question content, answers or video links. List them for a human.
- No invented stats, testimonials, fake timers or fake discounts.

## Before you finish
- Run `npm run build` and `npx eslint <changed files>`.
- Check the pages you changed at 375px wide, and match the current live design.

<!-- october:canvas-guide:start -->
# Working in this app (built with October)

This project is built inside **October**, a spatial canvas where each app **screen/route shows up as its own node**. October discovers screens by scanning the route files on disk, so how you structure routes is exactly what the user sees on the canvas.

## One screen = one route file

Every screen is its own route segment under `app/` (or `src/app/`), with a default-exported component in `page.tsx`. The folder name *is* the route:
- `app/welcome/page.tsx` → `/welcome`, `app/sign-up/page.tsx` → `/sign-up`
- Use flat, lowercase, hyphenated segment names. Avoid deeply nested routes.
- Navigate between screens with `next/link` or `useRouter().push('/goals')`.

## When the user asks for a flow or multiple screens

Onboarding, a wizard, "a few screens", steps, a set of screens — **create one separate route file per screen.** Never put multiple screens inside a single component: no internal step/pager/carousel state standing in for separate screens, and no extra screen components exported from one file. One screen = one file = one route, so each shows up as its own node on the canvas.

## Dependencies

When you import a new package, add it to `package.json` in the same change (for Expo / React Native, run `npx expo install <pkg>` so it picks a compatible version and writes `package.json` for you). Anything missing from `package.json` disappears on a clean install and crashes the app.

## Working with other agents

If you're connected to October's bus (the october-bus MCP tools), you can bring on helper agents instead of doing everything yourself. When a task splits into independent parts, `add_terminal` (or `add_chat`) with an `agent` for each part — use `isolate:true` when several will touch the same repo — then drive each with `send_to_node` and coordinate via `message_peer`. A spawned agent is auto-connected to you, so you can message it right away; `wait_for_nodes` fans work back in when they finish.
<!-- october:canvas-guide:end -->

<!-- october:skills:start -->
# Skills available in this project (October)

You have the skills below installed. When the user's request matches one, follow it — the full
instructions live in the referenced `SKILL.md`; read that file before acting.

- Website Cloner (/clone-website) — when the user wants to clone/replicate/rebuild/copy a website or page, follow `.claude/skills/clone-website/SKILL.md` (needs a connected browser; pass the target URL).
<!-- october:skills:end -->

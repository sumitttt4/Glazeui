# Glaze

**React components with a real finish.** · [glazeui.xyz](https://glazeui.xyz) · [Glaze Pro](https://glazeui.xyz/pro)

108 free React components for interfaces, AI chat and voice, for React 19, Tailwind CSS 4 and shadcn/ui. Copy one, install it with one command, or hand the whole library to your coding agent over MCP. The core is Apache 2.0 licensed and stays free; [Glaze Pro](https://glazeui.xyz/pro) adds finished screens on top. **Alpha.**

![Glaze](docs/screenshots/glaze-home-v3.webp)

## What's inside

- **UI components:** buttons, forms, overlays, menus, data and navigation, restyled with one color system and one typeface (Manrope), plus originals: Tone Badge, Color Surface, Palette Picker, Option Card, Status Callout and Copy Snippet.
- **AI and voice:** Chat Window, Model Picker, Prompt Suggestions, Token Counter, Voice Orb, Live Transcript (in-browser speech to text), Voice Input, Audio Waveform, Streaming Text and Speak Button (text to speech), plus agent UI: Composer, Reasoning, Tool Steps, [Citations](https://glazeui.xyz/docs/components/citations), [Artifact Panel](https://glazeui.xyz/docs/components/artifact-panel) and [Task List](https://glazeui.xyz/docs/components/task-list).
- **Animated icons:** 65 icons built on [Hugeicons](https://github.com/hugeicons): a dashboard set of 26 (charts grow, filters slide, tiles pop in) and an everyday set of 39 (bells ring, bins open, two-state copy, menu, theme, mic and play). `AnimatedIcon` animates any Hugeicon with 18 presets.
- **Blocks:** whole screens, such as dashboards, sign-in pages and an agent workspace.
- **Rounded or square:** `data-corners="square"` on `<html>`, on a section, or on one button.
- **Four finishes:** `data-material="solid" | "glass" | "frost" | "aurora"` on `<html>` or on any element.

## Install

In a project set up with `npx shadcn@latest init` (React 19, Tailwind CSS 4):

```bash
npx shadcn@latest add https://glazeui.xyz/r/glaze.json         # the theme and four finishes, once
npx shadcn@latest add https://glazeui.xyz/r/chat-window.json   # then any component, by name
```

At the top of your main stylesheet:

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@import "@fontsource-variable/manrope";
@import "@fontsource-variable/geist-mono";
@import "./glaze.css";
@import "./materials.css";
```

In Next.js the stylesheet is `src/app/globals.css`, so the last two are `../glaze.css` and `../materials.css`.

**Then take out what shadcn wrote below them:** the `@theme`, `:root` and `.dark` blocks. They come later in the file, so they win, and you would see their grey buttons and their font instead of Glaze's. To keep your project's own colours and font, leave them in: every component follows them.

Every component page on [glazeui.xyz/components](https://glazeui.xyz/components) has its install command and full source to copy.

## Use with a coding agent

- **MCP server:** `claude mcp add --transport http glaze https://glazeui.xyz/api/mcp`. Tools to search the registry, read a component's source and get its exact install command. In Cursor: `{"mcpServers": {"glaze": {"url": "https://glazeui.xyz/api/mcp"}}}` in `.cursor/mcp.json`.
- **Any agent:** point it at [glazeui.xyz/llms.txt](https://glazeui.xyz/llms.txt), a plain-text list of every component with its install command.
- **Agent skill:** `npx skills add sumitttt4/glazeui` installs the Glaze skill from [`skills/glaze`](skills/glaze/SKILL.md), which teaches the agent to install the theme, pick components and set finishes. For Claude Code you can also copy that folder into `.claude/skills/`.

## Run locally

Node 22.12+.

```bash
git clone https://github.com/sumitttt4/glazeui.git
cd glazeui
npm ci
npm run dev        # http://localhost:5191
npm run typecheck
npm run build      # static site in dist/
```

## Deploy

`npm run build` writes `dist/`, including the registry at `dist/r/` and `dist/llms.txt`. A small Worker ([`worker/`](worker)) answers `/api/*`: the MCP server at `/api/mcp` and the Pro waitlist at `/api/waitlist`.

- **Cloudflare Workers:** `npx wrangler deploy` uses [`wrangler.jsonc`](wrangler.jsonc), which serves `dist/`, falls back to `index.html` for client-side routes and runs the Worker for `/api/*`. To keep waitlist sign-ups, create a KV namespace and bind it as `WAITLIST` (see the comment in `wrangler.jsonc`). Set `VITE_PRO_CHECKOUT_URL` at build time to send "Get early access" to a checkout.
- **Static hosts (Cloudflare Pages, Vercel):** build command `npm run build`, output directory `dist`. The registry works; `/api/mcp` and `/api/waitlist` need the Worker.

## Color, type and motion

- **Color:** named after ceramic glazes. Porcelain `#F3F5F7` in light mode and pure black `#000000` in dark, Ink `#15171C` text, Cobalt `#2445E6` as the signature, Celadon `#8FC9B6` as its partner and Oxblood `#B42318` for destructive actions. Five tones for categories (`iris`, `fern`, `clay`, `sun`, `ocean`). Set your own accent from the palette picker, or with `data-accent` and `--accent-solid` on `<html>`.
- **Type:** Manrope throughout: regular for reading, medium and semibold for controls and headings.
- **Motion:** custom ease-out curves, popovers that grow from their trigger in 180ms and close faster, buttons that scale to 0.97 on press, hover motion only on real pointers, and reduced motion respected everywhere.

## Credits

Glaze is built with [shadcn/ui](https://github.com/shadcn-ui/ui), [Base UI](https://github.com/mui/base-ui), [Solid Glass](https://github.com/deeplethe/solid-glass), [Tailwind CSS](https://github.com/tailwindlabs/tailwindcss), [Hugeicons](https://github.com/hugeicons), [Lucide](https://github.com/lucide-icons/lucide) and [Paper Shaders](https://github.com/paper-design/shaders), among others. The full list is on the [About Glaze UI](https://glazeui.xyz/docs/about) page.

## License

[Apache License 2.0](LICENSE). Copy it, change it, build on it and ship it, in personal or commercial work. If you redistribute the source, keep `LICENSE` and [`NOTICE.md`](NOTICE.md) with it and note what you changed. Parts that come from shadcn/ui and Solid Glass also remain available under their original MIT terms.

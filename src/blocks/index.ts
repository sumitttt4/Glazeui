import * as React from "react";

/**
 * The blocks: whole screens made of the components. A block is shown on the Blocks page in a frame
 * of its own (`/view/<name>`), so it gets a real window to lay itself out in.
 *
 * Glaze's own are single files at the top of this folder, and are in its registry. The ones
 * in folders are shadcn/ui's, shown here in the material; they are installed from shadcn/ui, as its
 * components are.
 */
export type Block = {
  name: string;
  title: string;
  description: string;
  category: "Agents" | "Dashboard" | "Sidebar" | "Login" | "Marketing" | "Billing";
  /** Glaze Pro: a single file in src/blocks/pro/, kept out of the public registry. */
  pro?: boolean;
  /** The states the block can be shown in (`?state=` on its frame); the first is its resting state. */
  states?: readonly ("ready" | "loading" | "empty" | "error")[];
  /** Shown first, under Featured. */
  featured?: boolean;
  /** Glaze's own, installed from its registry; otherwise shadcn/ui's, installed from there. */
  own?: boolean;
  /** Whether the block page embeds Glaze's shared Overview placeholder. */
  overview?: boolean;
  /** How tall a window it is shown in. */
  height?: number;
  /** Said beside the code, where what is shown is not quite what the command installs. */
  note?: string;
  files: { path: string; load: () => Promise<string> }[];
  component: React.LazyExoticComponent<React.ComponentType>;
};

const sources = import.meta.glob<string>(
  ["/src/blocks/**/*.tsx", "/src/blocks/**/*.json"],
  { query: "?raw", import: "default" },
);
const pages = import.meta.glob<{ default: React.ComponentType }>([
  "/src/blocks/*.tsx",
  "/src/blocks/*/page.tsx",
  "/src/blocks/pro/*.tsx",
]);

function transformSource(name: string, path: string, raw: string) {
  return (path === "page.tsx"
    ? raw.replace(/^export const (?:iframeHeight|description) = [^\n]*\n\n?/gm, "")
    : raw)
    .replaceAll(`@/blocks/${name}/`, "@/")
    .replaceAll("@/blocks/shared/", "@/shared/");
}

/** The files a block is made of, the page first, loaded lazily when inspected. */
function filesOf(name: string, own?: boolean, overview?: boolean, pro?: boolean) {
  if (own || pro) {
    const load = sources[pro ? `/src/blocks/pro/${name}.tsx` : `/src/blocks/${name}.tsx`];
    return [
      {
        path: `components/${name}.tsx`,
        load: () => load().then((raw) => transformSource(name, `components/${name}.tsx`, raw)),
      },
    ];
  }
  const prefix = `/src/blocks/${name}/`;
  const files = Object.keys(sources)
    .filter((path) => path.startsWith(prefix))
    .map((key) => {
      const path = key.slice(prefix.length);
      return {
        path,
        load: () => sources[key]().then((raw) => transformSource(name, path, raw)),
      };
    })
    .sort(
      (a, b) =>
        Number(b.path === "page.tsx") - Number(a.path === "page.tsx") ||
        a.path.localeCompare(b.path),
    );
  // The page that fills a sidebar block's empty boxes is shared by them, and shown with each.
  if (overview) {
    const loadOverview = sources["/src/blocks/shared/overview.tsx"];
    files.push({
      path: "shared/overview.tsx",
      load: () => loadOverview().then((raw) => transformSource(name, "shared/overview.tsx", raw)),
    });
  }
  return files;
}

const FILLED =
  "From shadcn/ui the page comes with empty boxes where this one has <Overview />: a page of Glaze's own, shown with the block's files.";

const block = (entry: Omit<Block, "files" | "component">): Block => {
  const files = filesOf(entry.name, entry.own, entry.overview, entry.pro);
  return {
    ...entry,
    note: entry.overview ? FILLED : undefined,
    files,
    component: React.lazy(
      pages[
        entry.pro
          ? `/src/blocks/pro/${entry.name}.tsx`
          : entry.own
            ? `/src/blocks/${entry.name}.tsx`
            : `/src/blocks/${entry.name}/page.tsx`
      ],
    ),
  };
};

const STATES = ["ready", "loading", "empty", "error"] as const;

export const blocks: Block[] = [
  block({
    name: "agent-run",
    title: "Agent run",
    description: "One agent run: its steps and tool calls, an approval it is waiting on, and what it produced",
    category: "Agents",
    pro: true,
    states: STATES,
    height: 780,
  }),
  block({
    name: "model-compare",
    title: "Model compare",
    description: "One prompt sent to three models side by side, with speed, tokens and cost, and a vote",
    category: "Agents",
    pro: true,
    states: STATES,
    height: 760,
  }),
  block({
    name: "pricing-plans",
    title: "Pricing",
    description: "Plans with a monthly and yearly switch, a recommended plan and a feature comparison",
    category: "Marketing",
    pro: true,
    states: STATES,
    height: 980,
  }),
  block({
    name: "feature-bento",
    title: "Feature bento",
    description: "A bento grid of features, each tile a small live piece of the product",
    category: "Marketing",
    pro: true,
    states: ["ready", "loading"],
    height: 820,
  }),
  block({
    name: "billing-usage",
    title: "Billing and usage",
    description: "The current plan, usage against its limits, the payment method and past invoices",
    category: "Billing",
    pro: true,
    states: STATES,
    height: 900,
  }),
  block({
    name: "workspace-onboarding",
    title: "Workspace onboarding",
    description: "Three steps to a new workspace: name and address, teammates, and a default model",
    category: "Billing",
    pro: true,
    states: ["ready", "loading", "error"],
    height: 760,
  }),
  block({
    name: "agent-approvals",
    title: "Agent approvals",
    description: "The queue of calls agents won't make on their own: who asked, how risky it is, the exact call, approve or deny",
    category: "Agents",
    pro: true,
    states: STATES,
    height: 640,
  }),
  block({
    name: "eval-results",
    title: "Eval results",
    description: "How a prompt change scored against the test set, with old and new answers for what regressed",
    category: "Agents",
    pro: true,
    states: STATES,
    height: 760,
  }),
  block({
    name: "usage-meters",
    title: "Usage meters",
    description: "Metered events per day: a list of meters, a bar chart in each meter's colour and the top customers",
    category: "Agents",
    pro: true,
    states: STATES,
    height: 760,
  }),
  block({
    name: "how-it-works",
    title: "How it works",
    description: "Steps on the left; one glass window over the Bawdi study that shows the step you are on",
    category: "Marketing",
    pro: true,
    states: ["ready", "loading"],
    height: 760,
  }),
  block({
    name: "testimonials",
    title: "Testimonials",
    description: "One customer at a time: their quote, and the number that changed for them on glass over Kolam",
    category: "Marketing",
    pro: true,
    states: STATES,
    height: 820,
  }),
  block({
    name: "waitlist-hero",
    title: "Waitlist hero",
    description: "A launch hero over the Diya study: headline, one email field, and an approval card you can answer",
    category: "Marketing",
    pro: true,
    states: ["ready", "loading", "error"],
    height: 820,
  }),
  block({
    name: "checkout",
    title: "Checkout",
    description: "Seats, credits and tax on a tinted summary, then card, UPI or PayPal; a declined card says what to do",
    category: "Billing",
    pro: true,
    states: ["ready", "loading", "error"],
    height: 760,
  }),
  block({
    name: "sign-in",
    title: "Sign in",
    description: "Providers, email and password with a magic link fallback, beside the Genda study under glass",
    category: "Billing",
    pro: true,
    states: ["ready", "loading", "error"],
    height: 820,
  }),
  block({
    name: "team-members",
    title: "Team members",
    description: "Seats against the plan, invites, roles you can change and pending invites in one list",
    category: "Billing",
    pro: true,
    states: STATES,
    height: 760,
  }),
  block({
    name: "tool-permissions",
    title: "Tool permissions",
    description: "A grid of agents and tools where each cell is Allow, Ask or Never, with a save bar that says which changes loosen a rule",
    category: "Agents",
    pro: true,
    states: STATES,
    height: 620,
  }),
  block({
    name: "changelog",
    title: "Changelog",
    description: "Releases down one line with dates in the margin; only new things carry the accent",
    category: "Marketing",
    pro: true,
    states: STATES,
    height: 900,
  }),
  block({
    name: "faq",
    title: "FAQ",
    description: "Questions grouped by decision, a search that highlights matches, and a person to write to",
    category: "Marketing",
    pro: true,
    states: STATES,
    height: 820,
  }),
  block({
    name: "sign-up",
    title: "Sign up",
    description: "Three fields, password rules said in words, a workspace name filled from the email, and the free plan beside it",
    category: "Billing",
    pro: true,
    states: ["ready", "loading", "error"],
    height: 720,
  }),
  block({
    name: "two-factor",
    title: "Two-factor",
    description: "Six digits checked as the last one lands, a backup code, a resend that waits, and tries left on a wrong code",
    category: "Billing",
    pro: true,
    states: ["ready", "loading", "error"],
    height: 620,
  }),
  block({
    name: "invite-accept",
    title: "Invite accept",
    description: "Who invited you, to what, and what the role can and can't do before you join",
    category: "Billing",
    pro: true,
    states: STATES,
    height: 680,
  }),
  block({
    name: "trace-waterfall",
    title: "Trace waterfall",
    description: "One run's spans on a shared clock, the slowest tool call named, and what each span took in, gave back and cost",
    category: "Agents",
    pro: true,
    states: STATES,
    height: 720,
  }),
  block({
    name: "knowledge-sources",
    title: "Knowledge sources",
    description: "What an agent can read, documents that failed with the reason in words, and a question to test retrieval",
    category: "Agents",
    pro: true,
    states: STATES,
    height: 640,
  }),
  block({
    name: "prompt-versions",
    title: "Prompt versions",
    description: "A prompt's history with eval scores, the line diff against live, and a promote that asks first when the score drops",
    category: "Agents",
    pro: true,
    states: STATES,
    height: 600,
  }),
  block({
    name: "integrations",
    title: "Integrations",
    description: "A searchable directory where each integration says what an agent reads, changes and always asks about",
    category: "Marketing",
    pro: true,
    states: STATES,
    height: 860,
  }),
  block({
    name: "agent-workspace",
    title: "Agent workspace",
    description:
      "A workspace where an agent works: sessions, the thread, files and background tasks",
    category: "Agents",
    featured: true,
    own: true,
  }),
  block({
    name: "dashboard-01",
    title: "Dashboard",
    description: "A dashboard with sidebar, charts and data table",
    category: "Dashboard",
    featured: true,
    height: 860,
  }),
  block({
    name: "sidebar-07",
    title: "Sidebar",
    description: "A sidebar that collapses to icons",
    category: "Sidebar",
    featured: true,
    overview: true,
  }),
  block({
    name: "sidebar-03",
    title: "Sidebar",
    description: "A sidebar with submenus",
    category: "Sidebar",
    overview: true,
  }),
  block({
    name: "sidebar-08",
    title: "Sidebar",
    description: "An inset sidebar with secondary navigation",
    category: "Sidebar",
    overview: true,
  }),
  block({
    name: "sidebar-15",
    title: "Sidebar",
    description: "A left and right sidebar",
    category: "Sidebar",
    overview: true,
  }),
  block({
    name: "sidebar-16",
    title: "Sidebar",
    description: "A sidebar with a sticky site header",
    category: "Sidebar",
    overview: true,
  }),
  block({
    name: "login-04",
    title: "Login",
    description: "A login page with form and image",
    category: "Login",
    featured: true,
  }),
  block({
    name: "login-03",
    title: "Login",
    description: "A login page with a muted background color",
    category: "Login",
  }),
  block({
    name: "login-02",
    title: "Login",
    description: "A two column login page with a cover image",
    category: "Login",
  }),
  block({
    name: "login-05",
    title: "Login",
    description: "A simple email-only login page",
    category: "Login",
  }),
  block({
    name: "signup-03",
    title: "Signup",
    description: "A signup page with a muted background color",
    category: "Login",
  }),
  block({
    name: "signup-04",
    title: "Signup",
    description: "A signup page with form and image",
    category: "Login",
  }),
];

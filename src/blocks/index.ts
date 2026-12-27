import * as React from "react";

import { later } from "@/site/later";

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
    component: later(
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
    name: "agent-workspace",
    title: "Agent workspace",
    description:
      "A workspace where an agent works: sessions, the thread, files and background tasks",
    category: "Agents",
    featured: true,
    own: true,
  }),
  block({
    name: "agent-approvals",
    title: "Agent approvals",
    description: "The queue of calls agents won't make on their own: who asked, how risky it is, the exact call, approve or deny",
    category: "Agents",
    own: true,
    featured: true,
    states: ["ready", "loading", "empty", "error"],
    height: 640,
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
    title: "Sidebar 07",
    description: "A sidebar that collapses to icons",
    category: "Sidebar",
    featured: true,
    overview: true,
  }),
  block({
    name: "sidebar-03",
    title: "Sidebar 03",
    description: "A sidebar with submenus",
    category: "Sidebar",
    overview: true,
  }),
  block({
    name: "sidebar-08",
    title: "Sidebar 08",
    description: "An inset sidebar with secondary navigation",
    category: "Sidebar",
    overview: true,
  }),
  block({
    name: "sidebar-15",
    title: "Sidebar 15",
    description: "A left and right sidebar",
    category: "Sidebar",
    overview: true,
  }),
  block({
    name: "sidebar-16",
    title: "Sidebar 16",
    description: "A sidebar with a sticky site header",
    category: "Sidebar",
    overview: true,
  }),
  block({
    name: "login-04",
    title: "Login 04",
    description: "A login page with form and image",
    category: "Login",
    featured: true,
  }),
  block({
    name: "login-03",
    title: "Login 03",
    description: "A login page with a muted background color",
    category: "Login",
  }),
  block({
    name: "login-02",
    title: "Login 02",
    description: "A two column login page with a cover image",
    category: "Login",
  }),
  block({
    name: "login-05",
    title: "Login 05",
    description: "A simple email-only login page",
    category: "Login",
  }),
  block({
    name: "signup-03",
    title: "Sign up 03",
    description: "A signup page with a muted background color",
    category: "Login",
  }),
  block({
    name: "signup-04",
    title: "Sign up 04",
    description: "A signup page with form and image",
    category: "Login",
  }),
];

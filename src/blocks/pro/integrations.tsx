import * as React from "react"
import { Alert02Icon, ArrowRight01Icon, Search01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

type IconProps = { className?: string }
const icon = (svg: IconSvgElement) =>
  function Icon({ className }: IconProps) {
    return <HugeiconsIcon icon={svg} strokeWidth={1.8} className={cn("size-4", className)} aria-hidden />
  }
const AlertIcon = icon(Alert02Icon)
const ArrowIcon = icon(ArrowRight01Icon)
const SearchIcon = icon(Search01Icon)

/**
 * Integrations: the directory page a marketing site keeps for "does it work with ours?". Search
 * and a few kinds narrow it; each card says in one line what an agent can do there. Picking one
 * opens what it can read, what it can change, and what always waits for a person: the question
 * a buyer is really asking.
 *
 * `loading` while the directory loads, `empty` a search with no match and a way to ask for it,
 * `error` a directory that did not load. Monograms stand in for logos; swap in your own marks.
 */

/** Brand marks from Simple Icons (CC0) on each brand's own colour. Each belongs to its owner. */
const LOGOS: Record<string, { color: string; d: string }> = {
  Discord: { color: "#5865F2", d: "M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z" },
  Gmail: { color: "#EA4335", d: "M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z" },
  Zendesk: { color: "#03363D", d: "M12.914 2.904V16.29L24 2.905H12.914zM0 2.906C0 5.966 2.483 8.45 5.543 8.45s5.542-2.484 5.543-5.544H0zm11.086 4.807L0 21.096h11.086V7.713zm7.37 7.84c-3.063 0-5.542 2.48-5.542 5.543H24c0-3.06-2.48-5.543-5.543-5.543z" },
  Intercom: { color: "#1F8DED", d: "M21 0H3C1.343 0 0 1.343 0 3v18c0 1.658 1.343 3 3 3h18c1.658 0 3-1.342 3-3V3c0-1.657-1.342-3-3-3zm-5.801 4.399c0-.44.36-.8.802-.8.44 0 .8.36.8.8v10.688c0 .442-.36.801-.8.801-.443 0-.802-.359-.802-.801V4.399zM11.2 3.994c0-.44.357-.799.8-.799s.8.359.8.799v11.602c0 .44-.357.8-.8.8s-.8-.36-.8-.8V3.994zm-4 .405c0-.44.359-.8.799-.8.443 0 .802.36.802.8v10.688c0 .442-.36.801-.802.801-.44 0-.799-.359-.799-.801V4.399zM3.199 6c0-.442.36-.8.802-.8.44 0 .799.358.799.8v7.195c0 .441-.359.8-.799.8-.443 0-.802-.36-.802-.8V6zM20.52 18.202c-.123.105-3.086 2.593-8.52 2.593-5.433 0-8.397-2.486-8.521-2.593-.335-.288-.375-.792-.086-1.128.285-.334.79-.375 1.125-.09.047.041 2.693 2.211 7.481 2.211 4.848 0 7.456-2.186 7.479-2.207.334-.289.839-.25 1.128.086.289.336.25.84-.086 1.128zm.281-5.007c0 .441-.36.8-.801.8-.441 0-.801-.36-.801-.8V6c0-.442.361-.8.801-.8.441 0 .801.357.801.8v7.195z" },
  Stripe: { color: "#635BFF", d: "M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.664-1.305 2.525-3.236 2.525-5.732 0-4.128-2.524-5.851-6.594-7.305h.003z" },
  Razorpay: { color: "#3395FF", d: "M22.436 0l-11.91 7.773-1.174 4.276 6.625-4.297L11.65 24h4.391l6.395-24zM14.26 10.098L3.389 17.166 1.564 24h9.008l3.688-13.902Z" },
  Postgres: { color: "#336791", d: "M23.5594 14.7228a.5269.5269 0 0 0-.0563-.1191c-.139-.2632-.4768-.3418-1.0074-.2321-1.6533.3411-2.2935.1312-2.5256-.0191 1.342-2.0482 2.445-4.522 3.0411-6.8297.2714-1.0507.7982-3.5237.1222-4.7316a1.5641 1.5641 0 0 0-.1509-.235C21.6931.9086 19.8007.0248 17.5099.0005c-1.4947-.0158-2.7705.3461-3.1161.4794a9.449 9.449 0 0 0-.5159-.0816 8.044 8.044 0 0 0-1.3114-.1278c-1.1822-.0184-2.2038.2642-3.0498.8406-.8573-.3211-4.7888-1.645-7.2219.0788C.9359 2.1526.3086 3.8733.4302 6.3043c.0409.818.5069 3.334 1.2423 5.7436.4598 1.5065.9387 2.7019 1.4334 3.582.553.9942 1.1259 1.5933 1.7143 1.7895.4474.1491 1.1327.1441 1.8581-.7279.8012-.9635 1.5903-1.8258 1.9446-2.2069.4351.2355.9064.3625 1.39.3772a.0569.0569 0 0 0 .0004.0041 11.0312 11.0312 0 0 0-.2472.3054c-.3389.4302-.4094.5197-1.5002.7443-.3102.064-1.1344.2339-1.1464.8115-.0025.1224.0329.2309.0919.3268.2269.4231.9216.6097 1.015.6331 1.3345.3335 2.5044.092 3.3714-.6787-.017 2.231.0775 4.4174.3454 5.0874.2212.5529.7618 1.9045 2.4692 1.9043.2505 0 .5263-.0291.8296-.0941 1.7819-.3821 2.5557-1.1696 2.855-2.9059.1503-.8707.4016-2.8753.5388-4.1012.0169-.0703.0357-.1207.057-.1362.0007-.0005.0697-.0471.4272.0307a.3673.3673 0 0 0 .0443.0068l.2539.0223.0149.001c.8468.0384 1.9114-.1426 2.5312-.4308.6438-.2988 1.8057-1.0323 1.5951-1.6698zM2.371 11.8765c-.7435-2.4358-1.1779-4.8851-1.2123-5.5719-.1086-2.1714.4171-3.6829 1.5623-4.4927 1.8367-1.2986 4.8398-.5408 6.108-.13-.0032.0032-.0066.0061-.0098.0094-2.0238 2.044-1.9758 5.536-1.9708 5.7495-.0002.0823.0066.1989.0162.3593.0348.5873.0996 1.6804-.0735 2.9184-.1609 1.1504.1937 2.2764.9728 3.0892.0806.0841.1648.1631.2518.2374-.3468.3714-1.1004 1.1926-1.9025 2.1576-.5677.6825-.9597.5517-1.0886.5087-.3919-.1307-.813-.5871-1.2381-1.3223-.4796-.839-.9635-2.0317-1.4155-3.5126zm6.0072 5.0871c-.1711-.0428-.3271-.1132-.4322-.1772.0889-.0394.2374-.0902.4833-.1409 1.2833-.2641 1.4815-.4506 1.9143-1.0002.0992-.126.2116-.2687.3673-.4426a.3549.3549 0 0 0 .0737-.1298c.1708-.1513.2724-.1099.4369-.0417.156.0646.3078.26.3695.4752.0291.1016.0619.2945-.0452.4444-.9043 1.2658-2.2216 1.2494-3.1676 1.0128zm2.094-3.988-.0525.141c-.133.3566-.2567.6881-.3334 1.003-.6674-.0021-1.3168-.2872-1.8105-.8024-.6279-.6551-.9131-1.5664-.7825-2.5004.1828-1.3079.1153-2.4468.079-3.0586-.005-.0857-.0095-.1607-.0122-.2199.2957-.2621 1.6659-.9962 2.6429-.7724.4459.1022.7176.4057.8305.928.5846 2.7038.0774 3.8307-.3302 4.7363-.084.1866-.1633.3629-.2311.5454zm7.3637 4.5725c-.0169.1768-.0358.376-.0618.5959l-.146.4383a.3547.3547 0 0 0-.0182.1077c-.0059.4747-.054.6489-.115.8693-.0634.2292-.1353.4891-.1794 1.0575-.11 1.4143-.8782 2.2267-2.4172 2.5565-1.5155.3251-1.7843-.4968-2.0212-1.2217a6.5824 6.5824 0 0 0-.0769-.2266c-.2154-.5858-.1911-1.4119-.1574-2.5551.0165-.5612-.0249-1.9013-.3302-2.6462.0044-.2932.0106-.5909.019-.8918a.3529.3529 0 0 0-.0153-.1126 1.4927 1.4927 0 0 0-.0439-.208c-.1226-.4283-.4213-.7866-.7797-.9351-.1424-.059-.4038-.1672-.7178-.0869.067-.276.1831-.5875.309-.9249l.0529-.142c.0595-.16.134-.3257.213-.5012.4265-.9476 1.0106-2.2453.3766-5.1772-.2374-1.0981-1.0304-1.6343-2.2324-1.5098-.7207.0746-1.3799.3654-1.7088.5321a5.6716 5.6716 0 0 0-.1958.1041c.0918-1.1064.4386-3.1741 1.7357-4.4823a4.0306 4.0306 0 0 1 .3033-.276.3532.3532 0 0 0 .1447-.0644c.7524-.5706 1.6945-.8506 2.802-.8325.4091.0067.8017.0339 1.1742.081 1.939.3544 3.2439 1.4468 4.0359 2.3827.8143.9623 1.2552 1.9315 1.4312 2.4543-1.3232-.1346-2.2234.1268-2.6797.779-.9926 1.4189.543 4.1729 1.2811 5.4964.1353.2426.2522.4522.2889.5413.2403.5825.5515.9713.7787 1.2552.0696.087.1372.1714.1885.245-.4008.1155-1.1208.3825-1.0552 1.717-.0123.1563-.0423.4469-.0834.8148-.0461.2077-.0702.4603-.0994.7662zm.8905-1.6211c-.0405-.8316.2691-.9185.5967-1.0105a2.8566 2.8566 0 0 0 .135-.0406 1.202 1.202 0 0 0 .1342.103c.5703.3765 1.5823.4213 3.0068.1344-.2016.1769-.5189.3994-.9533.6011-.4098.1903-1.0957.333-1.7473.3636-.7197.0336-1.0859-.0807-1.1721-.151zm.5695-9.2712c-.0059.3508-.0542.6692-.1054 1.0017-.055.3576-.112.7274-.1264 1.1762-.0142.4368.0404.8909.0932 1.3301.1066.887.216 1.8003-.2075 2.7014a3.5272 3.5272 0 0 1-.1876-.3856c-.0527-.1276-.1669-.3326-.3251-.6162-.6156-1.1041-2.0574-3.6896-1.3193-4.7446.3795-.5427 1.3408-.5661 2.1781-.463zm.2284 7.0137a12.3762 12.3762 0 0 0-.0853-.1074l-.0355-.0444c.7262-1.1995.5842-2.3862.4578-3.4385-.0519-.4318-.1009-.8396-.0885-1.2226.0129-.4061.0666-.7543.1185-1.0911.0639-.415.1288-.8443.1109-1.3505.0134-.0531.0188-.1158.0118-.1902-.0457-.4855-.5999-1.938-1.7294-3.253-.6076-.7073-1.4896-1.4972-2.6889-2.0395.5251-.1066 1.2328-.2035 2.0244-.1859 2.0515.0456 3.6746.8135 4.8242 2.2824a.908.908 0 0 1 .0667.1002c.7231 1.3556-.2762 6.2751-2.9867 10.5405zm-8.8166-6.1162c-.025.1794-.3089.4225-.6211.4225a.5821.5821 0 0 1-.0809-.0056c-.1873-.026-.3765-.144-.5059-.3156-.0458-.0605-.1203-.178-.1055-.2844.0055-.0401.0261-.0985.0925-.1488.1182-.0894.3518-.1226.6096-.0867.3163.0441.6426.1938.6113.4186zm7.9305-.4114c.0111.0792-.049.201-.1531.3102-.0683.0717-.212.1961-.4079.2232a.5456.5456 0 0 1-.075.0052c-.2935 0-.5414-.2344-.5607-.3717-.024-.1765.2641-.3106.5611-.352.297-.0414.6111.0088.6356.1851z" },
  BigQuery: { color: "#4285F4", d: "M5.676 10.595h2.052v5.244a5.892 5.892 0 0 1-2.052-2.088v-3.156zm18.179 10.836a.504.504 0 0 1 0 .708l-1.716 1.716a.504.504 0 0 1-.708 0l-4.248-4.248a.206.206 0 0 1-.007-.007c-.02-.02-.028-.045-.043-.066a10.736 10.736 0 0 1-6.334 2.065C4.835 21.599 0 16.764 0 10.799S4.835 0 10.8 0s10.799 4.835 10.799 10.8c0 2.369-.772 4.553-2.066 6.333.025.017.052.028.074.05l4.248 4.248zm-5.028-10.632a8.015 8.015 0 1 0-8.028 8.028h.024a8.016 8.016 0 0 0 8.004-8.028zm-4.86 4.98a6.002 6.002 0 0 0 2.04-2.184v-1.764h-2.04v3.948zm-4.5.948c.442.057.887.08 1.332.072.4.025.8.025 1.2 0V7.692H9.468v9.035z" },
  GitHub: { color: "#181717", d: "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" },
  Linear: { color: "#5E6AD2", d: "M2.886 4.18A11.982 11.982 0 0 1 11.99 0C18.624 0 24 5.376 24 12.009c0 3.64-1.62 6.903-4.18 9.105L2.887 4.18ZM1.817 5.626l16.556 16.556c-.524.33-1.075.62-1.65.866L.951 7.277c.247-.575.537-1.126.866-1.65ZM.322 9.163l14.515 14.515c-.71.172-1.443.282-2.195.322L0 11.358a12 12 0 0 1 .322-2.195Zm-.17 4.862 9.823 9.824a12.02 12.02 0 0 1-9.824-9.824Z" },
}

type BlockState = "ready" | "loading" | "empty" | "error"
type Kind = "Messaging" | "Support" | "Payments" | "Data" | "Code"

type Integration = { name: string; kind: Kind; line: string; reads: string[]; writes: string[]; asks: string[]; by: "Official" | "Community" }

const INTEGRATIONS: Integration[] = [
  { name: "Discord", kind: "Messaging", line: "Post updates and answer approvals from a channel.", reads: ["Channels you add it to"], writes: ["Messages as the app"], asks: ["Messages that ping everyone"], by: "Official" },
  { name: "Gmail", kind: "Messaging", line: "Draft replies and send them once you agree.", reads: ["Threads with a label you choose"], writes: ["Drafts"], asks: ["Sending any email"], by: "Official" },
  { name: "Zendesk", kind: "Support", line: "Read tickets, reply, and tag what it handled.", reads: ["Tickets and help center"], writes: ["Replies, tags, internal notes"], asks: ["Closing a ticket"], by: "Official" },
  { name: "Intercom", kind: "Support", line: "Answer conversations and hand off with a summary.", reads: ["Conversations, articles"], writes: ["Replies, notes"], asks: ["Replies to VIP customers"], by: "Community" },
  { name: "Stripe", kind: "Payments", line: "Look up charges and issue refunds within a limit.", reads: ["Customers, charges, invoices"], writes: ["Refunds under your limit"], asks: ["Refunds over the limit", "Cancelling a subscription"], by: "Official" },
  { name: "Razorpay", kind: "Payments", line: "Check payments and refunds in rupees.", reads: ["Payments, refunds"], writes: ["Refunds under your limit"], asks: ["Refunds over the limit"], by: "Community" },
  { name: "Postgres", kind: "Data", line: "Query with a read-only role, or write with approval.", reads: ["Schemas you allow"], writes: ["Nothing by default"], asks: ["Any write or DDL"], by: "Official" },
  { name: "BigQuery", kind: "Data", line: "Answer questions from your warehouse.", reads: ["Datasets you allow"], writes: ["Saved queries"], asks: ["Queries over 10 GB"], by: "Official" },
  { name: "GitHub", kind: "Code", line: "Open pull requests and review diffs.", reads: ["Repos you install it on"], writes: ["Branches, pull requests, comments"], asks: ["Merging", "Anything on main"], by: "Official" },
  { name: "Linear", kind: "Code", line: "File issues from conversations and keep them updated.", reads: ["Teams you add"], writes: ["Issues, comments"], asks: ["Closing an issue"], by: "Community" },
]

const KINDS: ("All" | Kind)[] = ["All", "Messaging", "Support", "Payments", "Data", "Code"]

function usePreviewState(): BlockState {
  const v = new URLSearchParams(window.location.search).get("state")
  return v === "loading" || v === "empty" || v === "error" ? v : "ready"
}

export function Integrations({ state = "ready" }: { state?: BlockState }) {
  const [kind, setKind] = React.useState<(typeof KINDS)[number]>("All")
  const [q, setQ] = React.useState("")
  const [open, setOpen] = React.useState<string | null>("Stripe")
  const [requested, setRequested] = React.useState(false)
  React.useEffect(() => { setKind("All"); setQ(state === "empty" ? "Freshdesk" : ""); setOpen(state === "ready" ? "Stripe" : null); setRequested(false) }, [state])

  const list = INTEGRATIONS.filter((i) => (kind === "All" || i.kind === kind) && (i.name + i.line).toLowerCase().includes(q.trim().toLowerCase()))
  const picked = INTEGRATIONS.find((i) => i.name === open)

  return (
    <div data-pro className="min-h-svh bg-background px-4 py-14 md:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="max-w-xl">
          <h2 className="text-3xl font-semibold tracking-tight">Works with what you run</h2>
          <p className="mt-3 text-[15px] text-muted-foreground">Every integration says what an agent can read, what it can change, and what always waits for a person.</p>
        </header>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <label className="flex h-9 w-full items-center gap-2 rounded-lg border border-input bg-card px-3 focus-within:ring-2 focus-within:ring-ring/40 sm:w-64">
            <SearchIcon className="size-3.5 text-muted-foreground" />
            <span className="sr-only">Search integrations</span>
            <input value={q} onChange={(e) => { setQ(e.target.value); setRequested(false) }} placeholder="Search" className="flex-1 bg-transparent text-[13px] outline-none" />
          </label>
          <div role="tablist" aria-label="Kind" className="flex flex-wrap gap-1">
            {KINDS.map((k) => (
              <button key={k} role="tab" aria-selected={kind === k} onClick={() => setKind(k)} className={cn("rounded-full px-3 py-1.5 text-[13px] transition-colors", kind === k ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground")}>{k}</button>
            ))}
          </div>
        </div>

        {state === "loading" ? (
          <div aria-busy="true" aria-label="Loading integrations" className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => <div key={i} className="bg-card space-y-3 rounded-xl border border-border p-4"><Skeleton className="size-9 rounded-lg" /><Skeleton className="h-3 w-24" /><Skeleton className="h-3 w-full" /></div>)}
          </div>
        ) : state === "error" ? (
          <div role="alert" className="mt-6 rounded-xl border border-dashed border-border px-6 py-14 text-center">
            <AlertIcon className="mx-auto size-5 text-muted-foreground" />
            <p className="mt-3 text-sm font-medium">The directory didn't load</p>
            <p className="mt-1 text-[13px] text-muted-foreground">Every integration is also listed in the docs.</p>
            <div className="mt-5 flex justify-center gap-2"><Button size="sm" variant="outline">Try again</Button><Button size="sm" variant="ghost">Open the docs</Button></div>
          </div>
        ) : list.length === 0 ? (
          <div role="status" className="mt-6 rounded-xl border border-dashed border-border px-6 py-14 text-center">
            <p className="text-sm font-medium">No “{q.trim()}” yet</p>
            {requested ? (
              <p className="mt-1 text-[13px] text-muted-foreground">Asked. We build the most-requested one each month and email everyone who asked.</p>
            ) : (
              <>
                <p className="mt-1 text-[13px] text-muted-foreground">Ask for it, or connect it yourself with any HTTP API and a schema.</p>
                <div className="mt-5 flex justify-center gap-2"><Button size="sm" onClick={() => setRequested(true)}>Ask for {q.trim() || "it"}</Button><Button size="sm" variant="ghost">Use the HTTP tool</Button></div>
              </>
            )}
          </div>
        ) : (
          <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
            <ul className="grid gap-3 sm:grid-cols-2">
              {list.map((i) => {
                const on = i.name === open
                return (
                  <li key={i.name}>
                    <button onClick={() => setOpen(on ? null : i.name)} aria-pressed={on} className={cn("bg-card group flex h-full w-full flex-col rounded-xl border p-4 text-left transition-colors", on ? "border-foreground/40" : "border-border hover:border-foreground/20")}>
                      <span className="flex w-full items-center gap-3">
                        <Logo name={i.name} className="size-9" />
                        <span className="flex-1">
                          <span className="block text-[13.5px] font-medium">{i.name}</span>
                          <span className="block text-xs text-muted-foreground">{i.kind}{i.by === "Community" && " · Community"}</span>
                        </span>
                        <ArrowIcon className={cn("size-3.5 text-muted-foreground transition-transform", on ? "translate-x-0.5 text-foreground" : "opacity-0 group-hover:opacity-100")} />
                      </span>
                      <span className="mt-3 text-[13px] leading-snug text-muted-foreground">{i.line}</span>
                    </button>
                  </li>
                )
              })}
            </ul>

            <aside aria-live="polite" className="bg-card rounded-xl border border-border p-5 lg:sticky lg:top-6">
              {picked ? (
                <>
                  <div className="flex items-center gap-3">
                    <Logo name={picked.name} className="size-10" />
                    <div><h3 className="text-[15px] font-semibold">{picked.name}</h3><p className="text-xs text-muted-foreground">{picked.by} integration</p></div>
                  </div>
                  <Rules title="Reads" items={picked.reads} />
                  <Rules title="Changes" items={picked.writes} />
                  <Rules title="Always asks first" items={picked.asks} strong />
                  <Button className="mt-6 w-full">Connect {picked.name}</Button>
                </>
              ) : (
                <p className="text-[13px] text-muted-foreground">Pick an integration to see what an agent can read, change, and must ask about.</p>
              )}
            </aside>
          </div>
        )}
      </div>
    </div>
  )
}

function Rules({ title, items, strong }: { title: string; items: string[]; strong?: boolean }) {
  return (
    <div className="mt-5 border-t border-border pt-4">
      <p className="text-xs text-muted-foreground">{title}</p>
      <ul className="mt-2 space-y-1 text-[13px]">{items.map((x) => <li key={x} className={cn(strong && "font-medium")}>{x}</li>)}</ul>
    </div>
  )
}

export default function IntegrationsBlock() {
  return <Integrations state={usePreviewState()} />
}

function Logo({ name, className }: { name: string; className?: string }) {
  const logo = LOGOS[name]
  if (!logo) return <span aria-hidden className={cn("grid shrink-0 place-items-center rounded-lg border border-border bg-muted/50 text-[13px] font-semibold", className)}>{name.slice(0, 2)}</span>
  return (
    <span aria-hidden className={cn("grid shrink-0 place-items-center rounded-lg text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12),inset_0_1px_0_rgb(255_255_255/0.18)]", className)} style={{ background: logo.color }}>
      <svg viewBox="0 0 24 24" className="size-[48%] fill-current"><path d={logo.d} /></svg>
    </span>
  )
}

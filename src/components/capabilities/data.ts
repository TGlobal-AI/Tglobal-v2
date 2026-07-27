/* Content for the Living System capabilities section.
 *
 * RULES FOR EDITING:
 *   • Metrics must trace to published numbers in src/app/work/data.ts —
 *     never invent figures here.
 *   • Captions are POV claims (stance, not statistics). Keep them under
 *     ~70 chars so ScrambleSwap resolves quickly on industry change.
 */

export type IndustryKey = "all" | "healthcare" | "fintech" | "supply";

export interface Industry {
  readonly key: IndustryKey;
  readonly label: string;
}

export const INDUSTRIES: readonly Industry[] = [
  { key: "all", label: "All systems" },
  { key: "healthcare", label: "Healthcare" },
  { key: "fintech", label: "Fintech" },
  { key: "supply", label: "Supply chain" },
] as const;

export type NodeKey = "erp" | "crm" | "billing" | "inventory" | "healthcare";

export interface CapabilityNode {
  readonly key: NodeKey;
  readonly label: string;
  /** Caption per industry view — swapped via ScrambleSwap. */
  readonly captions: Readonly<Record<IndustryKey, string>>;
}

export const CAPABILITY_NODES: readonly CapabilityNode[] = [
  {
    key: "healthcare",
    label: "Healthcare",
    captions: {
      all: "HIPAA-first platforms, shipped at sprint speed.",
      healthcare: "PHI handling, payer integrations, audit trails — end to end.",
      fintech: "Compliance discipline borrowed from healthcare-grade systems.",
      supply: "Regulated-industry rigor, applied to your chain.",
    },
  },
  {
    key: "erp",
    label: "ERP",
    captions: {
      all: "Operations systems shaped around how your teams actually run.",
      healthcare: "Audit-ready operations — every workflow leaves a trail.",
      fintech: "Back-office rails that reconcile, not approximate.",
      supply: "Floor-to-ledger operations in one system.",
    },
  },
  {
    key: "billing",
    label: "Billing",
    captions: {
      all: "Engines that survive real revenue models.",
      healthcare: "Claims-grade billing — 837P-validated before it leaves.",
      fintech: "Usage-based, EMI, hybrid — metered and reconciled.",
      supply: "Multi-party settlement without spreadsheet duct tape.",
    },
  },
  {
    key: "crm",
    label: "CRM",
    captions: {
      all: "Pipeline and retention tooling your team owns outright.",
      healthcare: "Patient and payer relationships, handled with PHI care.",
      fintech: "Onboarding-to-retention flows, no per-seat lock-in.",
      supply: "Dealers and distributors on one source of truth.",
    },
  },
  {
    key: "inventory",
    label: "Inventory",
    captions: {
      all: "Real-time stock truth across warehouses and channels.",
      healthcare: "Consumables and cold-chain, tracked to the unit.",
      fintech: "Asset registers your auditors will love.",
      supply: "Lifecycle visibility from inbound to install.",
    },
  },
] as const;

/** Which nodes carry full emphasis per industry view; the rest dim.
    The spine never dims — integration is constant, context is not. */
export const EMPHASIS: Readonly<Record<IndustryKey, readonly NodeKey[]>> = {
  all: ["erp", "crm", "billing", "inventory", "healthcare"],
  healthcare: ["healthcare", "billing"],
  fintech: ["billing", "crm"],
  supply: ["inventory", "erp"],
} as const;

/* MedCollect results — verbatim from src/app/work/data.ts resultStats. */
export const STAGE_METRICS = [
  { value: 12, prefix: "<", suffix: "s", label: "avg claim submission" },
  { value: 90, suffix: "%+", label: "first-pass yield" },
  { value: 60, suffix: "%", label: "cut in billing overhead" },
] as const;

/* ── Diagram geometry — single source of truth shared by the SVG
   diagram AND the canvas particle layer, so the two can never drift.
   Coordinates live in the 760×520 viewBox space; the particle canvas
   maps them to pixels at render time. ── */
export const DIAGRAM_VIEWBOX = { w: 760, h: 520 } as const;
export const DIAGRAM_HUB = { x: 380, y: 268 } as const;
export const DIAGRAM_NODE_POS: Readonly<Record<NodeKey, { x: number; y: number }>> = {
  healthcare: { x: 380, y: 78 },
  erp: { x: 128, y: 168 },
  billing: { x: 632, y: 168 },
  crm: { x: 128, y: 402 },
  inventory: { x: 632, y: 402 },
} as const;

/* Particle palette — HARD-CODED per the palette rule (brand + ink
   only; lavender is invisible on paper white). Alpha variance comes
   from the particle system, not extra colors. */
export const PARTICLE_COLORS = ["#4B28FF", "#0A0A14"] as const;

/* Seam ribbon tokens — capability + proof vocabulary, all published. */
export const SEAM_TOKENS = [
  "One spine",
  "ERP",
  "CRM",
  "Billing",
  "Inventory",
  "HIPAA-first",
  "10 clients",
  "9 industries",
  "3 continents",
  "Shipped",
] as const;

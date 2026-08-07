/* Content for the Ink Assembly capabilities section (2026-08 rebuild).
 *
 * RULES FOR EDITING:
 *   • The section is GENERAL by ruling: no client metrics here. Proof
 *     lives on /work.
 *   • Captions are POV claims (stance, not statistics). The industry-
 *     keyed variants are a retained copy bank from the previous design;
 *     the current build renders labels only.
 */

export type IndustryKey = "all" | "healthcare" | "fintech" | "supply";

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

/* Particle palette — HARD-CODED per the palette rule (brand + ink
   only; lavender is invisible on paper white). Alpha variance comes
   from the particle system, not extra colors. */
export const PARTICLE_COLORS = ["#4B28FF", "#0A0A14"] as const;

/* ── The twelve fields (2026-08-05, boss-supplied, copy VERBATIM).
   The Ink Assembly flies short display tokens; the full names and
   blurbs render in the field index below the stage. ── */
export interface CapabilityField {
  readonly num: string;
  readonly name: string;
  readonly blurb: string;
  /** Short uppercase token the particle constellation flies. */
  readonly token: string;
}

export const FIELDS: readonly CapabilityField[] = [
  {
    num: "01",
    name: "Workforce Management",
    blurb:
      "Manage employees, attendance, productivity and operational workflows through centralized platforms.",
    token: "WORKFORCE",
  },
  {
    num: "02",
    name: "Transportation & Mobility",
    blurb:
      "Ride-booking platforms, fleet systems, driver management apps and mobility ecosystems.",
    token: "MOBILITY",
  },
  {
    num: "03",
    name: "Logistics & Shipment",
    blurb:
      "Shipment visibility, route management, operational coordination and logistics workflows.",
    token: "LOGISTICS",
  },
  {
    num: "04",
    name: "Real Estate",
    blurb:
      "CRM systems, inventory platforms, sales automation and operational dashboards.",
    token: "REAL ESTATE",
  },
  {
    num: "05",
    name: "Retail & Inventory",
    blurb:
      "Manage stock, inventory, sales operations, accounting and business reporting.",
    token: "RETAIL",
  },
  {
    num: "06",
    name: "Healthcare",
    blurb:
      "Digital healthcare platforms, appointment systems and patient engagement tools.",
    token: "HEALTHCARE",
  },
  {
    num: "07",
    name: "Entertainment & Streaming",
    blurb:
      "Video streaming platforms, content management and user engagement ecosystems.",
    token: "STREAMING",
  },
  {
    num: "08",
    name: "Smart Home & IoT",
    blurb:
      "Automation systems, connected device management and smart control solutions.",
    token: "SMART HOME",
  },
  {
    num: "09",
    name: "ClimateTech & Sustainability",
    blurb:
      "Platforms supporting environmental initiatives, engagement and impact tracking.",
    token: "CLIMATETECH",
  },
  {
    num: "10",
    name: "Construction & Infrastructure",
    blurb:
      "Operational systems for workforce coordination, project execution and field visibility.",
    token: "CONSTRUCTION",
  },
  {
    num: "11",
    name: "Fintech",
    blurb:
      "Secure transaction systems, financial management and peer-to-peer exchange solutions.",
    token: "FINTECH",
  },
  {
    num: "12",
    name: "Service Marketplaces",
    blurb:
      "Connecting providers and customers through scalable booking and management platforms.",
    token: "MARKETPLACES",
  },
] as const;

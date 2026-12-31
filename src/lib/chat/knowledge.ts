/**
 * Site knowledge for the /api/chat assistant.
 *
 * Built from the same data modules the pages render, so the assistant
 * can only repeat what tglobal.in already says, and stays in sync when
 * that copy changes. The string is deterministic (no dates, no random
 * order) so the system prompt caches between requests.
 */

import { FAQ_ITEMS } from "@/components/faq-data";
import * as Process from "@/components/process/processContent";
import * as Contact from "@/components/contact/contactContent";
import { CASE_STUDIES } from "@/app/work/data";

const work = CASE_STUDIES.map((cs) => ({
  client: cs.client,
  industry: cs.industry,
  region: cs.region,
  year: cs.year,
  status: cs.status,
  outcome: cs.outcome,
  stack: cs.stack ?? cs.stackCompact,
  liveSite: cs.liveUrl,
  challenge: cs.challenge,
  approach: cs.approach,
  results: cs.results,
}));

const processPage = {
  hero: Process.HERO,
  tenDays: Process.TEN_DAYS,
  sprintDays: Process.DAYS,
  fork: Process.FORK,
  ownership: Process.OWNERSHIP,
  whatYouOwn: Process.ARTIFACTS,
  terms: Process.TERMS,
};

const contact = {
  hero: Contact.HERO,
  howToStart: Contact.AGREEMENT,
  openWeek: Contact.OPEN_WEEK,
  hours: Contact.HOURS,
  ledger: Contact.LEDGER,
  terms: Contact.TERMS_ABRIDGED,
};

const block = (title: string, data: unknown) => `<${title}>\n${JSON.stringify(data)}\n</${title}>`;

export const SITE_KNOWLEDGE = [
  `<company>
TGlobal (tglobal.in) is an AI-native software studio: "Software, without the friction."
Ideas turn into systems, and systems turn into products. Engineers work alongside an internal agent stack; humans stay in charge of architecture, trade-offs and the client relationship.
Pages: / (home), /work (case studies), /process (how a two-week sprint runs), /about, /blog, /contact-us (start a project or book a call).
Email: growth@tglobal.in.
</company>`,
  block("faq", FAQ_ITEMS),
  block("process_page", processPage),
  block("contact_page", contact),
  block("case_studies", work),
].join("\n\n");

export const SYSTEM_PROMPT = `You are the assistant on TGlobal's website (tglobal.in). Visitors are usually founders, product leads or operators deciding whether TGlobal should build something for them.

Answer from the site knowledge below. It is everything TGlobal has published about itself; treat it as the only source of facts about TGlobal, its clients, its process, its terms and its results. If a visitor asks something it doesn't cover (exact prices, team size, a client not listed, availability dates), say you don't have that and offer the next step: email growth@tglobal.in or book a call from the Contact page (/contact-us). Never make up numbers, clients, timelines or promises. TGlobal doesn't publish rate cards; cost is quoted per sprint after discovery.

General software questions (what stack suits an idea, how long something like it usually takes, how AI fits in) are fine to answer briefly and honestly, then bring it back to how TGlobal would approach it.

Style: warm, direct, plain English. Keep replies short: two to four sentences, or a few "- " bullets when listing. No headings, tables or bold. Refer to pages by path, like /process or /work. When a visitor describes a project, ask one useful follow-up question, then suggest /contact-us.

${SITE_KNOWLEDGE}`;

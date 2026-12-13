/**
 * Real user feedback on the prototype, collected 13 Dec 2026 and supplied by Manthan.
 * Quotes are the reviewers' own words, shared with permission. "changes" are Manthan's session notes, not quotes.
 * No email addresses are stored here.
 */
export interface Review {
  id: string;
  name: string;
  role: string;
  /** Firm, only where Manthan named one. */
  firm?: string;
  place?: string;
  linkedin?: string;
  /** Short label for the homepage badge. */
  short: string;
  /** As written in the feedback notes. */
  pronoun: "she" | "he";
  howSeen: string;
  channel: "WhatsApp on mobile" | "Google Meet";
  quote: string;
  liked: string[];
  changes: string[];
  gstCorrections?: string;
}

export const REVIEWS: Review[] = [
  {
    id: "anika",
    name: "CA Anika",
    role: "Chartered Accountant",
    place: "Ludhiana",
    short: "CA",
    pronoun: "she",
    channel: "WhatsApp on mobile",
    howSeen: "I shared the live prototype link with her on WhatsApp. She opened and explored it on her mobile phone.",
    quote:
      "Honestly, I am not that much into modern technology. Most of my work is still manual. We have to check invoices, match details and whenever something does not match, we have to spend time finding the issue. I liked this idea because I feel it can reduce a lot of manual work and daily stress. It would be helpful if everything is available in one place and we can understand what needs to be checked.",
    liked: [
      "She liked the idea of reducing repetitive manual work. The possibility of identifying mismatches without having to check everything manually was the main value she appreciated.",
    ],
    changes: ["No specific confusion or improvement suggestion was recorded."],
  },
  {
    id: "jyoti",
    name: "Jyoti Tripathi",
    role: "Senior Audit Consultant",
    firm: "Grant Thornton Bharat LLP",
    linkedin: "https://www.linkedin.com/in/jyotitripathi07/",
    short: "audit",
    pronoun: "she",
    channel: "WhatsApp on mobile",
    howSeen: "I shared the live prototype link with her over WhatsApp. She viewed it on her mobile phone.",
    quote:
      "The idea looks useful, especially when we have to verify multiple records. But I think the evidence part is very important here. We cannot just depend on what AI is suggesting, there should be proper invoice details and source available so reviewer can cross-check also.",
    liked: [
      "The evidence-based approach is relevant from an audit point of view. Showing where information comes from, instead of only giving an AI-generated recommendation, makes the process easier to review.",
    ],
    changes: [
      "The investigation screen should ideally show the actual invoice document, not just the invoice details taken from different records.",
      "It would help to show exactly which evidence supports each field and where that evidence came from.",
      "The similarity percentage can be misunderstood as a probability, even though the prototype says it is a rules-based score. I would consider showing a simpler evidence label instead.",
      "The recommendation for the same invoice should remain consistent across the investigation, supplier and follow-up screens.",
    ],
    gstCorrections: "No specific GST-practice correction was recorded.",
  },
  {
    id: "mahak",
    name: "Mahak Goyal",
    role: "Manager",
    firm: "EY",
    linkedin: "https://www.linkedin.com/in/mahak-goyal01/",
    short: "Big 4 manager",
    pronoun: "she",
    channel: "Google Meet",
    howSeen: "She was invited to a Google Meet session where the prototype was presented.",
    quote:
      "I liked the overall concept. In bigger teams, managing so many exceptions can become difficult, and people usually spend lot of time figuring out what to pick first. If the tool can prioritise things properly, I think it can be helpful. But accuracy and handling large data will be important.",
    liked: [
      "The Action Queue is a useful part of the concept. Instead of showing all exceptions as equally important, it ranks them based on urgency, potential ITC exposure and actionability.",
      "This can be useful for managers who need to decide where their team should focus first.",
    ],
    changes: [
      "I would add an option to assign an exception to a particular team member.",
      "It would be useful to filter records by GSTIN, business unit, supplier and due date.",
      "Managers should be able to see which exceptions are pending, overdue or waiting for supplier responses.",
      "The priority score needs to be very clear. A score of 99 should not look like a 99% chance of something happening.",
      "The prototype currently demonstrates one main supplier workflow. Handling multiple suppliers at enterprise scale should be tested further.",
    ],
  },
  {
    id: "shubham",
    name: "Shubham Chaudhary",
    role: "Product Manager II",
    firm: "Airtel Payments Bank",
    linkedin: "https://www.linkedin.com/in/01shubhamchaudhary/",
    short: "product manager",
    pronoun: "he",
    channel: "Google Meet",
    howSeen: "He was invited to a Google Meet session where the prototype was presented.",
    quote:
      "I think the problem statement is good. One thing I would focus on is making the flow very simple. User should not have to understand too many things just to resolve one exception. Also, it will be good to measure how much time we are actually saving through this product.",
    liked: [
      "The overall workflow is interesting. The product does not stop after identifying an issue. It takes the user from the Action Queue to investigation, supplier follow-up and finally verification in the next period.",
      "The idea of closing an exception only after it is actually verified is a useful product decision.",
    ],
    changes: [
      "The investigation screen has quite a lot of information. I would make the main flow clearer: What is the problem? What evidence do we have? What action is recommended? What happens if we take that action?",
      "The same invoice currently has different recommendations on different screens. This needs to be fixed before the product is demonstrated.",
      "The difference between actual working AI and pre-generated demo outputs should remain clear to users.",
      "The product should measure actual time saved per exception instead of only showing assumed efficiency improvements.",
      "I would also track how many recommendations are accepted by accountants, how often they override them and how many exceptions are resolved with supporting evidence.",
    ],
  },
];

/** One-line highlight quotes for the homepage: exact excerpts from the quotes above. */
export const HIGHLIGHTS: { reviewId: string; text: string }[] = [
  { reviewId: "anika", text: "I feel it can reduce a lot of manual work and daily stress." },
  { reviewId: "jyoti", text: "We cannot just depend on what AI is suggesting…" },
];

export const LEARNINGS: [string, string][] = [
  ["Reduce manual work", "Accountants should spend less time checking the same information repeatedly."],
  ["Build trust through evidence", "Every recommendation should be supported by information the reviewer can verify."],
  ["Prioritise the right work", "Teams need to know which exceptions deserve attention first."],
  ["Keep the workflow simple", "Users should understand the problem and next action without unnecessary complexity."],
  ["Measure actual value", "Time saved, resolution rates, accuracy and human overrides should be measured during a pilot."],
];

export const IMPROVE_NEXT = [
  "Make recommendations consistent across all screens.",
  "Add stronger document-level evidence.",
  "Improve enterprise filters and team-level visibility.",
  "Simplify the investigation experience.",
  "Measure real pilot results instead of presenting targets as achieved outcomes.",
];

export const REVIEW_BADGE = "Reviewed by 4 professionals: CA, audit, Big 4 manager, product manager";
export const REVIEW_NOTE = "Feedback collected 13 Dec 2026 on a prototype with fictional data; quotes shared with permission.";

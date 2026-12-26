/* The Second Call · authored content for the interactive exhibits.
   Public facts are drafted from the sources listed in chapter 09.
   Illustrative examples use fictional numbers and say so on the page. */

const DATA = {
  moves: [
    {
      id: "north-america", num: "01", label: "North America", title: "Own the North American journey",
      sub: "One company, one delivery centre, one experience",
      record: [
        "1 January 2026 — Pilatus Business Aircraft Ltd and Skytech merged into Pilatus Aircraft USA Ltd: about 400 employees, harmonised systems, locations in Broomfield (CO), Westminster (MD), Rock Hill (SC) and Atlanta (GA).",
        "17 April 2026 — groundbreaking on a US$50 million Broomfield facility: a customer delivery centre where owners configure and personalise their PC-12 or PC-24, plus expanded engineering and seat processing; more than 50 new jobs.",
        "January 2026 — construction starts on the Sales, Service and Assembly Center in Sarasota, Florida. A Broomfield customer experience centre extension is in the pipeline."
      ],
      journey: "Delivery and onboarding become Pilatus-owned moments in the largest market (46.4% of 2025 sales). A new owner configures an aircraft and takes it home in the same place — and four US sites now serve one customer.",
      data: "One customer identity across four sites; configuration and delivery events; a single view of who owns or operates which serial number. Harmonised systems are the precondition.",
      unknown: "How the combined US entity records customer data today, and which systems were harmonised first, is not public.",
      stages: ["Delivery", "Onboarding", "After-sales"]
    },
    {
      id: "europe", num: "02", label: "Europe aftermarket", title: "Own the European aftermarket",
      sub: "Air Alliance comes inside the brand",
      record: [
        "1 April 2026 — Pilatus acquired Air Alliance GmbH, an authorised Pilatus Sales & Service Center since 2014 for the PC-12 and PC-24 in Germany and Austria. Founded 1993: sales, maintenance, a flight training school, aircraft management and an AOC; about 120 employees, all retained; René Petersen stays as CEO.",
        "Unicair — Air Alliance’s global ambulance-flight subsidiary — is not part of the acquisition and remains independent. Closing is subject to the usual regulatory approvals and the German Federal Aviation Authority.",
        "Europe added CHF 89 million of sales in 2025 (29.6% → 34.2% of total). The Seville subsidiary (75 employees) and the integrated Emmen site (232) extend the footprint."
      ],
      journey: "The same company now touches the operator from enquiry through maintenance, training and commercial operations in Germany and Austria — the whole value chain, by the company’s own description.",
      data: "Service history and training records moving inside the brand; consent boundaries between sales, training and flight operations; a clean legal boundary with an independent Unicair.",
      unknown: "Whether Unicair’s operational data can or should be used jointly; how Air Alliance’s systems will merge with Stans.",
      stages: ["Enquiry", "Training", "After-sales", "Operations"]
    },
    {
      id: "fleet", num: "03", label: "Fleet renewal", title: "Renew the fleet — and the customer base",
      sub: "PC-12 PRO, PC-7 MKX, PC-21 Next Level, PC-24",
      record: [
        "PC-12 PRO — launched 14 March 2025 with a Garmin-based Advanced Cockpit Environment; first deliveries autumn 2025; simulator certified 15 April 2026. Orders include 13 for the Royal Flying Doctor Service (Aug 2025; first aeromedical delivered 4 March 2026) and 12 for Life Flight Network (10 March 2026).",
        "PC-7 MKX — 49 aircraft sold to the Netherlands (8), France (23) and Belgium (18); the first production aircraft flew in September 2026; first deliveries planned for 2027. Pilatus calls the basic configuration fully certified.",
        "PC-21 Next Level — Indonesia is the launch customer for 12 aircraft, deliveries from 2029, unveiling early 2027; the twelfth PC-21 user. The PC-24 adds 12 aircraft for Indonesia (30 March 2026) and three for the French Navy."
      ],
      journey: "New fleets create multi-year, multi-aircraft relationships: training systems, simulators and support contracts arrive with the aircraft. A fleet is an account, not a transaction.",
      data: "Fleet-level relationships (an operator with many serial numbers), configuration, training devices and contract commitments; the same mission-based segmentation across all four aircraft families.",
      unknown: "How fleet-level structures are represented in today’s CRM; what training-device data is captured.",
      stages: ["Enquiry", "Onboarding", "Retention"]
    },
    {
      id: "governance", num: "04", label: "Governance", title: "Engineering at the board table",
      sub: "Who can authorise a technical statement",
      record: [
        "Bruno Cervia, previously Vice President Research & Development, was elected to the Board of Directors and has been a member since 13 February 2026. The annual report ties this to continuity and ongoing development.",
        "Igor Medici took over as Vice President Research & Development on 1 January 2026 and joined the management. Ioannis Papachristofilou, VP Government Aviation, became Deputy CEO on the same date alongside CEO Markus Bucher; Hansueli Loosli is Chairman."
      ],
      journey: "A customer-facing role works only if it knows who may commit to a technical statement — and who makes sure the operator receives it. After an engineering-led governance change, that map matters more, not less.",
      data: "Data governance mirrors company governance: named owners, an escalation route, and a rule that whoever communicates a statement is authorised to make it.",
      unknown: "The board’s governance rationale is not public. The appointments alone cannot establish why the structure was chosen.",
      stages: ["All moments"]
    },
    {
      id: "digital", num: "05", label: "Digital core", title: "Build the digital core",
      sub: "SAP, portal, documents, digital twin",
      record: [
        "IT focused in 2025 on stabilising and developing SAP S/4HANA after go-live and on improving data quality; the Unified Information Security Management System meets the EU Part-IS requirements for aviation safety.",
        "PRODYNA describes MyPilatus 2.0, built around the daily routines of owners, pilots, mechanics and trainers; a PC-24 operational-documents app; a Pilatus design system; and an internal AI chatbot prototype.",
        "Digital Aircraft Services collects, standardises and transforms raw aircraft data towards a digital twin for each aircraft — an ambition PRODYNA describes, spanning multiple departments."
      ],
      journey: "A digital thread could connect delivery, training, support and the next decision. Today it is a set of initiatives with different owners and success measures — each needs its own measure.",
      data: "Portal task events (not logins); document version and offline access; aircraft data permissions; source-traceable answers for any employee assistant.",
      unknown: "Which aircraft transmit data, how often, which uses operators permit, and whether any signal reaches CRM.",
      stages: ["Onboarding", "After-sales", "Retention"]
    }
  ],

  stages: [
    {
      id: "enquiry", n: "01", name: "Enquiry and demonstration", short: "Does this aircraft do my mission?",
      question: "Will this aircraft do what my operation needs — and who will still be here next month?",
      fact: "The public record names sales centres and authorised centres in many markets, a PC-12 PRO digital launch that reached over two million viewers, and “six strategic initiatives” to optimise sales processes in North America.",
      good: "Sales records the mission, the next action and the responsible contact after a demonstration. Agreed follow-ups are completed on time.",
      know: "Compare agreed follow-ups with those completed on time. Interview lost prospects to distinguish a product mismatch from slow follow-up.",
      chips: ["demo_request", "mission", "next_action", "owner", "due_date", "outcome"],
      failure: "A demonstration request with no named owner; a follow-up promised “next week” with no date.",
      ask: "How many demonstration requests last quarter never got a next action?",
      refs: "01 · 14"
    },
    {
      id: "order", n: "02", name: "Order and delivery", short: "Where is my aircraft, and what changes next?",
      question: "Where is my aircraft — and what changed since you last told me?",
      fact: "2025: tariffs moved from 0 to 10 to 39 and back to 0; supply disruption delayed deliveries; output targets were revised down twice. 2026: a US$50 million delivery centre is under construction in Broomfield.",
      good: "The operator hears about a revised milestone before having to ask. Even when a new date is uncertain, the message says what is outstanding and when the next update will come.",
      know: "Share of milestone changes communicated before the customer asks; promise rate on delivery updates; configuration changes acknowledged by an owner.",
      chips: ["contract_milestone", "configuration", "revised_date", "communication", "owner"],
      failure: "A delivery date slides without a message; a configuration question answered by three different people.",
      ask: "When a delivery date moved in 2025, who told the operator — and when?",
      refs: "01 · 04"
    },
    {
      id: "onboarding", n: "03", name: "Onboarding and training", short: "Can my crew fly it and maintain it?",
      question: "Can my crew fly it, and can my team keep it flying?",
      fact: "The PC-12 PRO simulator was certified for EASA and FAA training in April 2026; PC-7 MKX contracts include ground-based training systems and simulators; MyPilatus 2.0 is described as built around pilots, mechanics, trainers and owners.",
      good: "The designated user completes one relevant portal task. A failed attempt prompts assistance. Training is scheduled to the aircraft’s configuration.",
      know: "Share of designated users completing one relevant task within 14 days of delivery (a login alone says little); support contacts in the first 90 days; training completion.",
      chips: ["portal_task", "training_record", "simulator", "role", "language"],
      failure: "An account that works on paper; a pilot who cannot find the applicable manual offline; a task nobody saw fail.",
      ask: "What does a new owner do in their first week that we never see?",
      refs: "01 · 07 · 08"
    },
    {
      id: "service", n: "04", name: "In-service support", short: "What is outstanding, and when will I hear back?",
      question: "What is outstanding — and when will I hear from you?",
      fact: "The annual report describes a service-centre network, an expanded customer-service warehouse and the “Brisen” maintenance hall. PRODYNA describes a customer portal; the public record does not publish service-contact or response volumes.",
      good: "Even without a delivery date, the adviser explains what is outstanding and when the operator will hear back. The original deadline stays visible; an aircraft-on-ground case follows the existing escalation immediately.",
      know: "Promise rate; share of eligible cases with at least one inbound status chase; contacts per case; complaints; wrong recipients; extra adviser minutes.",
      chips: ["case", "promise", "original_due", "sent_at", "source", "staff_owner"],
      failure: "The operator calls because the promised 15:00 update never came — or because nobody said what was outstanding.",
      ask: "For the last 20 cases, how many inbound contacts were “just checking”?",
      refs: "01 · 08"
    },
    {
      id: "retention", n: "05", name: "Retention and expansion", short: "Should we add aircraft — and would we recommend Pilatus?",
      question: "Should we add aircraft — and would we recommend you?",
      fact: "The order book stands at CHF 2,958 million. Pilatus speaks of ownership experience and “join the family”; fleet customers such as the RFDS and Life Flight Network keep coming back over decades.",
      good: "Before an account review, the team has a summary of unresolved commitments and past feedback. The account manager decides whether commercial contact is appropriate. The next discussion addresses the issue the customer raised.",
      know: "Share of account reviews with a brief; share of next conversations that address the raised issue; fleet and renewal decisions over a long cycle.",
      chips: ["commitment", "feedback", "fleet", "account_history"],
      failure: "The account review quotes the order book while nobody remembers the open issue from two years ago.",
      ask: "Can an account manager see every promise we made to this operator that is still open?",
      refs: "01 · 05 · 06"
    }
  ],

  entities: [
    {
      id: "organisation", title: "organisation", group: "CUSTOMER", x: 24, y: 24, w: 258, h: 150,
      fields: [["org_id", 1], ["legal_name", 0], ["country", 0], ["org_type", 0], ["programme_flag", 0]],
      summary: "A legal entity the customer relationship is with: owner, operator, lessor or authority. One organisation can play several roles on different aircraft.",
      rules: [
        "An organisation can own an aircraft that another organisation operates.",
        "Programme commitments are contract terms, not marketing permissions.",
        "Keep every organisation’s history; mergers and renames add rows, they do not delete them."
      ],
      breaks: "If you collapse “Air Alliance”, “Pilatus” and a renamed operator into one name, consent and history collide. Keep org_id and the role in the relationship."
    },
    {
      id: "operating_relationship", title: "operating_relationship", group: "CUSTOMER · TIME", x: 352, y: 24, w: 300, h: 150,
      fields: [["relationship_id", 1], ["aircraft_serial", 0], ["org_id", 0], ["role", 0], ["valid_from", 0], ["valid_to", 0]],
      summary: "Who owns, operates or maintains an aircraft, and when. This is the table that lets everything else be true at a point in time.",
      rules: [
        "Time-bounded: valid_from / valid_to. “Today’s operator” is derived, never overwritten.",
        "An aircraft can change operators while its serial number stays the same.",
        "One owner and one operator can be different organisations."
      ],
      breaks: "Overwriting org_id on the aircraft loses who was responsible last year — and breaks every access rule built on it."
    },
    {
      id: "aircraft", title: "aircraft", group: "ASSET", x: 724, y: 24, w: 312, h: 150,
      fields: [["serial_number", 1], ["registration", 0], ["model", 0], ["configuration", 0], ["delivery_date", 0]],
      summary: "The airframe — the one thing that persists through every operator. PC-12, PC-24, PC-21 and PC-7 MKX share the table; model is a field, not a table.",
      rules: [
        "serial_number is the durable key; registration and operator change.",
        "Model and configuration belong to the aircraft, not to the customer.",
        "Aircraft data signals, if any, attach here — with a permission record."
      ],
      breaks: "A registration-based key breaks when the aircraft is re-registered. A customer-based key breaks when it is sold."
    },
    {
      id: "contact", title: "contact", group: "CUSTOMER", x: 24, y: 214, w: 258, h: 150,
      fields: [["contact_id", 1], ["org_id", 0], ["role", 0], ["language", 0], ["purpose_consent", 0]],
      summary: "A person at an organisation, in a role: pilot, mechanic, operations desk, procurement, instructor. Roles change more slowly than job titles.",
      rules: [
        "Role and permission decide what a contact sees, not the person’s name.",
        "Consent is recorded per purpose and dated.",
        "A shared operations inbox is a role, not a person."
      ],
      breaks: "A shared inbox without a role loses who agreed to what. A contact who leaves takes their login with them; the role stays."
    },
    {
      id: "case", title: "case", group: "SERVICE", x: 352, y: 214, w: 300, h: 150,
      fields: [["case_id", 1], ["aircraft_serial", 0], ["org_id_at_case_time", 0], ["contact_id", 0], ["channel", 0], ["opened_utc", 0], ["owner", 0]],
      summary: "One interaction: a question, an issue or a request. The organisation is recorded as it was when the case opened.",
      rules: [
        "One row per interaction; the originating organisation is recorded at case time.",
        "A former operator must never receive the new operator’s case details.",
        "Store timestamps in UTC; display local time in messages."
      ],
      breaks: "A single “current customer” field on the case rewrites history when the aircraft is sold — and leaks the new operator’s case list to the old one."
    },
    {
      id: "promise", title: "promise", group: "SERVICE", x: 724, y: 214, w: 312, h: 150,
      fields: [["promise_id", 1], ["case_id", 0], ["item", 0], ["due_original", 0], ["due_current", 0], ["sent_utc", 0], ["staff_owner", 0]],
      summary: "One promised update: what was promised, by when, whether it was sent, by whom. This table is the heart of the promise rate.",
      rules: [
        "One row per promised update; the original deadline is preserved; a postponement adds a version.",
        "sent time is stored in UTC and shown in local time to the customer.",
        "Every promise has a staff owner and a source."
      ],
      breaks: "Editing the deadline erases the promise that was broken; the reports then flatter the team."
    },
    {
      id: "portal_task", title: "portal_task", group: "DIGITAL", x: 352, y: 404, w: 300, h: 150,
      fields: [["task_id", 1], ["contact_id", 0], ["aircraft_serial", 0], ["task_name", 0], ["started_utc", 0], ["completed_utc", 0]],
      summary: "A defined task a person completes in the customer portal, such as confirming a delivery document or completing an onboarding step.",
      rules: [
        "Measure task completion, not logins.",
        "A failed attempt should trigger assistance, not a black mark.",
        "One task, one success condition, agreed with the operator."
      ],
      breaks: "Login counts say little about readiness. A login is not a completed task."
    },
    {
      id: "feedback", title: "feedback", group: "VOICE", x: 24, y: 404, w: 258, h: 150,
      fields: [["feedback_id", 1], ["org_id", 0], ["contact_role", 0], ["source", 0], ["theme", 0], ["recorded_at", 0], ["consent_to_contact", 0]],
      summary: "What the customer said, in their own words, at a moment: survey, interview, complaint or account review.",
      rules: [
        "Tie feedback to a role and a period, not a person’s identity.",
        "Consent to contact is stored with the feedback.",
        "Keep the original words; themes are an interpretation."
      ],
      breaks: "Free-text comments copied into marketing without consent — or themes that quietly rewrite what the customer said."
    }
  ],

  relations: [
    { from: "organisation", to: "operating_relationship", d: "M282 95 H352", label: "party", lx: 288, ly: 86 },
    { from: "operating_relationship", to: "aircraft", d: "M652 95 H724", label: "aircraft", lx: 660, ly: 86 },
    { from: "organisation", to: "contact", d: "M153 174 V214", label: "employs", lx: 161, ly: 198 },
    { from: "contact", to: "case", d: "M282 285 H352", label: "raises", lx: 293, ly: 276 },
    { from: "aircraft", to: "case", d: "M800 174 C800 201 720 208 654 240", label: "serial", lx: 774, ly: 208 },
    { from: "case", to: "promise", d: "M652 285 H724", label: "1 : n", lx: 674, ly: 276 },
    { from: "case", to: "portal_task", d: "M502 364 V404", label: "task", lx: 510, ly: 388 },
    { from: "case", to: "feedback", d: "M372 350 C310 378 250 390 200 404", label: "feedback", lx: 254, ly: 380 }
  ],

  facts: [
    { id: "f1", kind: "Public record", text: "Sales CHF 1,672m, EBIT CHF 170m — price and volume pressure is real." },
    { id: "f2", kind: "Public record", text: "Air Alliance (120 people, flight school, AOC) is inside the brand since April 2026." },
    { id: "f3", kind: "Public record", text: "US business consolidated: about 400 people, harmonised systems, a US$50m delivery centre under way." },
    { id: "f4", kind: "Public record", text: "Delivery delays and supply disruption in 2025 made status uncertainty acute." },
    { id: "f5", kind: "Public record", text: "MyPilatus 2.0 is described around the daily work of owners, pilots, mechanics and trainers." },
    { id: "f6", kind: "Inference", text: "Service interactions outnumber aircraft purchases — perhaps hundreds per operator between decisions." },
    { id: "f7", kind: "Proposal", text: "A second call is a visible, countable event: a case with a status chase." },
    { id: "f8", kind: "Inference", text: "A promised update needs no new system: a case, a deadline and a timestamp." },
    { id: "f9", kind: "Inference", text: "Demo follow-up quality is not publicly reported anywhere." },
    { id: "f10", kind: "Inference", text: "Onboarding is where a new operator learns whom to call; a failed task is observable." },
    { id: "f11", kind: "Inference", text: "Retention depends on account teams remembering commitments across a long cycle." },
    { id: "f12", kind: "Public record", text: "An aircraft changes operators while its serial number stays the same." }
  ],

  futures: [
    {
      id: "promise", code: "A", name: "In-service: the promised update", sub: "One centre, one promise, four weeks",
      color: "#FF5A47",
      direct: ["f7", "f8", "f4", "f2"], indirect: ["f6", "f5", "f12"],
      learn: "Whether a three-line promise with a named time reduces status chases without adding adviser work — in about nine weeks.",
      true: "Status chasing is common in the chosen civil centre; advisers can record a promise in a tool they already use; case types can be kept comparable.",
      counter: "The centre’s problem could be parts lead-times, not communication. A reminder cannot fix a missing part.",
      test: "Four weeks of cases by type; promise rate; chase rate; contacts counted; complaints and extra minutes netted off.",
      flip: "If the evidence shows unassigned demonstration requests cost the company more, the same method starts at Enquiry — option B, not this one."
    },
    {
      id: "demo", code: "B", name: "Enquiry: the follow-up after a demonstration", sub: "Do agreed next steps happen on time?",
      color: "#7EC8FF",
      direct: ["f9", "f2", "f1"], indirect: ["f5", "f11", "f6"],
      learn: "Whether agreed follow-ups after demonstrations are completed on time — and whether lost prospects left for product or process reasons.",
      true: "Demonstration requests and next actions are captured or capturable; a meaningful sample of lost prospects can be interviewed.",
      counter: "Sales sees follow-up as a relationship, not a transaction; “lost for slow follow-up” may be unobservable, and the cycle is long.",
      test: "Audit 20 recent demonstrations for a named next action and a date; interview five lost prospects; compare with completed follow-ups.",
      flip: "If service advisers cannot show that status chasing is common, Enquiry becomes the stronger start; the same two measures apply to a promise made after a demo."
    },
    {
      id: "onboarding", code: "C", name: "Onboarding: the first completed task", sub: "One portal task, one cohort, 14 days",
      color: "#67DDB5",
      direct: ["f5", "f10", "f3"], indirect: ["f6", "f11"],
      learn: "Whether a new operator can complete the one portal task that matters — and whether that predicts fewer early support contacts.",
      true: "MyPilatus records task completion (not just logins); a recent onboarding cohort can be followed for 14–90 days.",
      counter: "Case volume is low, so a cohort may take too long; task telemetry may not exist; privacy limits apply.",
      test: "Pick one task; follow one cohort; measure completion within 14 days and support contacts in the first 90 days.",
      flip: "If task telemetry does not exist, this start slips behind the promised-update pilot, which needs only a case and a timestamp."
    },
    {
      id: "retention", code: "D", name: "Retention: an account brief that remembers", sub: "Ten reviews, one page of open commitments",
      color: "#F5C05A",
      direct: ["f11", "f2", "f12"], indirect: ["f1", "f6", "f3"],
      learn: "Whether a one-page brief of open commitments and past feedback changes what the next account review addresses.",
      true: "Open commitments can be summarised across cases; account reviews happen on a predictable cycle; account managers want the brief.",
      counter: "Cycles are long: a 90-day test may cover only a handful of reviews; commercial sensitivity can stall access.",
      test: "Run for the next 10 account reviews; check whether the brief was used and whether the customer’s issue was addressed.",
      flip: "If the sponsor sits in Service rather than Sales, the promised-update pilot gives an answer sooner with the same record."
    }
  ],

  ai: {
    n: 40,
    misses: [3, 7, 12, 18, 21, 26, 30, 33, 36, 39],
    modelOrder: [3, 7, 12, 21, 26, 33, 1, 5, 10, 16, 18, 30, 36, 39, 0, 2, 4, 6, 8, 9, 11, 13, 14, 15, 17, 19, 20, 22, 23, 24, 25, 27, 28, 29, 31, 32, 34, 35, 37, 38],
    ruleOrder: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39]
  }
};

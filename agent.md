# TradeFlow
## AI Field Documentation Assistant for Blue-Collar Workers

## 1. Product Thesis

TradeFlow is a mobile-first AI assistant for electricians, plumbers, HVAC technicians, and other field-service tradespeople.

The core job to solve is simple:
- A technician finishes work in the field.
- They speak a short voice note and take a few photos.
- TradeFlow turns that into a complete, professional, and usable job package:
  - work log,
  - customer summary,
  - parts list,
  - invoice draft,
  - before/after report,
  - and optional compliance notes.

The product should save time, reduce admin burden, and help techs get back to billable work faster. The best version of this product is not “AI admin software” in general; it is a **job-completion assistant** that works from the truck, crawlspace, attic, or jobsite with minimal typing.

## 2. The Core Missing Opportunity

Existing tools already cover pieces of this workflow:
- Field photo documentation.
- Invoice generation.
- Job management.
- AI note-taking.
- CRM / FSM systems.
- Voice-to-text.

But the gap is that these capabilities are split across multiple products and are still too manual for a tech in the field. Most platforms require the user to:
- enter data later in the office,
- use too many taps,
- manage separate apps for photos, notes, and invoices,
- or adapt to a workflow designed for managers rather than workers.

The missing opportunity is a product that is:
- truly mobile-first,
- extremely fast,
- voice-first,
- photo-aware,
- trade-specific,
- and outputs a finished documentation package in one pass.

The product should focus first on **admin elimination**, not on full ERP replacement.

## 3. Target User

Primary users:
- Independent electricians.
- Small HVAC companies.
- Plumbing techs.
- Multi-truck trade businesses with 2 to 50 field workers.

Secondary users:
- Office managers.
- Dispatchers.
- Owners who review jobs and send invoices.
- Apprentices who need guided documentation.

Best early adopters:
- Tradespeople who are already using a phone on-site.
- Shops that send estimates and invoices manually or semi-manually.
- Teams that already take many photos but do not organize them well.
- Businesses that lose time on after-hours paperwork.

## 4. Problem Statement

Field workers lose time because they must document everything after the fact.

The pain points:
- They forget details from the job.
- They take many photos, but the photos are not organized into useful records.
- They need to write invoices and reports later.
- They may not remember part numbers, model numbers, or customer issues.
- They need to communicate clearly with customers, office staff, and sometimes inspectors.
- They often leave the site and then spend another 15 to 60 minutes finishing admin.

This causes:
- lost billable hours,
- slower invoicing,
- inconsistent job records,
- poor customer communication,
- and weaker compliance documentation.

## 5. What TradeFlow Should Do

TradeFlow should accept a few simple inputs:
- Voice note.
- Job photos.
- Optional job type.
- Optional customer name.
- Optional parts list.
- Optional checklist or template.

Then it should generate outputs:
- Timestamped work log.
- Customer-friendly summary.
- Internal technician notes.
- Invoice draft.
- Itemized parts list.
- Before/after report.
- Optional compliance note.
- Optional follow-up tasks.
- Optional “next visit” reminders.

The user should be able to review and edit quickly before sending.

## 6. Product Principle

TradeFlow must be built around one principle:

**The tech should spend less than 60 seconds interacting with the app per job event.**

That means:
- minimal typing,
- one-tap actions,
- voice-first input,
- automatic organization,
- strong default templates,
- and clean review screens.

If the product feels like “another app to fill out,” it will fail.

## 7. Initial Wedge

Do not start with all trades.

Start with one wedge:
- electricians,
- or HVAC,
- or plumbers.

Recommended first wedge: **electricians**.

Why electricians:
- They often document panel changes, service upgrades, outlet installs, troubleshooting, and inspection-related work.
- Their jobs generate repeatable documentation patterns.
- Their invoices often include labor, parts, and service notes.
- There is strong need for before/after photos and structured work logs.
- The language and deliverables are easier to standardize than many other trades.

## 8. MVP Scope

The MVP should solve one end-to-end workflow:
1. Open job.
2. Record voice note.
3. Upload 3 to 10 photos.
4. AI creates a structured job summary.
5. AI generates a customer-facing report.
6. AI drafts an invoice line item list.
7. User edits and exports PDF or sends to QuickBooks.

That is enough for a first paid product.

## 9. What Not To Build First

Do not start with:
- full dispatch management,
- full CRM replacement,
- deep scheduling software,
- custom ERP,
- complex AI bidding,
- or broad multi-trade generalized workflows.

Do not attempt to solve every compliance rule for every region in v1.

Do not depend on perfect computer vision for measurements.

Do not promise fully automatic invoice accuracy from photos alone.

Instead, position the product as:
- an assistant that drafts documentation,
- not a replacement for professional judgment.

## 10. Core User Flows

### Flow A: Field documentation
- User selects a job.
- User presses record.
- User speaks a summary of the work done.
- User snaps photos.
- App sends all inputs to AI.
- App returns structured notes and job summary.
- User approves or edits.

### Flow B: Invoice creation
- User selects “Create invoice.”
- App uses job summary, labor estimate, and parts.
- App drafts invoice line items.
- User confirms quantities and pricing.
- App exports or syncs to accounting system.

### Flow C: Before/after report
- User uploads before and after photos.
- App groups them automatically.
- App adds captions from the voice note.
- App generates a professional report for the customer.

### Flow D: Follow-up tasks
- App detects missing parts or next steps.
- App creates reminders.
- App suggests ordering parts or booking a return visit.

## 11. Feature Set

### Must-have features
- Voice note capture.
- Photo upload.
- Job template selection.
- AI job summary generation.
- Invoice draft generation.
- Before/after report generation.
- PDF export.
- QuickBooks integration.
- Simple edit/review screen.
- Job history.

### Strong next features
- Parts recognition suggestions.
- Smart checklist templates by trade.
- Reusable job templates.
- Customer communication drafts.
- Internal notes vs customer notes separation.
- Team workspace.
- Offline capture with sync later.
- Image annotation tools.
- Job tags and searchable history.

### Later-stage features
- Compliance-specific templates.
- Permit / inspection packet generation.
- Warranty documentation.
- Inventory and parts ordering integrations.
- Photo-based issue detection.
- Auto-pricing by region.
- Team performance analytics.
- Job profitability estimates.

## 12. AI Capabilities Needed

The AI should do the following:
- Convert voice notes into structured job data.
- Summarize job actions into human-readable and customer-readable text.
- Classify job type.
- Extract entities like parts, materials, model numbers, and location hints.
- Suggest invoice line items.
- Draft report captions for photos.
- Detect missing information and ask follow-up questions.
- Detect likely workflow steps from a trade template.
- Generate concise, professional language.

The AI should not be treated as fully autonomous. It should be a drafting layer with strong review controls.

## 13. Recommended Tech Stack

### Frontend
- Next.js for web app.
- React Native or Expo if you want mobile app later.
- Tailwind CSS for fast UI.
- shadcn/ui for components.
- TanStack Query for server-state handling.

### Backend
- Node.js / TypeScript.
- PostgreSQL.
- Prisma ORM.
- Object storage for photos.
- Redis for background jobs and queueing.
- Background workers for AI processing.

### AI / Multimodal
- LLM for summarization and extraction.
- Speech-to-text for voice notes.
- Vision model for photo understanding.
- Prompt templates per job type.
- Structured JSON outputs from AI.

### Document generation
- PDF generation library.
- HTML-to-PDF templates.
- Email or share links for reports.

### Integrations
- QuickBooks Online.
- Stripe for billing.
- Email / SMS notifications.
- Optional Google Drive / Dropbox export.

### Infrastructure
- Vercel or similar for frontend.
- Cloud provider for backend.
- S3-compatible storage.
- Postgres hosting.
- Background queue system.

## 14. Data Model

### Main entities
- User
- Company
- Worker
- Customer
- Job
- JobVisit
- VoiceNote
- Photo
- AIJobDraft
- InvoiceDraft
- Report
- Part
- Template
- Task
- Integration
- AuditLog

### Job record should include
- Job ID.
- Customer ID.
- Trade type.
- Job type.
- Site address.
- Created timestamp.
- Worker name.
- Notes.
- Photos.
- Generated summary.
- Invoice draft.
- Report output.
- Status.
- Approval state.

## 15. AI Output Schema

The AI should always return structured JSON first, then rendered human text.

Example fields:
- job_summary
- customer_summary
- internal_notes
- parts_mentioned
- labor_type
- estimate_confidence
- follow_up_questions
- invoice_line_items
- photo_captions
- compliance_flags
- recommended_next_actions

This reduces hallucinations and keeps the app reliable.

## 16. Product UX Requirements

### UX goals
- One-handed use.
- Large touch targets.
- Voice-first capture.
- Minimal forms.
- Very fast job creation.
- Review in under 30 seconds.

### UX patterns
- Big record button.
- Single “add photos” action.
- Auto-group photos by job.
- Auto-generate draft on upload.
- Inline edit for text.
- “Approve and send” final action.

### Design principles
- Make field use obvious.
- Reduce cognitive load.
- Never bury the main action.
- Avoid enterprise clutter.
- Make the app feel like a helper, not software.

## 17. Pricing Strategy

Start simple:
- Free trial.
- Starter plan for solo tradespeople.
- Team plan for small businesses.
- Optional per-document or per-AI-use credits.

Potential pricing:
- Solo: low monthly SaaS fee.
- Team: per seat monthly.
- Add-ons: invoice exports, advanced reports, compliance templates, integrations.

The pricing should map to saved time, not feature count.

## 18. Existing Tools and How to Beat Them

Existing categories:
- Jobsite photo apps.
- Field service management tools.
- AI note takers.
- Invoice tools.
- Trade CRMs.

Examples of market references:
- CompanyCam for photo documentation.
- Housecall Pro for jobsite photos and field service workflows.
- QuickBooks for invoicing.
- TradeFlow-like admin systems for operations.

How to be better:
- Be more mobile-first.
- Be faster.
- Be more voice-driven.
- Produce final documents automatically.
- Focus on trade-specific documentation rather than generic photo storage.
- Make the output usable immediately, not just searchable later.

The moat is not AI alone. The moat is the workflow design.

## 19. Trust and Accuracy Strategy

Because this is a real-world trade product, trust matters.

Design for trust by:
- showing confidence levels,
- clearly marking AI-generated text,
- asking follow-up questions when needed,
- allowing easy correction,
- storing original source photos and voice notes,
- tracking changes,
- and keeping an audit trail.

Never auto-send customer-facing docs without review in early versions.

## 20. Compliance and Safety

The app may touch work documentation, permits, and customer communication.

Rules:
- Do not claim code compliance unless the user or template confirms it.
- Present compliance notes as drafts or reminders.
- Keep local jurisdiction rules configurable.
- Let the user edit everything before final output.
- Log who approved the final document.

## 21. Go-To-Market Idea

Best initial go-to-market:
- Target one trade.
- Target small businesses with 1 to 20 field workers.
- Sell direct to owner-operators first.
- Show time saved per job.
- Focus on workflow proof, not AI hype.

Channels:
- Trade Facebook groups.
- YouTube demos for electricians/HVAC/plumbers.
- Local trade associations.
- Partner with bookkeeping and invoicing consultants.
- Offer a simple landing page with a waitlist and demo video.

## 22. 0 to 1 Path

### Phase 1: Validation
Goal: prove the pain is real.
- Interview 15 to 25 trade workers.
- Learn what they document today.
- Identify the most common job types.
- Learn what they hate doing after hours.
- Collect sample photos, notes, and invoices.

### Phase 2: Prototype
Goal: create a demo that feels magical.
- Voice note input.
- Photo upload.
- AI summary output.
- PDF export.
- No integrations yet.

### Phase 3: MVP
Goal: get first paying users.
- Job creation.
- Trade templates.
- Editable AI drafts.
- Invoice draft generation.
- Customer report export.
- Basic authentication.
- Simple billing.

### Phase 4: Workflow expansion
Goal: increase retention.
- QuickBooks sync.
- Customer communication drafts.
- Template library.
- Team accounts.
- Audit log.
- Job history search.

### Phase 5: Vertical expansion
Goal: expand beyond one trade.
- Add HVAC.
- Add plumbing.
- Add handyman workflows.
- Add inspection-focused packets.
- Add small job estimating.

## 23. Success Metrics

Track:
- time saved per job,
- number of jobs documented per user,
- invoice creation speed,
- report completion rate,
- percentage of AI drafts accepted with minimal edits,
- retention after 30 days,
- weekly active users,
- job-to-invoice conversion speed.

The strongest proof is when a worker says:
“I used to do this later at night. Now I finish it on-site.”

## 24. Product Positioning

The positioning should be:
- not a CRM,
- not just a photo app,
- not just a note taker,
- not just an invoicing app.

It is an **on-site job completion assistant** for trades.

One line:
**TradeFlow turns a jobsite voice note and a few photos into finished paperwork, faster than manual admin.**

## 25. Build Order for Cursor

Recommended build order:
1. Authentication and user setup.
2. Job creation model.
3. Voice note upload.
4. Photo upload.
5. AI extraction pipeline.
6. Structured draft preview.
7. PDF generation.
8. Edit and approve flow.
9. Basic invoicing export.
10. Template system.
11. History and search.
12. QuickBooks integration.

## 26. MVP Definition

The MVP is successful if a user can:
- open a job,
- speak 30 seconds,
- upload photos,
- get a usable job summary,
- generate a customer-ready report,
- and export an invoice draft.

That is the first meaningful product.

## 27. Final Product Goal

TradeFlow should become the fastest way for field workers to finish the paperwork that usually happens after hours.

If the product does this well for one trade, it can expand into adjacent trades and become a category-defining workflow layer for field service documentation.
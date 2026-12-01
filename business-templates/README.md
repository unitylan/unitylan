# UnityLan business templates

Word templates for client projects:

| File | Use |
|---|---|
| `01-client-onboarding.docx` | Send to a new client to fill in before kick-off |
| `02-invoice.docx` | Deposit / balance invoices (UnityLan is not VAT-registered, so no VAT line) |
| `03-deliverables-timeline.docx` | Phases, due dates, client dependencies, milestone payments |
| `04-signoff-handover.docx` | Final acceptance, account handover, support terms |
| `05-quote.docx` | Scope, included / not included, pricing, recurring costs; the client signs to accept |
| `06-service-agreement.docx` | Terms that go with every accepted quote: payment, delays, IP, liability, cancellation |
| `07-popia-operator-agreement.docx` | POPIA s20–21 agreement for handling the client's customer data |
| `08-change-request.docx` | Cost and time for out-of-scope work, approved before it starts |

Order with a new client: quote + service agreement + POPIA agreement (signed together) →
onboarding → deposit invoice → deliverables timeline → change requests as needed →
balance invoice → sign-off & handover.

The service agreement and POPIA agreement are drafts. Have a South African lawyer review
them before first use, and keep the `[bracketed]` defaults (deposit %, days) the same across
all the documents.

Grey text in `[brackets]` is a placeholder: replace it (Word's Find, `[`, jumps between them).
Save filled-in copies **outside this repo** (it's the public website repo), e.g. as `INV-0001 Client.docx`.

## Fonts

Headings use Plus Jakarta Sans (the website's heading font), embedded in each file, so they
show correctly in Word without installing anything. Body text is Calibri. Google Docs and
Apple Pages ignore embedded fonts and substitute a similar one; install the TTFs in `fonts/`
on your own machine if you edit there.

## Changing the templates

Edit `build_templates.js` (all four share the same header, footer, colours and table styles), then:

```bash
cd business-templates
npm install
npm run build
```

This folder is excluded from the Jekyll build in `_config.yml`, so none of it is published on the site.

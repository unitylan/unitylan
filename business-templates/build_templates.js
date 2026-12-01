// Builds UnityLan's client document templates as Word files.
// Run from this folder: npm install && node build_templates.js
const fs = require('fs');
const path = require('path');
const {
  AlignmentType, BorderStyle, Document, Footer, Header, HeightRule, ImageRun, LevelFormat,
  Packer, PageNumber, Paragraph, ShadingType, Table, TableCell, TableLayoutType, TableRow,
  TabStopType, TextRun, VerticalAlign, WidthType, HeadingLevel,
} = require('docx');

// Brand (matches tailwind.config.js on the site).
const BLUE = '2563EB';
const BLUE_DARK = '1D4ED8';
const BLUE_TINT = 'EFF6FF';
const INK = '111827';
const MUTED = '6B7280';
const LINE = 'D1D5DB';
const HEADING_FONT = 'Plus Jakarta Sans';
const BODY_FONT = 'Calibri';

// A4 with 0.75" margins.
const PAGE_W = 11906;
const MARGIN = 1080;
const CONTENT_W = PAGE_W - 2 * MARGIN;

const here = (f) => path.join(__dirname, f);
const LOGO = fs.readFileSync(here('logo.png'));

// ---------- text helpers ----------

// Turns "Text with [placeholders]" into runs, greying the bracketed parts so they're easy to spot.
function runs(text, opts = {}) {
  return text.split(/(\[[^\]]+\])/).filter(Boolean).map((part) =>
    part.startsWith('[')
      ? new TextRun({ text: part, color: MUTED, ...opts, bold: false })
      : new TextRun({ text: part, ...opts }));
}

const p = (text, opts = {}) => new Paragraph({ children: runs(text, opts.run), ...opts.para });
const small = (text) => p(text, { run: { size: 18, color: MUTED } });
const h1 = (text) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(text)] });
const bullet = (text) => new Paragraph({ numbering: { reference: 'bullets', level: 0 }, children: runs(text) });
const clauseHeading = (text) => new Paragraph({
  numbering: { reference: 'clauses', level: 0 }, keepNext: true, keepLines: true, spacing: { before: 280, after: 100 },
  children: [new TextRun({ text, font: HEADING_FONT, bold: true, size: 24, color: BLUE })],
});
const clause = (text) => new Paragraph({ numbering: { reference: 'clauses', level: 1 }, spacing: { after: 100 }, children: runs(text) });

// A numbered section: heading plus its sub-clauses.
const section = (heading, ...clauses) => [clauseHeading(heading), ...clauses.map(clause)];
const spacer = (after = 120) => new Paragraph({ spacing: { after }, children: [] });

function titleBlock(title, subtitle) {
  return [
    new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun(title)] }),
    p(subtitle, { run: { color: MUTED }, para: { spacing: { after: 240 } } }),
  ];
}

// ---------- table helpers ----------

const thin = { style: BorderStyle.SINGLE, size: 4, color: LINE };
const none = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const BORDERS = { top: thin, bottom: thin, left: thin, right: thin };
const NO_BORDERS = { top: none, bottom: none, left: none, right: none };

function cell(content, width, opts = {}) {
  const paras = (Array.isArray(content) ? content : [content]).map((c) =>
    c instanceof Paragraph
      ? c
      : new Paragraph({ alignment: opts.align, children: runs(String(c), { size: 20, ...opts.run }) }));
  return new TableCell({
    width: { size: width, type: WidthType.DXA },
    borders: opts.borders || BORDERS,
    shading: opts.fill ? { type: ShadingType.CLEAR, color: 'auto', fill: opts.fill } : undefined,
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    verticalAlign: opts.valign || VerticalAlign.CENTER,
    columnSpan: opts.span,
    children: paras,
  });
}

function table(columnWidths, rows) {
  return new Table({ width: { size: CONTENT_W, type: WidthType.DXA }, layout: TableLayoutType.FIXED, columnWidths, rows });
}

// Header row in brand blue, body rows striped.
function dataTable(headers, widths, body) {
  const head = new TableRow({
    tableHeader: true,
    children: headers.map((h, i) => cell(h, widths[i], { fill: BLUE, run: { bold: true, color: 'FFFFFF' } })),
  });
  const rows = body.map((r, ri) => new TableRow({
    children: r.map((v, i) => cell(v, widths[i], { fill: ri % 2 ? BLUE_TINT : undefined })),
  }));
  return table(widths, [head, ...rows]);
}

// Label / value form. An empty value gives the client a blank box to write in.
function fieldTable(fields, labelW = 3200, minHeight = 420) {
  const valueW = CONTENT_W - labelW;
  return table([labelW, valueW], fields.map(([label, value = '']) => new TableRow({
    height: { value: minHeight, rule: HeightRule.ATLEAST },
    children: [
      cell(label, labelW, { fill: BLUE_TINT, run: { bold: true, color: INK } }),
      cell(value, valueW),
    ],
  })));
}

// Tick-box list: [item, note] rows.
function checklist(items, headers = ['', 'Item', 'Notes']) {
  const widths = [500, 5000, CONTENT_W - 5500];
  return dataTable(headers, widths, items.map(([item, note = '']) => ['☐', item, note]));
}

function signatures(parties) {
  const w = CONTENT_W / parties.length;
  const line = (label) => [
    new Paragraph({ spacing: { before: 480 }, border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: INK, space: 1 } }, children: [] }),
    new Paragraph({ children: [new TextRun({ text: label, size: 18, color: MUTED })] }),
  ];
  return table(parties.map(() => w), [new TableRow({
    children: parties.map((party) => cell([
      new Paragraph({ children: [new TextRun({ text: party, bold: true, font: HEADING_FONT, color: BLUE_DARK })] }),
      ...line('Name'), ...line('Signature'), ...line('Date'),
    ], w, { borders: NO_BORDERS, valign: VerticalAlign.TOP })),
  })]);
}

// ---------- document shell ----------

function header(docTitle) {
  return new Header({
    children: [new Paragraph({
      tabStops: [{ type: TabStopType.RIGHT, position: CONTENT_W }],
      border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: BLUE, space: 6 } },
      children: [
        new ImageRun({ type: 'png', data: LOGO, transformation: { width: 150, height: 55 } }),
        new TextRun({
          text: '\t' + docTitle.toUpperCase(),
          font: HEADING_FONT, bold: true, size: 20, color: BLUE, characterSpacing: 20,
        }),
      ],
    })],
  });
}

function footer() {
  return new Footer({
    children: [new Paragraph({
      tabStops: [{ type: TabStopType.RIGHT, position: CONTENT_W }],
      border: { top: { style: BorderStyle.SINGLE, size: 4, color: LINE, space: 6 } },
      children: [
        new TextRun({ text: 'UnityLan  ·  unitylan.co.za  ·  info@unitylan.co.za', size: 16, color: MUTED }),
        new TextRun({
          children: ['\tPage ', PageNumber.CURRENT, ' of ', PageNumber.TOTAL_PAGES],
          size: 16, color: MUTED,
        }),
      ],
    })],
  });
}

const headingRun = { font: HEADING_FONT, bold: true };

function makeDoc(docTitle, children) {
  return new Document({
    creator: 'UnityLan',
    title: `UnityLan ${docTitle}`,
    fonts: [{
      name: HEADING_FONT,
      data: fs.readFileSync(here('fonts/PlusJakartaSans-Regular.ttf')),
      bold: fs.readFileSync(here('fonts/PlusJakartaSans-Bold.ttf')),
    }],
    styles: {
      default: {
        document: { run: { font: BODY_FONT, size: 22, color: INK }, paragraph: { spacing: { after: 100, line: 276 } } },
        title: { run: { ...headingRun, size: 44, color: INK }, paragraph: { spacing: { before: 0, after: 60 }, keepNext: true } },
        heading1: {
          run: { ...headingRun, size: 26, color: BLUE },
          paragraph: { spacing: { before: 320, after: 120 }, keepNext: true, keepLines: true },
        },
      },
    },
    numbering: {
      config: [{
        reference: 'bullets',
        levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 240 } } } }],
      }, {
        // Legal-style 1. / 1.1 clauses for the agreements.
        reference: 'clauses',
        levels: [
          { level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { run: { ...headingRun, size: 24, color: BLUE }, paragraph: { indent: { left: 567, hanging: 567 } } } },
          { level: 1, format: LevelFormat.DECIMAL, text: '%1.%2', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 567, hanging: 567 } } } },
        ],
      }],
    },
    sections: [{
      properties: { page: { size: { width: PAGE_W, height: 16838 }, margin: { top: 1300, bottom: 1080, left: MARGIN, right: MARGIN, header: 500, footer: 500 } } },
      headers: { default: header(docTitle) },
      footers: { default: footer() },
      children,
    }],
  });
}

// ---------- 1. Client onboarding ----------

const onboarding = makeDoc('Client Onboarding', [
  ...titleBlock('Client Onboarding', 'Project: [Project name]  ·  Date: [Date]  ·  Prepared by: [UnityLan contact]'),
  p('Thank you for choosing UnityLan. This form gives us everything we need to plan your project and get started. Fill in what you can; anything you are unsure of, leave blank and we will go through it together on our kick-off call.'),

  h1('1. Your business'),
  fieldTable([
    ['Business / trading name'], ['Registered company name & reg. no.'], ['Physical address'],
    ['Industry'], ['Current website (if any)'], ['Social media links'],
  ]),

  h1('2. Contacts'),
  fieldTable([
    ['Primary contact (name & role)'], ['Email'], ['Phone / WhatsApp'],
    ['Who signs off the final work?'], ['Who pays invoices? (name & email)'],
  ]),

  h1('3. The project'),
  p('Which package are you interested in? (tick one)'),
  checklist([
    ['Landing page', 'From R1,500'],
    ['Business website', 'From R5,000'],
    ['Online store', 'From R10,000'],
    ['Website redesign / other', ''],
  ], ['', 'Package', 'Starting price']),
  spacer(),
  fieldTable([
    ['What should the website achieve? (e.g. enquiries, sales, bookings)'],
    ['Who are your customers?'],
    ['Pages you need (e.g. Home, About, Services, Contact)'],
    ['Websites you like and why'],
    ['Competitors'],
  ], 3200, 700),

  h1('4. Branding'),
  fieldTable([
    ['Do you have a logo?', 'Yes / No / Need one designed'],
    ['Brand colours'], ['Brand fonts'], ['Tone of voice (e.g. formal, friendly)'],
  ]),

  h1('5. Content & assets'),
  p('Please send the following, or tell us if you would like us to provide it:'),
  checklist([
    ['Logo files (vector or high-resolution PNG)'],
    ['Written content for each page'],
    ['Photos and images'],
    ['Product list with prices, descriptions and images (online stores)'],
    ['Testimonials or reviews'],
    ['Legal pages (privacy policy, terms, returns policy)'],
  ], ['', 'Item', 'Sending it / UnityLan to provide']),

  h1('6. Domain, hosting & email'),
  fieldTable([
    ['Domain name (existing or wanted)'], ['Where is the domain registered?'],
    ['Current hosting provider'], ['Business email setup needed?', 'Yes / No'],
  ]),
  small('Please do not write passwords on this form. We will arrange a secure way to share logins.'),

  h1('7. Features & integrations'),
  checklist([
    ['Contact / enquiry form'], ['WhatsApp chat button'], ['Online payments (e.g. PayFast, Yoco)'],
    ['Booking or appointments'], ['Blog / news'], ['Google Analytics & Search Console'],
    ['Newsletter sign-up'], ['Other:'],
  ], ['', 'Feature', 'Details']),

  h1('8. Timeline & budget'),
  fieldTable([
    ['Ideal launch date'], ['Is the date fixed? (e.g. event, campaign)'], ['Budget range'],
  ]),

  h1('9. How we work together'),
  bullet('A [50]% deposit is due before work starts; the balance is due before the website goes live.'),
  bullet('Your quote includes [2] rounds of revisions. Extra changes or new features are quoted separately.'),
  bullet('We reply within [1] business day on [email / WhatsApp].'),
  bullet('Timelines depend on receiving content and feedback on time; delays on either side move the launch date.'),

  h1('Agreement'),
  p('By signing, you confirm the information above is correct and agree to the working terms in section 9.'),
  signatures(['Client', 'UnityLan']),
]);

// ---------- 2. Invoice ----------

function invoiceLines() {
  const widths = [5146, 1000, 1800, 1800];
  const right = { align: AlignmentType.RIGHT };
  const head = new TableRow({
    tableHeader: true,
    children: ['Description', 'Qty', 'Rate (R)', 'Amount (R)'].map((h, i) => cell(h, widths[i], {
      fill: BLUE, run: { bold: true, color: 'FFFFFF' }, align: i ? AlignmentType.RIGHT : undefined,
    })),
  });
  const items = [
    ['[Business website: design and development]', '1', '[0.00]', '[0.00]'],
    ['[Domain registration (.co.za, 1 year)]', '1', '[0.00]', '[0.00]'],
    ['[Hosting (12 months)]', '1', '[0.00]', '[0.00]'],
    ['', '', '', ''],
  ].map((r, ri) => new TableRow({
    children: r.map((v, i) => cell(v, widths[i], { ...(i ? right : {}), fill: ri % 2 ? BLUE_TINT : undefined })),
  }));
  const total = (label, value, strong) => new TableRow({
    children: [
      cell('', widths[0] + widths[1], { span: 2, borders: NO_BORDERS }),
      cell(label, widths[2], { ...right, fill: strong ? BLUE : undefined, run: { bold: true, color: strong ? 'FFFFFF' : INK } }),
      cell(value, widths[3], { ...right, fill: strong ? BLUE : undefined, run: { bold: !!strong, color: strong ? 'FFFFFF' : INK } }),
    ],
  });
  return table(widths, [
    head, ...items,
    total('Subtotal', 'R [0.00]'),
    total('Less deposit paid', '– R [0.00]'),
    total('Amount due', 'R [0.00]', true),
  ]);
}

const half = CONTENT_W / 2;
const QUARTERS = [2437, 2437, 2436, 2436];
const invoice = makeDoc('Invoice', [
  ...titleBlock('Invoice', 'Thank you for your business.'),
  table([half, half], [new TableRow({
    children: [
      cell([
        p('FROM', { run: { ...headingRun, size: 18, color: BLUE } }),
        p('UnityLan', { run: { bold: true } }),
        p('[Street address]'), p('[City, postal code]'),
        p('info@unitylan.co.za  ·  [Phone]'), p('unitylan.co.za'),
      ], half, { borders: NO_BORDERS, valign: VerticalAlign.TOP }),
      cell([
        p('BILL TO', { run: { ...headingRun, size: 18, color: BLUE } }),
        p('[Client business name]', { run: { bold: true } }),
        p('[Contact person]'), p('[Street address]'), p('[City, postal code]'), p('[Email]'),
      ], half, { borders: NO_BORDERS, valign: VerticalAlign.TOP }),
    ],
  })]),
  spacer(200),
  table(QUARTERS, [
    new TableRow({ children: ['Invoice no.', 'Invoice date', 'Due date', 'Project'].map((h, i) => cell(h, QUARTERS[i], { fill: BLUE_TINT, run: { bold: true } })) }),
    new TableRow({ children: ['[INV-0001]', '[DD/MM/YYYY]', '[DD/MM/YYYY]', '[Project name]'].map((v, i) => cell(v, QUARTERS[i])) }),
  ]),
  spacer(200),
  invoiceLines(),
  small('UnityLan is not registered for VAT; no VAT is charged on this invoice.'),

  h1('Payment details'),
  fieldTable([
    ['Bank', '[Bank name]'], ['Account name', '[Account holder]'], ['Account number', '[Account number]'],
    ['Branch code', '[Branch code]'], ['Account type', '[Cheque / Business]'], ['Payment reference', '[INV-0001]'],
  ], 3000, 0),

  h1('Terms'),
  bullet('Payment is due within [7] days of the invoice date.'),
  bullet('Please use the invoice number as your payment reference and email proof of payment to info@unitylan.co.za.'),
  bullet('Work starts once the deposit is received. The website goes live once the balance is paid.'),
]);

// ---------- 3. Deliverables timeline ----------

const timeline = makeDoc('Deliverables Timeline', [
  ...titleBlock('Deliverables Timeline', 'Project: [Project name]  ·  Version: [1.0]  ·  Updated: [Date]'),
  fieldTable([
    ['Client', '[Client business name]'], ['Project', '[e.g. Business website, 5 pages]'],
    ['Start date', '[Date]'], ['Target launch date', '[Date]'], ['UnityLan project lead', '[Name, email]'],
    ['Client contact', '[Name, email]'],
  ], 3000, 0),

  h1('Phases & deliverables'),
  dataTable(
    ['Phase', 'Deliverable', 'Owner', 'Due', 'Status'],
    [1900, 3546, 1300, 1500, 1500],
    [
      ['1. Discovery', 'Onboarding form, kick-off call, sitemap', 'Client & UnityLan', '[Date]', '[Not started]'],
      ['2. Design', 'Homepage design for approval, then inner pages', 'UnityLan', '[Date]', '[Not started]'],
      ['3. Content', 'Final text, images, product data', 'Client', '[Date]', '[Not started]'],
      ['4. Development', 'Working site on a private preview link', 'UnityLan', '[Date]', '[Not started]'],
      ['5. Review', 'Client feedback; revision rounds', 'Client & UnityLan', '[Date]', '[Not started]'],
      ['6. Launch', 'Domain connected, site live, analytics set up', 'UnityLan', '[Date]', '[Not started]'],
      ['7. Support', 'Post-launch fixes during the support period', 'UnityLan', '[Date]', '[Not started]'],
    ],
  ),
  small('Status: Not started · In progress · Waiting on client · Done'),

  h1('What we need from you'),
  dataTable(
    ['Item', 'Needed by', 'Received'],
    [5746, 2000, 2000],
    [
      ['Completed onboarding form and signed quote', '[Date]', '☐'],
      ['Logo and brand files', '[Date]', '☐'],
      ['Page text and images', '[Date]', '☐'],
      ['Domain / hosting access (shared securely)', '[Date]', '☐'],
      ['Feedback on design', '[Within 3 business days]', '☐'],
      ['Feedback on preview site', '[Within 3 business days]', '☐'],
    ],
  ),
  p('Late content or feedback moves the launch date by the same number of days.', { para: { spacing: { before: 120 } } }),

  h1('Milestone payments'),
  dataTable(
    ['Milestone', '%', 'Amount (R)', 'Due', 'Paid'],
    [4146, 900, 1700, 1700, 1300],
    [
      ['Deposit: before work starts', '[50]', '[0.00]', '[Date]', '☐'],
      ['Balance: before launch', '[50]', '[0.00]', '[Date]', '☐'],
    ],
  ),

  h1('Revisions & changes'),
  bullet('The project includes [2] rounds of revisions on the design and [1] round on the finished site.'),
  bullet('Anything outside the agreed scope (new pages, features or extra revision rounds) is a change request. We will quote it and confirm the new timeline before starting.'),
]);

// ---------- 4. Final sign-off & handover ----------

const handover = makeDoc('Sign-off & Handover', [
  ...titleBlock('Project Sign-off & Handover', 'Project: [Project name]  ·  Handover date: [Date]'),
  fieldTable([
    ['Client', '[Client business name]'], ['Live website', '[https://www.example.co.za]'],
    ['Launch date', '[Date]'], ['UnityLan project lead', '[Name]'],
  ], 3000, 0),

  h1('1. Deliverables'),
  checklist([
    ['[Website: number of pages as quoted]', '[Live]'],
    ['Mobile-friendly layout tested on phone, tablet and desktop', ''],
    ['Contact form / enquiries going to [email]', ''],
    ['Domain connected with SSL (https)', ''],
    ['Google Analytics and Search Console set up', ''],
    ['Basic SEO: page titles, descriptions, sitemap', ''],
    ['[Online payments / booking / other features]', ''],
  ], ['✓', 'Deliverable', 'Notes']),

  h1('2. Access & accounts'),
  p('The following accounts are owned by you. Passwords are shared separately through [a password manager / secure link], never in this document.'),
  dataTable(
    ['Account', 'Provider / URL', 'Login (username)', 'Owner'],
    [2300, 2846, 2700, 1900],
    [
      ['Domain registrar', '[Provider]', '[Username]', '[Client]'],
      ['Hosting', '[Provider]', '[Username]', '[Client]'],
      ['Website admin / CMS', '[URL]/admin', '[Username]', '[Client]'],
      ['Business email', '[Provider]', '[Username]', '[Client]'],
      ['Google Analytics', 'analytics.google.com', '[Google account]', '[Client]'],
      ['Google Search Console', 'search.google.com/search-console', '[Google account]', '[Client]'],
      ['Payment gateway', '[Provider]', '[Username]', '[Client]'],
    ],
  ),
  small('We recommend changing all passwords after handover and turning on two-factor authentication.'),

  h1('3. Training & documentation'),
  checklist([
    ['Walk-through of how to edit pages and content', '[Date]'],
    ['How-to guide / recording shared', '[Link]'],
    ['[Online store: adding products and managing orders]', ''],
  ], ['✓', 'Item', 'Date / link']),

  h1('4. Support after launch'),
  bullet('Free support for [30] days after launch covers fixing anything that does not work as agreed.'),
  bullet('New features, new pages, content updates and changes to approved designs are quoted separately, or covered by a monthly plan of R[0.00] per month.'),
  bullet('Domain and hosting renewals are due on [date] each year and are [the client’s responsibility / billed by UnityLan].'),
  bullet('Support requests: info@unitylan.co.za or [WhatsApp number].'),

  h1('5. Outstanding items'),
  dataTable(
    ['Item', 'Owner', 'Due'],
    [5746, 2000, 2000],
    [['[None]', '', ''], ['', '', '']],
  ),

  h1('6. Final payment'),
  fieldTable([
    ['Final invoice', '[INV-0002]'], ['Amount', 'R [0.00]'], ['Paid on', '[Date]'],
  ], 3000, 0),

  h1('Acceptance'),
  p('By signing, the client confirms that the deliverables above have been received and accepted, that the project is complete, and that the account access listed has been handed over. Any further work falls under the support terms in section 4.'),
  signatures(['Client', 'UnityLan']),
]);

// ---------- 5. Quote ----------

// Two-column price table with a blue total row.
function priceTable(items, totalLabel) {
  const widths = [CONTENT_W - 2200, 2200];
  const right = { align: AlignmentType.RIGHT };
  const head = new TableRow({
    tableHeader: true,
    children: ['Item', 'Price (R)'].map((h, i) => cell(h, widths[i], { fill: BLUE, run: { bold: true, color: 'FFFFFF' }, ...(i ? right : {}) })),
  });
  const rows = items.map(([item, price], ri) => new TableRow({
    children: [cell(item, widths[0], { fill: ri % 2 ? BLUE_TINT : undefined }), cell(price, widths[1], { ...right, fill: ri % 2 ? BLUE_TINT : undefined })],
  }));
  const total = totalLabel ? [new TableRow({
    children: [
      cell(totalLabel, widths[0], { ...right, fill: BLUE, run: { bold: true, color: 'FFFFFF' } }),
      cell('R [0.00]', widths[1], { ...right, fill: BLUE, run: { bold: true, color: 'FFFFFF' } }),
    ],
  })] : [];
  return table(widths, [head, ...rows, ...total]);
}

const quote = makeDoc('Quote', [
  ...titleBlock('Quote', 'Prepared for [Client business name]  ·  [Project name]'),
  table(QUARTERS, [
    new TableRow({ children: ['Quote no.', 'Date', 'Valid until', 'Prepared by'].map((h, i) => cell(h, QUARTERS[i], { fill: BLUE_TINT, run: { bold: true } })) }),
    new TableRow({ children: ['[Q-0001]', '[DD/MM/YYYY]', '[30 days from date]', '[Name]'].map((v, i) => cell(v, QUARTERS[i])) }),
  ]),

  h1('Project overview'),
  p('[One or two sentences on what the client needs and what this project will deliver, e.g. a 5-page business website that brings in enquiries from local customers.]'),

  h1('What’s included'),
  bullet('[Custom design for up to 5 pages: Home, About, Services, Gallery, Contact]'),
  bullet('Mobile-friendly layout, tested on phone, tablet and desktop'),
  bullet('[Contact form and WhatsApp button]'),
  bullet('Basic SEO: page titles, descriptions, sitemap, Google Search Console'),
  bullet('Google Analytics setup'),
  bullet('[2] rounds of revisions on the design and [1] on the finished site'),
  bullet('[30] days of support after launch'),

  h1('Not included'),
  p('These can be added if needed; we will quote them separately:'),
  bullet('Writing page content or sourcing photos (unless listed above)'),
  bullet('Logo or brand design'),
  bullet('Third-party costs: domain, hosting, paid plugins, payment gateway fees'),
  bullet('Ongoing updates after the support period'),

  h1('Investment'),
  priceTable([
    ['[Business website: design and development]', '[0.00]'],
    ['[Additional feature]', '[0.00]'],
  ], 'Total (once-off)'),
  small('UnityLan is not registered for VAT; no VAT is charged.'),

  h1('Optional extras'),
  priceTable([
    ['[Logo design]', '[0.00]'],
    ['[Copywriting, per page]', '[0.00]'],
  ]),

  h1('Recurring costs'),
  priceTable([
    ['[Domain registration (.co.za), per year]', '[0.00]'],
    ['[Hosting, per month]', '[0.00]'],
    ['[Maintenance plan, per month (optional)]', '[0.00]'],
  ]),

  h1('Timeline & payment'),
  bullet('Estimated timeline: [3–4] weeks from receiving the deposit and all content.'),
  bullet('[50]% deposit (R[0.00]) to start; [50]% balance (R[0.00]) before the website goes live.'),

  h1('Acceptance'),
  p('By signing, the client accepts this quote and the UnityLan Service Agreement and POPIA Operator Agreement that go with it. This quote is valid until the date above.'),
  signatures(['Client', 'UnityLan']),
]);

// ---------- 6. Service agreement ----------

const partiesTable = () => fieldTable([
  ['Service provider', 'UnityLan, [sole proprietor / company name and registration no.], [address], info@unitylan.co.za (“UnityLan”)'],
  ['Client', '[Client business name], [registration no.], [address], represented by [name and role] (“the Client”)'],
  ['Quote reference', '[Q-0001]'],
], 2600, 0);

const agreement = makeDoc('Service Agreement', [
  ...titleBlock('Website Services Agreement', 'Agreement date: [Date]'),
  partiesTable(),
  spacer(),

  ...section('The agreement',
    'This agreement sets out the terms on which UnityLan provides website design, development and related services to the Client.',
    'The accepted quote describes the scope, price and timeline. This agreement and the POPIA Operator Agreement apply to that quote and to any approved change requests.',
    'If this agreement and the quote conflict, the quote applies to scope and price, and this agreement applies to everything else.'),

  ...section('Scope of work',
    'UnityLan will deliver the work described in the quote.',
    'Anything not listed in the quote, including new pages, features or extra revision rounds, is outside the scope. UnityLan will quote it on a change request, and work starts only once the Client approves it in writing.'),

  ...section('Client responsibilities',
    'The Client will supply content, images, logins and feedback by the dates in the deliverables timeline, and give feedback within [5] business days of each request.',
    'The Client confirms that it owns, or has permission to use, all content it supplies (text, images, logos, videos), and that the content is lawful and accurate. The Client is responsible for any claim arising from content it supplies.',
    'The Client is responsible for the legal content of its own website, including its privacy policy, terms and conditions and returns policy, unless the quote states that UnityLan will prepare them.',
    'The Client will appoint one contact person who can give feedback and approvals on its behalf.'),

  ...section('Fees and payment',
    'Fees are as set out in the quote. UnityLan is not registered for VAT, so no VAT is charged. If UnityLan registers for VAT, VAT will be added to fees invoiced after that date, as the law requires.',
    'A deposit of [50]% is due before work starts. The balance is due before the website goes live or is handed over.',
    'Invoices are payable within [7] days of the invoice date by EFT, using the invoice number as reference.',
    'Third-party costs (domains, hosting, paid themes or plugins, payment gateway and other subscription fees) are payable by the Client, whether paid directly or re-billed by UnityLan.',
    'If an invoice is overdue, UnityLan may pause work, and withhold launch or handover, until it is paid.'),

  ...section('Timelines and delays',
    'Timelines are estimates based on the Client supplying content and feedback on time. Delays by the Client move the launch date by at least the same number of days.',
    'If the Client does not respond for [30] days, UnityLan may pause the project. Restarting depends on UnityLan’s availability and may involve a restart fee.',
    'If the Client does not respond for [60] days, UnityLan may close the project and invoice for work completed to date.'),

  ...section('Revisions and acceptance',
    'The number of revision rounds is set out in the quote. A revision round is one consolidated list of changes from the Client.',
    'When the website is ready for launch, UnityLan will ask the Client to review it. The Client has [5] business days to report anything that does not match the agreed scope.',
    'The work is accepted when the Client signs the sign-off and handover document, when the review period ends without written feedback, or when the Client starts using the website publicly, whichever happens first.'),

  ...section('Ownership and intellectual property',
    'Once all fees are paid in full, the Client owns the final design, content and code created specifically for its website.',
    'UnityLan keeps ownership of its pre-existing tools, code, templates and know-how. The Client receives a permanent, non-exclusive licence to use them as part of its website.',
    'Third-party software, themes, plugins, fonts and stock images are used under their own licences, which the Client agrees to follow.',
    'Until all fees are paid, UnityLan keeps ownership of the work and the Client may not use it.',
    'UnityLan may show the completed website and a short description in its portfolio and marketing, unless the Client asks it not to in writing.'),

  ...section('Domains, hosting and third parties',
    'Where possible, domains and hosting accounts are registered in the Client’s name and the Client keeps access to them.',
    'UnityLan is not responsible for outages, data loss, price changes or changes in service by third-party providers such as hosts, domain registrars, payment gateways or plugin developers.'),

  ...section('Support and warranty',
    'For [30] days after launch, UnityLan will fix, free of charge, anything that does not work as agreed in the scope.',
    'This does not cover problems caused by changes made by the Client or others, third-party updates or outages, or new requests. That work is quoted separately or covered by a maintenance plan.'),

  ...section('Confidentiality',
    'Each party will keep the other’s confidential information (including logins, business information and customer data) private and use it only for this project. This continues after the agreement ends.'),

  ...section('Personal information (POPIA)',
    'Where UnityLan processes personal information on the Client’s behalf, it does so as an operator under the Protection of Personal Information Act 4 of 2013. The POPIA Operator Agreement forms part of this agreement.'),

  ...section('Limitation of liability',
    'UnityLan’s total liability under this agreement is limited to the fees the Client paid for the project concerned.',
    'Neither party is liable for indirect or consequential loss, including lost profits, revenue or data, except where the loss results from gross negligence, wilful misconduct or fraud.',
    'Nothing in this agreement limits any rights the Client has under the Consumer Protection Act 68 of 2008, where that Act applies.'),

  ...section('Cancellation',
    'Either party may cancel this agreement by giving written notice. The Client must pay for all work done up to the cancellation date, and for any third-party costs already committed. The deposit is set off against this amount; any balance of the deposit above it is refunded.',
    'Either party may cancel immediately if the other breaches this agreement and does not fix the breach within [10] business days of written notice.',
    'On cancellation, UnityLan will hand over completed work that has been paid for.'),

  ...section('Disputes',
    'The parties will first try to resolve any dispute through good-faith discussion within [10] business days.',
    'If that fails, either party may refer the dispute to mediation or to a South African court with jurisdiction.'),

  ...section('General',
    'This agreement is governed by the laws of the Republic of South Africa.',
    'This agreement, the quote, approved change requests and the POPIA Operator Agreement are the whole agreement between the parties. Changes are valid only if agreed in writing; email counts as writing.',
    'Notices may be sent by email to the addresses above.',
    'This agreement may be signed electronically and in separate copies.'),

  h1('Signatures'),
  signatures(['For the Client', 'For UnityLan']),
]);

// ---------- 7. POPIA operator agreement ----------

const popia = makeDoc('POPIA Operator Agreement', [
  ...titleBlock('POPIA Operator Agreement', 'Agreement date: [Date]'),
  partiesTable(),
  spacer(),

  ...section('Purpose and roles',
    'This agreement meets the requirements of sections 20 and 21 of the Protection of Personal Information Act 4 of 2013 (“POPIA”). Words defined in POPIA have the same meaning here.',
    'The Client is the responsible party. UnityLan is the operator, processing personal information on the Client’s behalf while building, hosting, maintaining and supporting the Client’s website.',
    'This agreement forms part of the Website Services Agreement.'),

  ...section('Details of the processing',
    'The data subjects, types of personal information and purposes of processing are set out in Schedule A.',
    'UnityLan will process personal information only for those purposes, only with the Client’s knowledge or authorisation, and not for its own purposes.'),

  ...section('Confidentiality',
    'UnityLan will treat all personal information as confidential and will not disclose it unless the Client authorises it or the law requires it.',
    'Anyone working for UnityLan who has access to the personal information is bound by confidentiality.'),

  ...section('Security safeguards',
    'UnityLan will take appropriate, reasonable technical and organisational measures to prevent loss of, damage to, unauthorised destruction of, and unlawful access to or processing of personal information, as required by section 19 of POPIA.',
    'These include: limiting access to people who need it; strong, unique passwords and two-factor authentication where available; encrypted connections (SSL); sharing logins through a password manager or secure link, never by plain email or chat; keeping website software and plugins updated during the support or maintenance period; and backups where hosting is managed by UnityLan.'),

  ...section('Security compromises',
    'If UnityLan has reasonable grounds to believe that personal information has been accessed or acquired by an unauthorised person, it will notify the Client immediately, and in any case within [24] hours of becoming aware of it.',
    'UnityLan will give the Client the information it has about the compromise and help the Client to limit the damage. The Client is responsible for notifying the Information Regulator and affected data subjects under section 22 of POPIA.'),

  ...section('Sub-operators and cross-border transfers',
    'The Client authorises UnityLan to use the service providers listed in Schedule B (for example hosting, email, payment and analytics providers). UnityLan will tell the Client before adding or replacing a provider that handles the personal information.',
    'Some providers may store information outside South Africa. UnityLan will use only providers that are subject to laws, binding rules or agreements giving an adequate level of protection, as required by section 72 of POPIA.'),

  ...section('Data subject requests',
    'If UnityLan receives a request from a data subject (for example to access, correct or delete their information), it will pass the request to the Client promptly and help the Client respond.'),

  ...section('Client responsibilities',
    'The Client is responsible for having a lawful basis for collecting the personal information, publishing a privacy policy on its website, and getting consent where POPIA requires it, including consent for direct marketing under section 69.'),

  ...section('End of processing',
    'When the services end, UnityLan will return the personal information to the Client or delete it, as the Client chooses, within [30] days, unless the law requires it to be kept.',
    'UnityLan will remove its own access to the Client’s accounts at handover, or when asked.'),

  ...section('Compliance information',
    'On reasonable request, UnityLan will give the Client the information it needs to show that this agreement is being followed.'),

  h1('Schedule A: Personal information processed'),
  fieldTable([
    ['Data subjects', '[Website visitors, customers, newsletter subscribers, the Client’s staff]'],
    ['Types of personal information', '[Names, email addresses, phone numbers, delivery addresses, order details, messages sent through forms, IP addresses and analytics data]'],
    ['Purposes', '[Building, hosting, maintaining and supporting the website; receiving enquiries and orders on the Client’s behalf]'],
    ['Duration', '[For the duration of the project and any maintenance plan]'],
  ], 3000, 0),

  h1('Schedule B: Approved service providers'),
  dataTable(
    ['Provider', 'Service', 'Data stored in'],
    [3200, 3546, 3000],
    [
      ['[Hosting provider]', 'Website and database hosting', '[South Africa]'],
      ['[Email provider]', 'Business email / form delivery', '[Country]'],
      ['[Payment gateway, e.g. PayFast, Yoco]', 'Online payments', '[South Africa]'],
      ['Google', 'Analytics and Search Console', '[United States / EU]'],
      ['', '', ''],
    ],
  ),

  h1('Signatures'),
  signatures(['For the Client (responsible party)', 'For UnityLan (operator)']),
]);

// ---------- 8. Change request ----------

const changeRequest = makeDoc('Change Request', [
  ...titleBlock('Change Request', 'Anything outside the agreed scope is quoted and approved here before work starts.'),
  table(QUARTERS, [
    new TableRow({ children: ['Change no.', 'Date', 'Project', 'Requested by'].map((h, i) => cell(h, QUARTERS[i], { fill: BLUE_TINT, run: { bold: true } })) }),
    new TableRow({ children: ['[CR-001]', '[DD/MM/YYYY]', '[Project name]', '[Name]'].map((v, i) => cell(v, QUARTERS[i])) }),
  ]),

  h1('1. The change'),
  fieldTable([
    ['What needs to change?', '[Describe the change, e.g. add a booking page with an online calendar]'],
    ['Why?', '[Reason for the change]'],
    ['Original scope reference', '[Quote Q-0001, section / item]'],
  ], 3000, 700),

  h1('2. Impact'),
  fieldTable([
    ['Cost', 'R [0.00] once-off  ·  R [0.00] per month (if any)'],
    ['Extra time needed', '[Number] business days'],
    ['New launch date', '[Date] (was [Date])'],
    ['Other effects', '[e.g. needs new content from the Client, affects another page or feature]'],
  ], 3000, 0),
  small('UnityLan is not registered for VAT; no VAT is charged.'),

  h1('3. Payment'),
  p('Tick one:'),
  checklist([
    ['Payable before work on the change starts'],
    ['Added to the balance invoice'],
    ['No charge'],
  ], ['', 'Option', 'Notes']),

  h1('4. Approval'),
  checklist([['Approved: go ahead as described above'], ['Declined: continue with the original scope']], ['', 'Decision', 'Comments']),
  spacer(),
  p('Work on the change starts only after this form is signed (or approved by email). All other terms of the Website Services Agreement still apply.'),
  signatures(['Client', 'UnityLan']),
]);

// ---------- write ----------

const docs = {
  '01-client-onboarding.docx': onboarding,
  '02-invoice.docx': invoice,
  '03-deliverables-timeline.docx': timeline,
  '04-signoff-handover.docx': handover,
  '05-quote.docx': quote,
  '06-service-agreement.docx': agreement,
  '07-popia-operator-agreement.docx': popia,
  '08-change-request.docx': changeRequest,
};

(async () => {
  for (const [name, doc] of Object.entries(docs)) {
    fs.writeFileSync(here(name), await Packer.toBuffer(doc));
    console.log('wrote', name);
  }
})();

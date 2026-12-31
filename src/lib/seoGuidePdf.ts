// Pure client-side PDF generator for the Beyond Book Publishing SEO Dashboard User Guide.
// Runs strictly inside the authenticated Admin/SEO Dashboard without exposing any public files.

const HELV_WIDTHS: Record<string, number> = {
  " ": 278, "!": 278, '"': 355, "#": 556, "$": 556, "%": 889, "&": 667, "'": 191,
  "(": 333, ")": 333, "*": 389, "+": 584, ",": 278, "-": 333, ".": 278, "/": 278,
  "0": 556, "1": 556, "2": 556, "3": 556, "4": 556, "5": 556, "6": 556, "7": 556, "8": 556, "9": 556,
  ":": 278, ";": 278, "<": 584, "=": 584, ">": 584, "?": 556, "@": 1015,
  "A": 667, "B": 667, "C": 722, "D": 722, "E": 667, "F": 611, "G": 778, "H": 722,
  "I": 278, "J": 500, "K": 667, "L": 556, "M": 833, "N": 722, "O": 778, "P": 667,
  "Q": 778, "R": 722, "S": 667, "T": 611, "U": 722, "V": 667, "W": 944, "X": 667,
  "Y": 667, "Z": 611, "[": 278, "\\": 278, "]": 278, "^": 469, "_": 556, "`": 333,
  "a": 556, "b": 556, "c": 500, "d": 556, "e": 556, "f": 278, "g": 556, "h": 556,
  "i": 222, "j": 222, "k": 500, "l": 222, "m": 833, "n": 556, "o": 556, "p": 556,
  "q": 556, "r": 333, "s": 500, "t": 278, "u": 556, "v": 500, "w": 722, "x": 500,
  "y": 500, "z": 500, "{": 334, "|": 260, "}": 334, "~": 584,
};

type RgbTuple = [number, number, number];

const C: Record<string, RgbTuple> = {
  navy: [7 / 255, 8 / 255, 42 / 255],
  gold: [245 / 255, 197 / 255, 24 / 255],
  goldBg: [254 / 255, 249 / 255, 231 / 255],
  goldBorder: [230 / 255, 178 / 255, 18 / 255],
  blue: [34 / 255, 113 / 255, 177 / 255],
  blueBg: [239 / 255, 246 / 255, 255 / 255],
  red: [185 / 255, 28 / 255, 28 / 255],
  redBg: [254 / 255, 242 / 255, 242 / 255],
  slate: [55 / 255, 65 / 255, 81 / 255],
  muted: [107 / 255, 114 / 255, 128 / 255],
  border: [229 / 255, 231 / 255, 235 / 255],
  lightBg: [248 / 255, 250 / 255, 252 / 255],
  white: [1, 1, 1],
};

const PW = 612;
const PH = 792;
const ML = 44;
const MR = 44;
const CW = PW - ML - MR;

function sanitizeAscii(str: string): string {
  return String(str)
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2022/g, "*")
    .replace(/\u2192/g, "->")
    .replace(/[^\x20-\x7E]/g, " ");
}

function measureWidth(text: string, fontSize: number, isBold = false): number {
  const s = sanitizeAscii(text);
  let w = 0;
  for (const ch of s) {
    w += HELV_WIDTHS[ch] ?? 556;
  }
  const factor = isBold ? 1.09 : 1.02;
  return (w / 1000) * fontSize * factor;
}

function wrapText(text: string, maxWidth: number, fontSize: number, isBold = false): string[] {
  const clean = sanitizeAscii(text);
  const words = clean.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (measureWidth(candidate, fontSize, isBold) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [""];
}

function pdfEscape(str: string): string {
  return sanitizeAscii(str)
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

class PdfBuilder {
  pages: string[] = [];
  cur: string[] = [];
  y = PH - 60;

  newPage(skipHeader = false) {
    if (this.cur.length) this.pages.push(this.cur.join("\n"));
    this.cur = [];
    if (!skipHeader) {
      this.rect(0, PH - 42, PW, 42, C.navy);
      this.rect(0, PH - 45, PW, 3, C.gold);
      this.text(ML, PH - 26, "BEYOND BOOK PUBLISHING", 10, true, C.gold);
      this.textRight(PW - MR, PH - 26, "SEO Dashboard User Manual", 9.5, false, C.white);
      this.y = PH - 64;
    } else {
      this.y = PH - 40;
    }
  }

  ensureSpace(needed: number) {
    if (this.y - needed < 52) {
      this.newPage(false);
    }
  }

  rgb(col: RgbTuple, fill = true) {
    return `${col[0].toFixed(3)} ${col[1].toFixed(3)} ${col[2].toFixed(3)} ${fill ? "rg" : "RG"}`;
  }

  rect(x: number, y: number, w: number, h: number, fillCol: RgbTuple | null, strokeCol: RgbTuple | null = null, lineWidth = 0.8) {
    this.cur.push("q");
    if (fillCol) {
      this.cur.push(this.rgb(fillCol, true));
      this.cur.push(`${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
    }
    if (strokeCol) {
      this.cur.push(this.rgb(strokeCol, false));
      this.cur.push(`${lineWidth} w`);
      this.cur.push(`${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re S`);
    }
    this.cur.push("Q");
  }

  line(x1: number, y1: number, x2: number, y2: number, col = C.border, lw = 0.75) {
    this.cur.push("q");
    this.cur.push(this.rgb(col, false));
    this.cur.push(`${lw} w`);
    this.cur.push(`${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`);
    this.cur.push("Q");
  }

  text(x: number, y: number, str: string, size = 10, bold = false, col = C.slate, mono = false) {
    const font = mono ? "/F3" : bold ? "/F2" : "/F1";
    this.cur.push("BT");
    this.cur.push(`${font} ${size} Tf`);
    this.cur.push(this.rgb(col, true));
    this.cur.push(`1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm`);
    this.cur.push(`(${pdfEscape(str)}) Tj`);
    this.cur.push("ET");
  }

  textRight(xRight: number, y: number, str: string, size = 10, bold = false, col = C.slate) {
    const w = measureWidth(str, size, bold);
    this.text(xRight - w, y, str, size, bold, col);
  }

  sectionHeading(num: string, title: string, subtitle = "") {
    this.ensureSpace(44);
    this.y -= 6;
    this.rect(ML, this.y - 16, 22, 18, C.navy);
    this.text(ML + (num.length > 1 ? 4.5 : 7.5), this.y - 10.5, num, 10, true, C.gold);
    this.text(ML + 30, this.y - 11, title, 13, true, C.navy);
    if (subtitle) {
      this.text(ML + 30, this.y - 24, subtitle, 8.8, false, C.muted);
      this.line(ML, this.y - 30, PW - MR, this.y - 30, C.border, 0.8);
      this.y -= 40;
    } else {
      this.line(ML, this.y - 22, PW - MR, this.y - 22, C.border, 0.8);
      this.y -= 31;
    }
  }

  subHeading(title: string) {
    this.ensureSpace(22);
    this.y -= 3;
    this.text(ML, this.y - 10.5, title, 10.5, true, C.blue);
    this.y -= 17;
  }

  paragraph(str: string, size = 9.5, col = C.slate, indent = 0) {
    const lines = wrapText(str, CW - indent, size, false);
    const lh = size * 1.42;
    this.ensureSpace(lines.length * lh + 4);
    for (const ln of lines) {
      this.text(ML + indent, this.y - size, ln, size, false, col);
      this.y -= lh;
    }
    this.y -= 3;
  }

  bullet(lead: string, body: string, size = 9.5) {
    const full = lead ? `${lead}: ${body}` : body;
    const lines = wrapText(full, CW - 18, size, false);
    const lh = size * 1.4;
    this.ensureSpace(lines.length * lh + 3);
    this.rect(ML + 4, this.y - size + 2.5, 4, 4, C.gold);
    lines.forEach((ln, idx) => {
      if (idx === 0 && lead && ln.startsWith(`${lead}:`)) {
        const prefix = `${lead}:`;
        const rest = ln.slice(prefix.length).trimStart();
        const pw = measureWidth(prefix, size, true);
        this.text(ML + 15, this.y - size, prefix, size, true, C.navy);
        this.text(ML + 15 + pw + 3, this.y - size, rest, size, false, C.slate);
      } else {
        this.text(ML + 15, this.y - size, ln, size, false, C.slate);
      }
      this.y -= lh;
    });
    this.y -= 2;
  }

  callout(title: string, items: string[], bgCol = C.goldBg, borderCol = C.goldBorder, titleCol = C.navy) {
    const padX = 12;
    const padY = 9;
    const textW = CW - padX * 2 - 14;
    const prepared = items.map((it) => wrapText(it, textW, 8.8, false));
    const totalLines = prepared.reduce((acc, a) => acc + a.length, 0);
    const boxH = padY * 2 + 15 + totalLines * 12 + Math.max(0, items.length - 1) * 2;
    this.ensureSpace(boxH + 6);

    const topY = this.y;
    const botY = topY - boxH;
    this.rect(ML, botY, CW, boxH, bgCol, borderCol, 0.9);
    this.rect(ML, botY, 4, boxH, borderCol);

    let cy = topY - padY - 9;
    this.text(ML + padX, cy, title, 9.8, true, titleCol);
    cy -= 14;
    for (const lines of prepared) {
      lines.forEach((ln, idx) => {
        if (idx === 0) {
          this.text(ML + padX, cy, "*", 8.8, true, titleCol);
        }
        this.text(ML + padX + 10, cy, ln, 8.8, false, C.slate);
        cy -= 12;
      });
      cy -= 2;
    }
    this.y = botY - 8;
  }

  table(headers: string[], rows: string[][], colWidths: number[]) {
    const padTop = 5.5;
    const lh = 10.5;
    const headerH = 21;
    this.ensureSpace(headerH + 28);

    const drawHeader = () => {
      let cx = ML;
      this.rect(ML, this.y - headerH, CW, headerH, C.navy);
      headers.forEach((h, i) => {
        this.text(cx + 8, this.y - 13.5, h, 8.3, true, C.gold);
        cx += colWidths[i];
      });
      this.y -= headerH;
    };

    drawHeader();

    rows.forEach((row, rIdx) => {
      const wrappedCols = row.map((cell, cIdx) =>
        wrapText(cell, colWidths[cIdx] - 16, 8.3, cIdx === 0)
      );
      const maxLines = Math.max(...wrappedCols.map((w) => w.length));
      const rowH = Math.max(19, padTop * 2 + maxLines * lh - 1.5);
      if (this.y - rowH < 50) {
        this.newPage(false);
        drawHeader();
      }
      const bg = rIdx % 2 === 0 ? C.white : C.lightBg;
      this.rect(ML, this.y - rowH, CW, rowH, bg, C.border, 0.5);
      let rx = ML;
      wrappedCols.forEach((lines, cIdx) => {
        lines.forEach((ln, lIdx) => {
          this.text(
            rx + 8,
            this.y - padTop - 6.5 - lIdx * lh,
            ln,
            8.3,
            cIdx === 0,
            cIdx === 0 ? C.navy : C.slate
          );
        });
        rx += colWidths[cIdx];
      });
      this.y -= rowH;
    });
    this.y -= 8;
  }

  buildBytes(): Uint8Array {
    if (this.cur.length) this.pages.push(this.cur.join("\n"));
    const total = this.pages.length;

    const finalizedPages = this.pages.map((stream, i) => {
      const footer = [
        "q",
        `0.898 0.906 0.922 RG 0.75 w ${ML} 36 m ${PW - MR} 36 l S`,
        "Q",
        "BT",
        `/F1 8 Tf ${this.rgb(C.muted, true)} 1 0 0 1 ${ML} 22 Tm (Beyond Book Publishing  |  SEO Operations Guide) Tj`,
        "ET",
        "BT",
        `/F2 8 Tf ${this.rgb(C.navy, true)} 1 0 0 1 ${(PW - MR - measureWidth(`Page ${i + 1} of ${total}`, 8, true)).toFixed(2)} 22 Tm (Page ${i + 1} of ${total}) Tj`,
        "ET",
      ].join("\n");
      return `${stream}\n${footer}`;
    });

    const objects: string[] = [];
    const addObj = (body: string) => {
      objects.push(body);
      return objects.length;
    };

    const catalogId = addObj("");
    const pagesId = addObj("");
    const f1Id = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
    const f2Id = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");
    const f3Id = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>");

    const pageIds: number[] = [];
    for (const content of finalizedPages) {
      const len = content.length;
      const contentId = addObj(`<< /Length ${len} >>\nstream\n${content}\nendstream`);
      const pageId = addObj(
        `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << /F1 ${f1Id} 0 R /F2 ${f2Id} 0 R /F3 ${f3Id} 0 R >> >> /Contents ${contentId} 0 R >>`
      );
      pageIds.push(pageId);
    }

    objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
    objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageIds.length} >>`;

    let pdf = "%PDF-1.4\n";
    const offsets: number[] = [0];
    objects.forEach((obj, idx) => {
      offsets.push(pdf.length);
      pdf += `${idx + 1} 0 obj\n${obj}\nendobj\n`;
    });

    const xrefPos = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n`;
    pdf += "0000000000 65535 f \n";
    for (let i = 1; i <= objects.length; i++) {
      pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;

    const bytes = new Uint8Array(pdf.length);
    for (let i = 0; i < pdf.length; i++) {
      bytes[i] = pdf.charCodeAt(i) & 0xff;
    }
    return bytes;
  }
}

export function buildSeoGuidePdfBytes(): Uint8Array {
  const doc = new PdfBuilder();

  // ================= PAGE 1 =================
  doc.newPage(true);

  doc.rect(0, PH - 135, PW, 135, C.navy);
  doc.rect(0, PH - 140, PW, 5, C.gold);
  doc.text(ML, PH - 44, "BEYOND BOOK PUBLISHING", 10.5, true, C.gold);
  doc.text(ML, PH - 74, "SEO Dashboard User Guide", 24, true, C.white);
  doc.text(ML, PH - 96, "Complete Step-by-Step Manual for Meta Tags, Indexation, Schema, Sitemaps & Page Optimization", 10, false, [209 / 255, 213 / 255, 219 / 255]);
  doc.text(ML, PH - 116, "Platform: beyondbookpublishing.com   |   Dashboard Role: SEO Manager", 8.5, false, C.gold);

  doc.y = PH - 158;

  doc.callout(
    "Quick Access & Login Details",
    [
      "Dashboard Login URL: Visit /admin on your website domain (e.g. https://beyondbookpublishing.com/admin).",
      "Username: seo   |   Password: Use your assigned SEO password (contact the site owner if you need a reset).",
      "Full SEO Scope: Full control over SEO & Indexation, Meta Tags, Sitemap, Robots.txt, Schema JSON-LD, 15 Service Pages, Pages & Copy, Header/Branding, Portfolio Books, and Media Alt Tags.",
      "Focused Workspace: Customer Leads, Live Messenger Chat, Pricing, Blog Admin, Hosting, and Security settings are intentionally excluded so you can work cleanly on SEO."
    ],
    C.blueBg,
    C.blue,
    C.navy
  );

  doc.sectionHeading("1", "Understanding the Top Toolbar & Live Sync", "Every change syncs directly with Cloud Firestore and the live website.");

  doc.bullet("Firestore Live Badge (Green Dot)", "Confirms the dashboard is connected in real time to Cloud Firestore.");
  doc.bullet("Save Changes (Gold Button)", "ALWAYS click 'Save Changes' (or the blue Save button inside each tab) after editing. Changes save directly to Firebase and update the live site immediately.");
  doc.bullet("Clear Cache & Sync (Green Button)", "Purges server and browser cache after major SEO updates (such as turning indexing ON or updating sitemap/robots.txt) so bots and visitors see changes right away.");
  doc.bullet("View Live Site", "Opens the live public website in a new browser tab so you can inspect your updates.");
  doc.bullet("Logout", "Signs out of your SEO session securely when done.");

  doc.sectionHeading("2", "Left Sidebar Navigation (Your 7 Workspaces)", "Switch between SEO and content optimization sections using the left sidebar.");

  doc.table(
    ["Sidebar Tab", "What You Can Manage Inside"],
    [
      ["SEO Dashboard", "Summary metrics, live indexation status, and quick navigation."],
      ["Services (15 Pages)", "Edit H1 headings, subtitles, overview copy, FAQs, image alt tags & schema on all 15 services."],
      ["Pages & Copy", "Create new SEO landing pages and edit Homepage, About, Contact & Footer copy."],
      ["Header & Branding", "Update Logo, Browser Favicon, Header Email/Phone, CTA text & Top Navigation menu links."],
      ["Portfolio Books", "Add or update showcased book covers, descriptions, and alt attributes."],
      ["Media & Images", "Manage Hero, About, OG Share Card & Contact image URLs plus SEO Alt Tags."],
      ["SEO & Indexation", "Master SEO suite: Site-Wide No-Index toggle, Meta tags, SERP Preview, GSC, GA4, Sitemap & Schema."]
    ],
    [145, 379]
  );

  // ================= PAGE 2 =================
  doc.newPage(false);

  doc.sectionHeading("3", "SEO & Indexation Suite: Global Controls", "Located under the 'SEO & Indexation' tab in the left sidebar.");

  doc.subHeading("A. Site-Wide NO-INDEX Switch (CRITICAL CONTROL)");
  doc.paragraph("At the top of SEO & Indexation is a large status banner controlling whether Google and Bing can index the site:");
  doc.bullet("Red Banner (Site-Wide NO-INDEX Active)", "Staging/protection mode. Every page automatically emits <meta name=\"robots\" content=\"noindex, nofollow\" /> and blocks search crawlers.");
  doc.bullet("Green Banner (Search Engine Indexing Allowed)", "Public mode. Crawlers can index and follow pages based on your individual page rules.");
  doc.bullet("How to Launch Site to Google", "Click 'Switch to Allow Indexing' -> click 'Save Status' -> click 'Clear Cache & Sync' in the top bar.");

  doc.subHeading("B. Global Meta-Data Defaults & Automatic Propagation");
  doc.paragraph("Set fallback defaults applied automatically whenever any sub-page or post does not have custom tags:");
  doc.bullet("Global Title Suffix", "Appended to page titles automatically (default: ' | Beyond Book Publishing').");
  doc.bullet("Global Fallback Social Card Image", "Default og:image and twitter:image (1200 x 630 px) shown when URLs are shared.");
  doc.bullet("Global Fallback Meta Description", "Default meta description used if a page lacks a custom description.");
  doc.bullet("Propagate Defaults to All Pages", "Pushes updated defaults across pages; then click 'Save All SEO Settings'.");

  doc.subHeading("C. Page-Level Indexation Directory");
  doc.paragraph("Inspect and control crawl directives for every URL across the entire platform in one directory table:");
  doc.bullet("Filter & Search", "Filter by All Pages, Core, Service, Blog, or Custom, or type any keyword in the search box.");
  doc.bullet("Effective Directive Column", "Shows whether each URL currently renders 'index, follow' or 'noindex, nofollow'.");
  doc.bullet("Individual No-Index Toggle", "Click 'Indexed' / 'No-Indexed' on any row to block specific pages individually.");
  doc.bullet("Configure SEO Shortcut", "Click 'Configure SEO' on any row to jump straight down to that page's meta editor.");

  doc.callout(
    "Pre-Launch Check Before Submitting to Google Search Console",
    [
      "If Google Search Console reports 'Excluded by noindex tag', check the top banner in SEO & Indexation first.",
      "Ensure the banner is GREEN ('Search Engine Indexing Allowed') AND confirm Robots.txt below says 'Allow: /' instead of 'Disallow: /'."
    ],
    C.redBg,
    C.red,
    C.red
  );

  // ================= PAGE 3 =================
  doc.newPage(false);

  doc.sectionHeading("4", "Per-Page Meta Editor, SERP Preview & Technical SEO", "Optimize every Core Page, Service Page, Blog Post, and Custom Page.");

  doc.subHeading("A. Selecting a Page & Live Google SERP Preview");
  doc.bullet("4 Page Groups", "Pick from 1. Core Website Pages (8 pages), 2. Service Pages (15 services), 3. Blog Posts & Guides, or 4. Custom Website Pages.");
  doc.bullet("Search Filter", "Use 'Filter pages, services, blogs...' to locate any page instantly.");
  doc.bullet("Google SERP Snippet Preview", "Toggle Desktop vs Mobile views to preview your URL slug, title link, and meta description before saving.");

  doc.subHeading("B. On-Page SEO Fields");
  doc.bullet("SEO Meta Title", "Aim for 50-60 characters with the primary keyword near the start.");
  doc.bullet("Meta Description", "Aim for 140-160 characters highlighting benefits and a clear call to action.");
  doc.bullet("Focus Keywords & Canonical URL", "Assign target keywords and verify canonical paths match the live page URL.");
  doc.bullet("OpenGraph & Alt Tags", "Set social sharing titles/descriptions and image alt text for rich previews.");
  doc.bullet("Save All SEO Settings", "Click the blue 'Save All SEO Settings' button at the top right to save.");

  doc.subHeading("C. Google Search Console (GSC) & Google Analytics (GA4 / GTM)");
  doc.bullet("Google Search Console Connect", "Choose 'HTML tag' in Search Console, paste your verification code/token into 'HTML Verification Code / Tag', and click Save Changes. The site automatically outputs the meta verification tag on all pages.");
  doc.bullet("Google Analytics 4 & Tag Manager", "Paste your GA4 Measurement ID (G-XXXXXXXXXX) and/or GTM Container ID (GTM-XXXXXXX) and save to activate tracking site-wide.");

  doc.subHeading("D. XML Sitemap, Robots.txt & Schema.org JSON-LD");
  doc.bullet("Generate Fresh XML", "Click 'Generate Fresh XML' inside XML Sitemap & Robots.txt Manager to auto-build a complete sitemap for all core pages, 15 services, and blogs. You can also upload a .xml file or download sitemap.xml.");
  doc.bullet("Robots.txt Editor", "Manage crawler rules served live at /robots.txt (include Sitemap: https://beyondbookpublishing.com/sitemap.xml).");
  doc.bullet("Schema.org JSON-LD", "Customize Organization JSON-LD or per-page schema. Always click 'Validate JSON Syntax' and confirm the green 'Valid JSON-LD' badge before saving.");

  doc.callout(
    "Quick Pro Tip: Testing Live Structured Data & Sitemap",
    [
      "After saving your Sitemap or Schema.org JSON-LD, click 'View Live /sitemap.xml' and 'View /robots.txt' right inside the Sitemap card to verify your live output.",
      "You can also run any public URL through Google's Rich Results Test once Site-Wide NO-INDEX is switched OFF."
    ],
    C.blueBg,
    C.blue,
    C.navy
  );

  // ================= PAGE 4 =================
  doc.newPage(false);

  doc.sectionHeading("5", "Optimizing Services, Pages, Header & Media", "Strong technical SEO works best alongside optimized headings, copy, and image alt tags.");

  doc.subHeading("A. Services (15 Pages)");
  doc.paragraph("Each of the 15 publishing, ghostwriting, editing, marketing, and cover design service pages has dedicated fields:");
  doc.bullet("Edit Service Details", "Open any service to refine Hero H1 Title, subtitle, overview narrative, key features, and FAQ items.");
  doc.bullet("Image & Alt Tag SEO", "Check the banner image URL and add descriptive keyword-rich Alt Text.");
  doc.bullet("Service Schema Markup", "Add Service JSON-LD markup, validate syntax, and click Save.");

  doc.subHeading("B. Pages & Copy (+ Custom Landing Page Builder)");
  doc.bullet("Page Sub-Tabs", "Switch across Custom Pages, Homepage, About Us, Services Catalog, Portfolio, Pricing, Testimonials, Blog Center, Contact, Legal Policies, and Footer.");
  doc.bullet("Create New SEO Landing Pages", "In 'Custom Pages', click 'Add New Page' to publish new keyword-targeted pages with custom slugs (/your-slug), Hero H1, content sections, and dedicated SEO meta tags.");
  doc.bullet("Homepage & Footer Copy", "Update H1 headlines, trust copy, and footer descriptions without editing code.");

  doc.subHeading("C. Header & Branding");
  doc.bullet("Brand Logo & Favicon", "Update Logo Image URL, Logo Image Alt Tag, brand text, and Browser Favicon URL (32x32 or 64x64 px).");
  doc.bullet("Top Header Email & Phone", "Edit 'Top Header Contact Email', 'Header Phone Number', and the Show Phone toggle displayed in the top bar across every page.");
  doc.bullet("Navigation Menu Links", "Customize menu labels, URLs, and ordering to strengthen internal linking.");

  doc.subHeading("D. Media & Images + Portfolio Books");
  doc.bullet("Media Library & Alt Tags", "Update Hero Desk Image, About Us graphic, OpenGraph Social Share Card, and Contact Sidebar image along with descriptive SEO Alt Tags.");
  doc.bullet("Portfolio Books", "Add or update showcased books with 600 x 900 px portrait covers and keyword-friendly alt descriptions.");

  doc.callout(
    "Internal Linking & URL Hygiene Reminder",
    [
      "When creating Custom Pages, use clean lowercase hyphenated slugs (example: /childrens-book-illustration-services) with no spaces or uppercase letters.",
      "After publishing a new Custom Page, open Header & Branding to link it in navigation if needed, then regenerate sitemap.xml under SEO & Indexation."
    ],
    C.goldBg,
    C.goldBorder,
    C.navy
  );

  // ================= PAGE 5 =================
  doc.newPage(false);

  doc.sectionHeading("6", "Recommended SEO Launch & Maintenance Workflow", "Follow this checklist whenever publishing SEO updates or launching the site to search engines.");

  doc.table(
    ["Step", "Action in SEO Dashboard", "Where to Find It"],
    [
      ["1", "Write Meta Titles (50-60 chars), Meta Descriptions (140-160 chars) & Focus Keywords.", "SEO & Indexation -> Page Selector"],
      ["2", "Review H1 headings, service FAQs, and descriptive Image Alt Tags.", "Services (15 Pages) & Media & Images"],
      ["3", "Add Google Search Console verification code & GA4 Measurement ID.", "SEO & Indexation -> GSC & GA4 Cards"],
      ["4", "Click 'Generate Fresh XML' and verify Robots.txt allows crawling.", "SEO & Indexation -> Sitemap & Robots.txt"],
      ["5", "Validate structured data ('Valid JSON-LD' green badge).", "SEO & Indexation -> Schema.org JSON-LD"],
      ["6", "Switch global banner from NO-INDEX to 'Allow Indexing'.", "SEO & Indexation -> Top Status Banner"],
      ["7", "Click 'Save Changes' (gold), then 'Clear Cache & Sync' (green).", "Top Header Toolbar"],
      ["8", "Open Google Search Console and submit /sitemap.xml.", "External (search.google.com)"]
    ],
    [36, 298, 190]
  );

  doc.sectionHeading("7", "Quick Specifications & Troubleshooting", "Reference sizes and fast fixes for common questions.");

  doc.table(
    ["Asset / Field", "Recommended Specification", "Notes"],
    [
      ["Meta Title", "50 - 60 characters", "Primary keyword near start + brand"],
      ["Meta Description", "140 - 160 characters", "Clear benefit + call to action"],
      ["Hero / Banner Images", "1920 x 1080 px (16:9)", "WebP/PNG under 2MB + Alt Tag"],
      ["Service Page Banners", "1200 x 675 px (16:9)", "Displayed on service detail headers"],
      ["Social Share Card (OG)", "1200 x 630 px", "Used for Facebook / X / WhatsApp cards"],
      ["Portfolio Book Covers", "600 x 900 px (2:3)", "Portrait cover ratio"],
      ["Browser Favicon", "32 x 32 or 64 x 64 px", ".ico or .png icon"]
    ],
    [145, 165, 214]
  );

  doc.callout(
    "Troubleshooting Common Issues",
    [
      "Edits not visible on live website: Confirm you clicked 'Save Changes' (wait for 'Saved Live'), click 'Clear Cache & Sync', then hard-refresh your browser (Ctrl+Shift+R / Cmd+Shift+R).",
      "Pages still show noindex: Check the top banner in 'SEO & Indexation' (must be GREEN) AND check the page's Individual No-Index toggle in the directory table.",
      "Schema not applying: Always click 'Validate JSON Syntax' before saving. A missing comma or quote prevents structured data from parsing.",
      "Need additional permissions or password reset: Contact the site owner (Full Admin can update SEO credentials anytime)."
    ],
    C.goldBg,
    C.goldBorder,
    C.navy
  );

  return doc.buildBytes();
}

export function downloadSeoGuidePdf(): void {
  const bytes = buildSeoGuidePdfBytes();
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "Beyond_Book_SEO_Dashboard_User_Guide.pdf";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

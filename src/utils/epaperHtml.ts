export function enhanceEpaperHtml(html: string, logoSrc?: string) {
  const logoMarkup = logoSrc
    ? `<img class="masthead-logo" src="${escapeHtmlAttribute(logoSrc)}" alt="The Digital Star News" />`
    : "";
  const style = `
    <style>
      :root {
        color-scheme: light;
      }

      html {
        background: #d8d8d8;
        overflow-x: hidden;
        width: 100%;
      }

      body {
        background: #d8d8d8;
        color: #111111;
        font-family: Georgia, "Times New Roman", serif;
        margin: 0 !important;
        min-height: 100vh;
        overflow-x: hidden;
        overflow-wrap: anywhere;
        padding: 0 !important;
        width: 100%;
      }

      .paper-page {
        background: #ffffff;
        box-shadow: 0 18px 60px rgba(0, 0, 0, 0.22);
        box-sizing: border-box;
        margin: 0 auto;
        padding: 30px;
        transform-origin: top left;
        width: 1040px;
      }

      .masthead {
        border-bottom: 4px solid #111111 !important;
        border-top: 0;
        margin-bottom: 0 !important;
        padding: 10px 0 8px !important;
        text-align: center;
      }

      .masthead h1 {
        color: #080603;
        font-family: Georgia, "Times New Roman", serif !important;
        font-size: 68px !important;
        font-weight: 900 !important;
        letter-spacing: 0 !important;
        line-height: 1 !important;
        margin: 0 !important;
        overflow-wrap: normal !important;
        text-transform: none !important;
        white-space: nowrap;
        word-break: keep-all;
      }

      .masthead-logo {
        display: block;
        height: auto;
        margin: 0 auto;
        max-height: 78px;
        max-width: min(100%, 780px);
        object-fit: contain;
        width: 90%;
      }

      .masthead-logo + h1,
      .masthead:has(.masthead-logo) h1 {
        clip: rect(0 0 0 0);
        clip-path: inset(50%);
        height: 1px;
        overflow: hidden;
        position: absolute;
        white-space: nowrap;
        width: 1px;
      }

      .masthead .edition-date {
        color: #333333 !important;
        display: inline-block;
        font-family: Arial, Helvetica, sans-serif;
        font-size: 9px !important;
        font-weight: 800;
        letter-spacing: 1px !important;
        margin-top: 5px !important;
        padding-top: 0;
      }

      main {
        display: block;
      }

      .front-strip {
        border-bottom: 4px solid #111111;
        display: grid;
        gap: 0;
        grid-template-columns: 1fr 1fr 1fr 0.78fr;
        margin-bottom: 14px;
        min-height: 92px;
      }

      .front-teaser,
      .front-market {
        border-left: 1px solid #d0d0d0;
        font-family: Arial, Helvetica, sans-serif;
        padding: 9px 10px;
      }

      .front-teaser:first-child {
        border-left: 0;
      }

      .front-label {
        color: #00749f;
        display: block;
        font-size: 11px;
        font-weight: 900;
        letter-spacing: 0.5px;
        line-height: 1.05;
        margin-bottom: 3px;
        text-transform: uppercase;
      }

      .front-teaser span:last-child,
      .front-market span:last-child {
        color: #222222;
        display: block;
        font-size: 11px;
        font-weight: 800;
        line-height: 1.22;
      }

      .front-market .front-label {
        color: #9a001d;
      }

      article {
        border-bottom: 1px solid #bcbcbc !important;
        border-top: 0;
        break-inside: avoid;
        margin-bottom: 14px !important;
        padding-bottom: 14px !important;
      }

      article:last-child {
        border-bottom: 0 !important;
      }

      .headline {
        color: #111111;
        font-size: clamp(26px, 4.2vw, 44px) !important;
        letter-spacing: 0 !important;
        line-height: 0.98 !important;
        margin: 0 0 6px !important;
      }

      .byline {
        border-bottom: 1px solid #bcbcbc;
        border-top: 1px solid #bcbcbc;
        color: #444444 !important;
        font-family: Arial, Helvetica, sans-serif;
        font-size: 9px !important;
        font-weight: 800;
        letter-spacing: 1px !important;
        margin: 7px 0 10px !important;
        padding: 5px 0;
        text-transform: uppercase;
      }

      .hero,
      article > img {
        border: 1px solid #30271e;
        display: block;
        filter: contrast(1.02) saturate(0.9);
        height: auto;
        margin: 0 0 10px !important;
        max-height: 300px;
        object-fit: cover;
        width: 100%;
      }

      .body {
        color: #111111;
        font-size: 12px !important;
        line-height: 1.34 !important;
      }

      .body p {
        margin: 0 0 8px !important;
      }

      .body .simpletoc,
      .body .lwptoc,
      .body .wp-block-rank-math-toc-block,
      .body .wp-block-table-of-contents,
      .body [class*="toc"],
      .body [id*="toc"] {
        display: none !important;
      }

      .body p:has(+ ul a[href^="#"]),
      .body p:has(+ ol a[href^="#"]),
      .body ul:has(a[href^="#"]),
      .body ol:has(a[href^="#"]) {
        display: none !important;
      }

      .body p:first-of-type::first-letter {
        float: left;
        font-size: 46px;
        font-weight: 900;
        line-height: 0.86;
        padding-right: 8px;
      }

      .body img {
        border: 1px solid #30271e;
        display: block;
        height: auto !important;
        max-width: 100% !important;
      }

      .body figure {
        margin: 10px 0 14px;
      }

      .body figcaption {
        color: #555555;
        font-family: Arial, Helvetica, sans-serif;
        font-size: 8px;
        font-weight: 800;
        line-height: 1.35;
        margin-top: 5px;
      }

      .wp-block-columns {
        display: block !important;
        margin: 12px 0 14px !important;
      }

      .wp-block-column {
        margin: 0 !important;
      }

      blockquote {
        border-left: 4px solid #111111;
        color: #111111;
        font-size: 17px;
        font-style: italic;
        margin: 10px 0;
        padding: 4px 0 4px 12px;
      }

      article:first-of-type {
        display: grid;
        gap: 0 16px;
        grid-template-columns: minmax(120px, 0.55fr) minmax(0, 1.05fr) minmax(0, 1.1fr);
      }

      article:first-of-type::before {
        border-right: 1px solid #d0d0d0;
        color: #9a001d;
        content: "DAILY DEBRIEF\\A\\A Top stories, analysis and updates from this edition.";
        font-family: Arial, Helvetica, sans-serif;
        font-size: 10px;
        font-weight: 900;
        grid-column: 1;
        grid-row: 1 / span 4;
        line-height: 1.35;
        padding-right: 12px;
        text-transform: uppercase;
        white-space: pre-line;
      }

      article:first-of-type .headline,
      article:first-of-type .byline {
        grid-column: 2 / 4;
      }

      article:first-of-type .body {
        grid-column: 2 / 4;
      }

      article:first-of-type > .hero,
      article:first-of-type > img {
        aspect-ratio: 16 / 9;
        float: none !important;
        grid-column: 2 / 4;
        margin: 0 0 14px !important;
        max-height: 420px;
        max-width: 100%;
        object-fit: cover;
        width: 100%;
      }

      @media (min-width: 660px) {
        .body {
          column-count: 3;
          column-gap: 18px;
          column-rule: 1px solid #d0d0d0;
          text-align: justify;
        }

        .hero,
        article > img {
          float: right;
          margin: 2px 0 14px 18px !important;
          max-height: 340px;
          max-width: 48%;
          width: 48%;
        }

        article:nth-of-type(2n) .hero,
        article:nth-of-type(2n) > img {
          float: left;
          margin: 2px 18px 14px 0 !important;
          max-width: 44%;
          width: 44%;
        }

        article:nth-of-type(3n) .hero,
        article:nth-of-type(3n) > img {
          max-height: 240px;
          max-width: 34%;
          width: 34%;
        }

        article:first-of-type .hero,
        article:first-of-type > img {
          aspect-ratio: 16 / 9;
          float: none !important;
          max-height: 420px;
          max-width: 100%;
          width: 100%;
        }

        .body > .hero,
        .body > img {
          break-inside: avoid;
          float: right !important;
          margin: 2px 0 14px 18px !important;
          max-height: 340px;
          max-width: 48% !important;
          width: 48% !important;
        }

        article:first-of-type .body > .hero,
        article:first-of-type .body > img {
          aspect-ratio: 16 / 9;
          break-inside: avoid;
          column-span: all;
          float: none !important;
          margin: 0 0 14px !important;
          max-height: 420px;
          max-width: 100% !important;
          width: 100% !important;
        }

        article:nth-of-type(2n) .body > .hero,
        article:nth-of-type(2n) .body > img {
          float: left !important;
          margin: 2px 18px 14px 0 !important;
          max-width: 44% !important;
          width: 44% !important;
        }

        article:nth-of-type(3n) .body > .hero,
        article:nth-of-type(3n) .body > img {
          max-height: 270px;
          max-width: 34% !important;
          width: 34% !important;
        }

        .body figure,
        .body .wp-block-image {
          break-inside: avoid;
          display: block;
          margin: 4px 0 12px;
        }

        .body figure:nth-of-type(odd),
        .body .wp-block-image:nth-of-type(odd) {
          float: left;
          margin: 3px 14px 10px 0 !important;
          max-width: 48%;
          width: 48%;
        }

        .body figure:nth-of-type(even),
        .body .wp-block-image:nth-of-type(even) {
          float: right;
          margin: 3px 0 10px 14px !important;
          max-width: 38%;
          width: 38%;
        }

        .body figure:nth-of-type(3n + 1),
        .body .wp-block-image:nth-of-type(3n + 1) {
          column-span: all;
          float: right;
          margin: 4px 0 14px 18px !important;
          max-width: 64%;
          width: 64%;
        }

        .body figure img,
        .body .wp-block-image img {
          aspect-ratio: 4 / 3;
          height: auto !important;
          max-height: 280px;
          object-fit: cover;
          width: 100% !important;
        }

        .body figure:nth-of-type(3n + 1) img,
        .body .wp-block-image:nth-of-type(3n + 1) img {
          aspect-ratio: 16 / 9;
          max-height: 340px;
        }

        .body > .wp-block-columns,
        .body figure,
        .body blockquote {
          break-inside: avoid;
        }

        .body blockquote {
          column-span: all;
          margin: 12px 0;
        }
      }

      .body {
        column-count: 4;
        column-gap: 18px;
        column-rule: 1px solid #d0d0d0;
        text-align: justify;
      }

      .headline {
        font-size: 54px !important;
      }

      .hero,
      article > img {
        max-width: 48%;
        width: 48%;
      }

      article:nth-of-type(2n) .hero,
      article:nth-of-type(2n) > img {
        max-width: 44%;
        width: 44%;
      }

      article:nth-of-type(3n) .hero,
      article:nth-of-type(3n) > img {
        max-width: 34%;
        width: 34%;
      }

      article:first-of-type .hero,
      article:first-of-type > img {
        max-width: 100%;
        width: 100%;
      }

      @page {
        margin: 18mm 14mm;
        size: Letter portrait;
      }

      @media print {
        * {
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
        }

        html,
        body {
          background: #ffffff !important;
          height: auto !important;
          margin: 0 !important;
          overflow: visible !important;
          width: auto !important;
        }

        body {
          box-shadow: none !important;
          max-width: none;
          min-height: 0;
          padding: 0 !important;
        }

        .paper-page {
          box-shadow: none !important;
          margin: 0;
          padding: 0;
          transform: none !important;
          width: 100%;
        }

        .masthead h1 {
          font-size: 42px !important;
        }

        .masthead-logo {
          max-height: 58px;
          width: 88%;
        }

        .body {
          column-count: 3;
          column-gap: 28px;
          column-rule: 1px solid #d2c5b2;
          font-size: 13px !important;
          line-height: 1.45 !important;
        }

        .hero,
        article > img {
          float: right;
          margin: 2px 0 12px 18px !important;
          max-height: 185px;
          max-width: 34%;
          object-fit: cover;
          width: 34% !important;
        }

        article:first-of-type > .hero,
        article:first-of-type > img,
        article:first-of-type .body > .hero,
        article:first-of-type .body > img {
          aspect-ratio: 16 / 9;
          column-span: all;
          float: none !important;
          margin: 0 0 14px !important;
          max-height: 260px;
          max-width: 100% !important;
          object-fit: cover;
          width: 100% !important;
        }

        .headline {
          font-size: 26px !important;
        }

        article {
          page-break-inside: avoid;
        }
      }
    </style>
  `;

  const reflowedHtml = prepareImageMarkup(wrapPaperPage(insertFrontStrip(reflowLeadImages(html))));
  const htmlWithLogo = logoMarkup ? insertLogo(reflowedHtml, logoMarkup) : reflowedHtml;

  const htmlWithViewport = ensureViewportMeta(htmlWithLogo);

  if (htmlWithViewport.includes("</head>")) {
    return htmlWithViewport.replace("</head>", `${style}</head>`);
  }

  return `${style}${htmlWithViewport}`;
}

function ensureViewportMeta(html: string) {
  if (/<meta\s+[^>]*name=(["'])viewport\1/i.test(html)) {
    return html;
  }

  const viewport = '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">';

  if (html.includes("<head>")) {
    return html.replace("<head>", `<head>${viewport}`);
  }

  return `${viewport}${html}`;
}

function prepareImageMarkup(html: string) {
  return html.replace(/<img\b(?![^>]*\bloading=)/g, '<img loading="eager" decoding="async"');
}

function wrapPaperPage(html: string) {
  if (html.includes('class="paper-page"')) {
    return html;
  }

  return html
    .replace(/<body([^>]*)>/, '<body$1><div class="paper-page">')
    .replace("</body>", "</div></body>");
}

function reflowLeadImages(html: string) {
  return html.replace(
    /(<img\b[^>]*\bclass=(["'])[^"']*\bhero\b[^"']*\2[^>]*>\s*)<div class="body">(\s*<p[^>]*>[\s\S]*?<\/p>)/g,
    '<div class="body">$3$1',
  );
}

function insertFrontStrip(html: string) {
  if (!html.includes("</header>") || html.includes("front-strip")) {
    return html;
  }

  const headlines = Array.from(html.matchAll(/<h2 class="headline">([\s\S]*?)<\/h2>/g))
    .map((match) => stripTags(match[1]))
    .filter(Boolean)
    .slice(0, 3);

  if (!headlines.length) {
    return html;
  }

  const labels = ["The Lead", "Analysis", "Briefing"];
  const teasers = headlines
    .map(
      (headline, index) =>
        `<div class="front-teaser"><span class="front-label">${labels[index] ?? "News"}</span><span>${escapeHtml(
          headline,
        )}</span></div>`,
    )
    .join("");
  const strip = `<div class="front-strip">${teasers}<div class="front-market"><span class="front-label">Edition</span><span>Stories ${headlines.length} · Digital front page</span></div></div>`;

  return html.replace("</header>", `</header>${strip}`);
}

function insertLogo(html: string, logoMarkup: string) {
  if (html.includes('<header class="masthead">')) {
    return html.replace('<header class="masthead">', `<header class="masthead">${logoMarkup}`);
  }

  return html;
}

function stripTags(value: string) {
  return value.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeHtmlAttribute(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

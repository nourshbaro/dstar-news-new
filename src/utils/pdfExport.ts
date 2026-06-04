import { inlineDocumentImages } from "./imageDataUri";

const PDF_CAPTURE_SCALE = 1.2;
const PDF_IMAGE_QUALITY = 0.88;
const PDF_IMAGE_TIMEOUT_MS = 1500;
const PDF_PAGE_WIDTH_PT = 612;
const PDF_PAGE_HEIGHT_PT = 792;
const PDF_PAGE_MARGIN_PT = 36;
const PDF_BREAK_SEARCH_PX = 180;
const PDF_BREAK_BAND_PX = 14;
const PDF_MAX_DARK_PIXELS_PER_ROW_RATIO = 0.012;

export async function saveEpaperPdf(html: string, title: string) {
  if (typeof document === "undefined") {
    return false;
  }

  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import("html2canvas/dist/html2canvas.esm.js"),
    import("jspdf/dist/jspdf.es.min.js"),
  ]);

  const frame = document.createElement("iframe");
  frame.style.border = "0";
  frame.style.height = "1px";
  frame.style.left = "-10000px";
  frame.style.position = "fixed";
  frame.style.top = "0";
  frame.style.width = "1040px";
  frame.title = title;

  document.body.appendChild(frame);

  try {
    const frameWindow = frame.contentWindow;
    const frameDocument = frame.contentDocument ?? frameWindow?.document;
    if (!frameWindow || !frameDocument) {
      return false;
    }

    frameDocument.open();
    frameDocument.write(html);
    frameDocument.close();

    await waitForFrame(frame);

    const paper = frameDocument.querySelector<HTMLElement>(".paper-page");
    if (!paper) {
      return false;
    }

    paper.style.boxShadow = "none";
    paper.style.margin = "0";
    paper.style.transform = "none";
    frameDocument.documentElement.style.background = "#ffffff";
    frameDocument.body.style.background = "#ffffff";
    frameDocument.body.style.height = "auto";

    await inlineDocumentImages(frameDocument);
    await waitForImages(frameDocument);
    frame.style.height = `${paper.scrollHeight}px`;

    const canvas = await html2canvas(paper, {
      allowTaint: false,
      backgroundColor: "#ffffff",
      imageTimeout: PDF_IMAGE_TIMEOUT_MS,
      logging: false,
      scale: PDF_CAPTURE_SCALE,
      useCORS: true,
      windowHeight: paper.scrollHeight,
      windowWidth: paper.scrollWidth,
    });

    const pdf = new jsPDF({
      format: "letter",
      orientation: "portrait",
      unit: "pt",
    });

    addCanvasAsLetterPages(pdf, canvas);
    pdf.save(`${toFileName(title)}.pdf`);

    return true;
  } finally {
    frame.remove();
  }
}

function addCanvasAsLetterPages(pdf: InstanceType<typeof import("jspdf").jsPDF>, canvas: HTMLCanvasElement) {
  const printableWidth = PDF_PAGE_WIDTH_PT - PDF_PAGE_MARGIN_PT * 2;
  const printableHeight = PDF_PAGE_HEIGHT_PT - PDF_PAGE_MARGIN_PT * 2;
  const pdfScale = printableWidth / canvas.width;
  const sliceHeight = Math.floor(printableHeight / pdfScale);
  const pageCanvas = document.createElement("canvas");
  const pageContext = pageCanvas.getContext("2d");

  if (!pageContext) {
    throw new Error("Could not prepare the PDF pages.");
  }

  pageCanvas.width = canvas.width;

  for (let sourceY = 0, pageIndex = 0; sourceY < canvas.height; pageIndex += 1) {
    const targetY = Math.min(sourceY + sliceHeight, canvas.height);
    const breakY = findPageBreakY(canvas, sourceY, targetY);
    const currentSliceHeight = breakY - sourceY;
    pageCanvas.height = currentSliceHeight;
    pageContext.fillStyle = "#ffffff";
    pageContext.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
    pageContext.drawImage(
      canvas,
      0,
      sourceY,
      canvas.width,
      currentSliceHeight,
      0,
      0,
      pageCanvas.width,
      currentSliceHeight,
    );

    if (pageIndex > 0) {
      pdf.addPage();
    }

    pdf.addImage(
      pageCanvas.toDataURL("image/jpeg", PDF_IMAGE_QUALITY),
      "JPEG",
      PDF_PAGE_MARGIN_PT,
      PDF_PAGE_MARGIN_PT,
      printableWidth,
      currentSliceHeight * pdfScale,
    );

    sourceY = breakY;
  }
}

function findPageBreakY(canvas: HTMLCanvasElement, sourceY: number, targetY: number) {
  if (targetY >= canvas.height) {
    return canvas.height;
  }

  const minY = Math.max(sourceY + Math.floor(PDF_BREAK_BAND_PX * 2), targetY - PDF_BREAK_SEARCH_PX);
  const maxY = Math.min(canvas.height - 1, targetY + PDF_BREAK_SEARCH_PX);
  const context = canvas.getContext("2d", { willReadFrequently: true });

  if (!context) {
    return targetY;
  }

  for (let offset = 0; offset <= PDF_BREAK_SEARCH_PX; offset += 1) {
    const earlierY = targetY - offset;
    if (earlierY >= minY && isWhitespaceBand(context, canvas.width, earlierY)) {
      return earlierY;
    }

    const laterY = targetY + offset;
    if (laterY <= maxY && isWhitespaceBand(context, canvas.width, laterY)) {
      return laterY;
    }
  }

  return targetY;
}

function isWhitespaceBand(context: CanvasRenderingContext2D, width: number, y: number) {
  const band = context.getImageData(0, y, width, PDF_BREAK_BAND_PX).data;
  const maxDarkPixels = Math.max(1, Math.floor(width * PDF_BREAK_BAND_PX * PDF_MAX_DARK_PIXELS_PER_ROW_RATIO));
  let darkPixels = 0;

  for (let index = 0; index < band.length; index += 4) {
    const alpha = band[index + 3];
    const red = band[index];
    const green = band[index + 1];
    const blue = band[index + 2];

    if (alpha > 16 && (red < 238 || green < 238 || blue < 238)) {
      darkPixels += 1;
      if (darkPixels > maxDarkPixels) {
        return false;
      }
    }
  }

  return true;
}

function waitForFrame(frame: HTMLIFrameElement) {
  return new Promise<void>((resolve) => {
    frame.onload = () => resolve();
    window.setTimeout(resolve, 500);
  });
}

function toFileName(title: string) {
  const cleaned = title
    .trim()
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();

  return cleaned || "dstar-epaper";
}

function waitForImages(document: Document) {
  return Promise.all(
    Array.from(document.images).map(
      (image) =>
        new Promise<void>((resolve) => {
          if (image.complete) {
            resolve();
            return;
          }

          image.onload = () => resolve();
          image.onerror = () => resolve();
        }),
    ),
  );
}

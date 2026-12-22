const { PDFDocument, rgb, degrees } = PDFLib;

const TEMPLATE_URL = "./assets/kankotri-template.pdf";
const FONT_URL = "./assets/NotoSansGujarati-Bold.ttf";
const NAME_COLOR = rgb(0.57, 0.11, 0.27);

const form = document.getElementById("nameForm");
const nameInput = document.getElementById("nameInput");
const downloadButton = document.getElementById("downloadButton");
const status = document.getElementById("status");
const previewEmpty = document.getElementById("previewEmpty");
const previewPages = document.getElementById("previewPages");
const pageCanvases = [
  document.getElementById("pageOne"),
  document.getElementById("pageTwo"),
];

let templateBytes;
let fontBytes;
let previewTimer;
let previewToken = 0;
let lastPdfBytes;

async function fetchAsset(url, label) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`${label} લોડ થઈ શક્યું નથી (${response.status}).`);
  }
  return response.arrayBuffer();
}

async function loadAssets() {
  const [template, font] = await Promise.all([
    templateBytes || fetchAsset(TEMPLATE_URL, "કંકોત્રી"),
    fontBytes || fetchAsset(FONT_URL, "ગુજરાતી ફોન્ટ"),
  ]);
  templateBytes = template;
  fontBytes = font;
}

function setStatus(message, isError = false) {
  status.textContent = message;
  if (isError) {
    status.dataset.error = "true";
  } else {
    delete status.dataset.error;
  }
}

function fitFontSize(font, text, preferredSize, maxWidth, minimumSize) {
  const textWidth = font.widthOfTextAtSize(text, preferredSize);
  const size = Math.min(preferredSize, preferredSize * maxWidth / textWidth);
  if (size < minimumSize) {
    throw new Error("આ નામ કંકોત્રીની જગ્યામાં ફિટ થતું નથી. કૃપા કરીને ટૂંકું નામ લખો.");
  }
  return size;
}

async function createPdf(name) {
  await loadAssets();
  const pdf = await PDFDocument.load(templateBytes.slice(0));
  pdf.registerFontkit(fontkit);

  const pages = pdf.getPages();
  if (pages.length !== 2) {
    throw new Error("આ કંકોત્રીમાં બે પાનાં હોવા જોઈએ.");
  }

  const font = await pdf.embedFont(fontBytes, { subset: true });
  const firstLineLeft = 445;
  const firstLineRight = 1235;
  const firstPageSize = fitFontSize(font, name, 68, firstLineRight - firstLineLeft, 24);
  const firstNameWidth = font.widthOfTextAtSize(name, firstPageSize);
  pages[0].drawText(name, {
    x: firstLineLeft + (firstLineRight - firstLineLeft - firstNameWidth) / 2,
    y: 710,
    size: firstPageSize,
    font,
    color: NAME_COLOR,
  });

  const secondLineStart = 730;
  const secondLineEnd = 220;
  const secondPageSize = fitFontSize(font, name, 42, secondLineStart - secondLineEnd, 18);
  const secondNameWidth = font.widthOfTextAtSize(name, secondPageSize);
  pages[1].drawText(name, {
    x: 1195,
    y: (secondLineStart + secondLineEnd + secondNameWidth) / 2,
    size: secondPageSize,
    font,
    color: NAME_COLOR,
    rotate: degrees(-90),
  });

  return pdf.save();
}

async function renderPreview(bytes, token) {
  const pdf = await pdfjsLib.getDocument({ data: bytes.slice(0) }).promise;
  if (token === previewToken) {
    previewEmpty.hidden = true;
    previewPages.hidden = false;
  }

  try {
    for (let index = 0; index < pageCanvases.length; index += 1) {
      if (token !== previewToken) return;

      const page = await pdf.getPage(index + 1);
      const baseViewport = page.getViewport({ scale: 1 });
      const canvas = pageCanvases[index];
      const availableWidth = canvas.parentElement.clientWidth - 2;
      const scale = availableWidth / baseViewport.width;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      const viewport = page.getViewport({ scale: scale * pixelRatio });
      const context = canvas.getContext("2d");

      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      canvas.style.width = `${viewport.width / pixelRatio}px`;
      canvas.style.height = `${viewport.height / pixelRatio}px`;
      await page.render({ canvasContext: context, viewport }).promise;
    }
    if (token === previewToken) {
      lastPdfBytes = bytes;
    }
  } catch (error) {
    if (token === previewToken) {
      previewPages.hidden = true;
      previewEmpty.hidden = false;
    }
    throw error;
  } finally {
    await pdf.destroy();
  }
}

function schedulePreview() {
  const token = ++previewToken;
  const name = nameInput.value.trim().replace(/\s+/gu, " ");
  clearTimeout(previewTimer);

  if (!name) {
    lastPdfBytes = undefined;
    previewPages.hidden = true;
    previewEmpty.hidden = false;
    setStatus("નામ લખતાં જ નીચે પ્રિવ્યૂ દેખાશે.");
    return;
  }

  setStatus("પ્રિવ્યૂ તૈયાર થઈ રહ્યું છે…");
  previewTimer = setTimeout(async () => {
    try {
      const bytes = await createPdf(name);
      await renderPreview(bytes, token);
      if (token === previewToken) setStatus("બંને પાનાં પર નામ ઉમેરાયું છે.");
    } catch (error) {
      if (token !== previewToken) return;
      previewPages.hidden = true;
      previewEmpty.hidden = false;
      setStatus(error.message || "પ્રિવ્યૂ બનાવવામાં સમસ્યા આવી.", true);
    }
  }, 400);
}

function safeFileName(name) {
  return name.replace(/[<>:"/\\|?*]/gu, "_").trim() || "Mehman";
}

function downloadPdf(bytes, name) {
  const blob = new Blob([bytes], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `Kankotri_${safeFileName(name)}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const name = nameInput.value.trim().replace(/\s+/gu, " ");
  if (!name) {
    setStatus("કૃપા કરીને મહેમાનનું નામ લખો.", true);
    nameInput.focus();
    return;
  }

  const token = ++previewToken;
  clearTimeout(previewTimer);
  downloadButton.disabled = true;
  setStatus("તમારી PDF તૈયાર થઈ રહી છે…");

  try {
    const bytes = await createPdf(name);
    await renderPreview(bytes, token);
    downloadPdf(bytes, name);
    setStatus("PDF ડાઉનલોડ થઈ ગઈ. બંને પાનાંમાં નામ ઉમેરાયું છે.");
  } catch (error) {
    setStatus(error.message || "PDF બનાવવામાં સમસ્યા આવી. ફરી પ્રયાસ કરો.", true);
  } finally {
    downloadButton.disabled = false;
  }
});

nameInput.addEventListener("input", schedulePreview);

window.addEventListener("resize", () => {
  if (!lastPdfBytes || previewPages.hidden) return;
  const token = ++previewToken;
  renderPreview(lastPdfBytes, token).catch((error) => {
    setStatus(error.message || "પ્રિવ્યૂ ફરી ગોઠવવામાં સમસ્યા આવી.", true);
  });
});

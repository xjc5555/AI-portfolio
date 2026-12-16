export const RESUME_PDF_URL = "/resume/xujiacong-ai-pm-resume.pdf";

let warmedPdf = false;

/**
 * Idempotently prefetches the resume PDF into the browser HTTP cache via a
 * low-priority `<link rel="prefetch">` hint so opening or downloading `/cv` avoids
 * a cold network wait.
 */
export function warmResumePdf(): void {
  if (typeof document === "undefined" || warmedPdf) {
    return;
  }

  warmedPdf = true;
  const link = document.createElement("link");
  link.rel = "prefetch";
  link.href = RESUME_PDF_URL;
  link.as = "document";
  document.head.appendChild(link);
}

/**
 * Prefetches the resume PDF only on desktop viewports (`>= 640px`), where the
 * `/cv` viewer renders an inline PDF iframe. Mobile visitors see the optimized
 * preview image first and fetch the PDF only when explicitly requested.
 */
export function warmResumeForDevice(): void {
  if (typeof window === "undefined") {
    return;
  }

  if (window.matchMedia("(min-width: 640px)").matches) {
    warmResumePdf();
  }
}

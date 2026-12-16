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
 * Returns true only on non-coarse desktop/laptop viewports whose browser
 * supports inline PDF rendering, avoiding dark opaque iframe overlays on
 * mobile and touch tablets.
 */
export function supportsPdfEmbed(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  return (
    window.matchMedia("(min-width: 1024px)").matches &&
    !window.matchMedia("(pointer: coarse)").matches &&
    (typeof navigator === "undefined" || navigator.pdfViewerEnabled !== false)
  );
}

/**
 * Prefetches the resume PDF only on viewports where `/cv` renders an inline
 * PDF iframe. Touch devices see the optimized preview image first and fetch the
 * PDF only when explicitly requested.
 */
export function warmResumeForDevice(): void {
  if (supportsPdfEmbed()) {
    warmResumePdf();
  }
}

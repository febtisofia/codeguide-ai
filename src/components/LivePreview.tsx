"use client";

import { useEffect, useRef } from "react";

/**
 * Menggabungkan HTML + CSS siswa lalu menampilkannya di iframe tersandbox.
 * CSS disuntikkan via <style> sehingga tidak bergantung pada path file asli.
 */
export default function LivePreview({
  html,
  css,
}: {
  html: string;
  css: string;
}) {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const doc = buildDocument(html, css);
    if (iframeRef.current) {
      iframeRef.current.srcdoc = doc;
    }
  }, [html, css]);

  return (
    <iframe
      ref={iframeRef}
      title="Live Preview"
      sandbox="allow-same-origin"
      className="h-full w-full rounded-xl border border-gray-200 bg-white"
    />
  );
}

function buildDocument(html: string, css: string): string {
  // Kalau HTML sudah lengkap, suntik CSS sebelum </head>.
  if (/<\/head>/i.test(html)) {
    return html.replace(/<\/head>/i, `<style>${css}</style></head>`);
  }
  // Kalau tidak, bungkus sendiri.
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>${css}</style></head><body>${html}</body></html>`;
}

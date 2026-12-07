export interface ShareLinks {
  whatsapp: string;
  facebook: string;
  x: string;
}

/** Builds the public share targets; copying the link is handled by the UI. */
export function buildShareLinks(url: string, message: string): ShareLinks {
  const text = `${message} ${url}`.trim();
  return {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(text)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    x: `https://x.com/intent/tweet?text=${encodeURIComponent(message)}&url=${encodeURIComponent(url)}`,
  };
}

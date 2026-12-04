export function imagekitTransform(url, width = 800, height = 800) {
  if (!url || !url.includes('ik.imagekit.io')) return url;
  const separator = url.includes('?') ? '&' : '?';
  return `${url}${separator}tr=w-${width},h-${height},c-maintain_ratio,q-80,f-auto`;
}

export function imagekitSrcSet(url, widths = [360, 720], aspectRatio = 1) {
  if (!url || !url.includes('ik.imagekit.io')) return undefined;
  return widths
    .map((w) => {
      const h = Math.round(w / aspectRatio);
      return `${imagekitTransform(url, w, h)} ${w}w`;
    })
    .join(', ');
}

export function getImageFallback(name = 'Product') {
  const label = encodeURIComponent(name.slice(0, 24));
  return `https://placehold.co/800x800/f4f4f5/52525b?text=${label}`;
}

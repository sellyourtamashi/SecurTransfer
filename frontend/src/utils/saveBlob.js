function filenameFrom(response, url) {
  const header = response.headers.get('Content-Disposition') || '';
  const utf8 = header.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8) return decodeURIComponent(utf8[1]);
  const plain = header.match(/filename="?([^";]+)"?/i);
  if (plain) return plain[1];
  return url.split('/').filter(Boolean).pop() || 'file';
}

export async function downloadToDisk(url, accessKey, fallbackName) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mot_de_passe: accessKey }),
  });
  if (!response.ok) throw new Error('unavailable');

  const blob = await response.blob();
  const name = fallbackName || filenameFrom(response, url);
  const href = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = href;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(href);
}

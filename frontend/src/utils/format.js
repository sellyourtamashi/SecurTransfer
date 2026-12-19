const UNITS = ['B', 'KB', 'MB', 'GB'];

export function formatSize(bytes) {
  if (!bytes && bytes !== 0) return '';
  let value = Number(bytes);
  let unit = 0;
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const digits = unit === 0 || value >= 100 ? 0 : 1;
  return `${value.toFixed(digits)} ${UNITS[unit]}`;
}

export function formatDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function fileExtension(name) {
  const parts = name.split('.');
  if (parts.length < 2) return 'unknown';
  return parts.pop().toLowerCase().slice(0, 50) || 'unknown';
}

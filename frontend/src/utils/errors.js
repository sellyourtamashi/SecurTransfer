export function readError(error, fallback = 'Something went wrong.') {
  const data = error?.response?.data;
  if (!data) return fallback;
  if (typeof data === 'string') return data;
  if (data.erreur) return data.erreur;
  if (data.detail) return data.detail;

  const first = Object.values(data)[0];
  if (Array.isArray(first) && first.length) return String(first[0]);
  if (typeof first === 'string') return first;
  return fallback;
}

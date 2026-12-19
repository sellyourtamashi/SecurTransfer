export function transferStatus(file) {
  const link = file.lien;
  if (!link) return 'destroyed';
  if (link.nb_telechargements_actuel >= link.nb_telechargements_max) return 'destroyed';
  if (new Date(link.date_expiration) < new Date()) return 'destroyed';
  if (link.est_vu) return 'seen';
  return 'active';
}

export const STATUS_LABELS = {
  active: 'Active',
  seen: 'Key used',
  destroyed: 'Deleted',
};

import client from './client';
import { fileExtension } from '../utils/format';

export async function uploadFile(file, onProgress) {
  const form = new FormData();
  form.append('fichier_physique', file);
  form.append('nom_original', file.name);
  form.append('taille', file.size);
  form.append('format', fileExtension(file.name));

  const { data } = await client.post('/fichiers/', form, {
    onUploadProgress: (event) => {
      if (!event.total) return;
      onProgress?.(Math.round((event.loaded * 100) / event.total));
    },
  });

  return { link: data.lien_partage, key: data.mot_de_passe };
}

export async function listMyFiles() {
  const { data } = await client.get('/mes-fichiers/');
  return data;
}

export async function deleteFile(id) {
  await client.delete(`/fichiers/${id}/`);
}

export async function getLink(token) {
  const { data } = await client.get(`/liens/${token}/`);
  return data;
}

export async function verifyKey(token, key) {
  const { data } = await client.post(`/liens/${token}/verifier_mdp/`, { mot_de_passe: key });
  return data;
}

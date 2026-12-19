import { KeyRound, Trash2, Upload } from 'lucide-react';

const steps = [
  {
    icon: Upload,
    title: 'Upload',
    text: "Drop a file up to 2 GB. It is encrypted with AES-256 as soon as it arrives.",
  },
  {
    icon: KeyRound,
    title: 'Share',
    text: "A unique link and a random access key are generated. Share them separately.",
  },
  {
    icon: Trash2,
    title: 'Deletion',
    text: 'After one download, or after 7 days, the file is deleted from the server.',
  },
];

export default steps;

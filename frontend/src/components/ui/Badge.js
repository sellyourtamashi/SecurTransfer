import { STATUS_LABELS } from '../../utils/transferStatus';

export default function Badge({ status }) {
  return <span className={`badge badge-${status}`}>{STATUS_LABELS[status]}</span>;
}

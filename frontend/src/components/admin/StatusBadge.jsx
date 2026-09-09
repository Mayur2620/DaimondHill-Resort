import { formatStatusLabel } from '../../utils/adminFormatters'
import './StatusBadge.css'

function StatusBadge({ status }) {
  return <span className={`status-badge status-badge--${status}`}>{formatStatusLabel(status)}</span>
}

export default StatusBadge

import { Link } from 'react-router-dom';

export default function Brand({ compact = false }) {
  return (
    <Link className={`brand ${compact ? 'brand-compact' : ''}`} to="/app" aria-label="Estavo home">
      <img src="/brand-logo.jpg" alt="" />
      <span>estavo</span>
    </Link>
  );
}

import { NivasaLayout } from '../components/NivasaLayout';
import { Link } from '../router';
export function NotFoundPage() {
  return <NivasaLayout><section style={{ maxWidth: 720, margin: '0 auto', padding: '96px 24px', textAlign: 'center' }}>
    <p className="sn-eyebrow">Page unavailable</p><h1 className="sn-display">We couldn’t find that page.</h1>
    <p>The link may have changed, or this stay is no longer available.</p><Link to="/hotels" className="sn-btn-primary">Browse our hotels</Link>
  </section></NivasaLayout>;
}

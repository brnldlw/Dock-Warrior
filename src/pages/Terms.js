import { Link } from 'react-router-dom'
import { Shield, ChevronLeft } from 'lucide-react'

const APPLE_EULA = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/'
const PRIVACY_URL = 'https://dockwarrior.com/privacy'

const h3 = { fontFamily: "'Barlow Condensed', sans-serif", fontSize: 18, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 1, margin: '24px 0 8px' }
const p = { fontSize: 15, color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 10 }
const a = { color: 'var(--orange)' }

export default function Terms() {
  return (
    <div className="page">
      <Link to="/login" className="back-link" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--text-secondary)', textDecoration: 'none', marginBottom: 16 }}>
        <ChevronLeft size={16} /> Back
      </Link>

      <div className="section-header">
        <div className="accent-line" />
        <h2><Shield size={28} style={{ verticalAlign: 'middle', marginRight: 8, color: 'var(--orange)' }} />Terms of Use (EULA)</h2>
        <p>By creating a DockWarrior account you agree to these terms.</p>
      </div>

      <div className="card" style={{ marginBottom: 40 }}>
        <h3 style={{ ...h3, marginTop: 0 }}>1. License Agreement</h3>
        <p style={p}>
          Your use of DockWarrior is governed by Apple's standard Licensed Application End User License Agreement
          (EULA), available at{' '}
          <a href={APPLE_EULA} target="_blank" rel="noreferrer" style={a}>{APPLE_EULA}</a>,
          together with the additional terms below. By creating an account you agree to both.
        </p>

        <h3 style={h3}>2. Zero Tolerance for Objectionable Content and Abusive Users</h3>
        <p style={p}>
          DockWarrior has <strong>zero tolerance for objectionable content or abusive users</strong>. You may not post
          facility reviews, broker ratings, community posts or any other content that is hateful, discriminatory,
          harassing, threatening, violent, sexually explicit, defamatory, illegal or otherwise objectionable, and you
          may not abuse, harass or threaten other users.
        </p>

        <h3 style={h3}>3. Filtering, Reporting and Blocking</h3>
        <p style={p}>
          Everything you submit is automatically filtered for objectionable language before it is published. Every
          review, rating and post has a <strong>Report</strong> button so you can flag content to us, and a{' '}
          <strong>Block User</strong> button that immediately and permanently removes that user's content from your view.
        </p>

        <h3 style={h3}>4. Enforcement Within 24 Hours</h3>
        <p style={p}>
          We review every report and act on violations <strong>within 24 hours</strong> by removing the offending
          content and ejecting the user who posted it from DockWarrior. We may remove content or terminate accounts
          at our discretion and without notice.
        </p>

        <h3 style={h3}>5. Your Content</h3>
        <p style={p}>
          You are responsible for what you post. Keep it factual and based on your own experience. You grant
          DockWarrior a license to display the content you submit within the service.
        </p>

        <h3 style={h3}>6. Deleting Your Account</h3>
        <p style={p}>
          You can permanently delete your account and all associated data at any time from your{' '}
          <Link to="/profile" style={a}>Profile</Link> page under Account Settings → Delete Account.
        </p>

        <h3 style={h3}>7. Privacy</h3>
        <p style={p}>
          Our Privacy Policy explains how we handle your data:{' '}
          <a href={PRIVACY_URL} target="_blank" rel="noreferrer" style={a}>{PRIVACY_URL}</a>
        </p>

        <h3 style={h3}>8. Contact</h3>
        <p style={{ ...p, marginBottom: 0 }}>
          Questions, or content you want us to look at? Email{' '}
          <a href="mailto:contact@dockwarrior.com" style={a}>contact@dockwarrior.com</a>.
        </p>
      </div>
    </div>
  )
}

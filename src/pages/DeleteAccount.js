import { Link } from 'react-router-dom'
import { Shield, Trash2, ChevronLeft } from 'lucide-react'

export default function DeleteAccount() {
  return (
    <div className="page" style={{ maxWidth: 760, margin: '0 auto' }}>
      <Link to="/" className="back-link"><ChevronLeft size={16} /> Back</Link>
      <div className="section-header">
        <div className="accent-line" />
        <h2><Trash2 size={24} style={{ verticalAlign: 'middle', marginRight: 8, color: 'var(--orange)' }} />Delete Your Account &amp; Data</h2>
        <p>DockWarrior — account and data deletion</p>
      </div>
      <div className="card" style={{ padding: 24, lineHeight: 1.65, color: 'var(--text-secondary)' }}>
        <p style={{ marginBottom: 16 }}>
          You can permanently delete your DockWarrior account and all associated data at any time. Deletion is immediate and cannot be undone.
        </p>
        <h3 style={{ color: 'var(--text)', fontSize: 18, margin: '18px 0 8px' }}>Delete from inside the app (fastest)</h3>
        <p style={{ marginBottom: 16 }}>
          Open DockWarrior, go to the <strong>Profile</strong> screen, scroll to <strong>Account Settings</strong>, and tap
          <strong> Delete My Account</strong>. Confirm by typing DELETE. This removes your account and all associated data,
          including your reviews, broker ratings, posts, detention logs, and subscription records.
        </p>
        <h3 style={{ color: 'var(--text)', fontSize: 18, margin: '18px 0 8px' }}>Request deletion by email</h3>
        <p style={{ marginBottom: 16 }}>
          If you can't access the app, email <a href="mailto:contact@dockwarrior.com" style={{ color: 'var(--orange)' }}>contact@dockwarrior.com</a> from
          your account email with the subject "Delete my account." We will delete your account and all associated data within 30 days.
        </p>
        <h3 style={{ color: 'var(--text)', fontSize: 18, margin: '18px 0 8px' }}>What is deleted</h3>
        <p style={{ marginBottom: 16 }}>
          Your account, profile, email and name, dock reviews and photos, broker ratings, community posts, Warrior AI chat history,
          safety check-in contacts, detention logs, and subscription records. Some records required for legal, tax, or fraud-prevention
          purposes may be retained only as long as required by law.
        </p>
        <p style={{ marginTop: 20, fontSize: 13, color: 'var(--text-muted)' }}>
          Questions? <a href="mailto:contact@dockwarrior.com" style={{ color: 'var(--orange)' }}>contact@dockwarrior.com</a> ·
          See our <Link to="/terms" style={{ color: 'var(--orange)' }}>Terms</Link> and
          <a href="https://dockwarrior.com/privacy" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--orange)' }}> Privacy Policy</a>.
        </p>
      </div>
    </div>
  )
}

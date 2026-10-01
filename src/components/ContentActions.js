import { useState } from 'react'
import { Flag, Ban, AlertTriangle } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth'
import { reportContent, blockUser, REPORT_REASONS } from '../lib/moderation'

const linkBtn = {
  display: 'inline-flex', alignItems: 'center', gap: 4, background: 'none', border: 'none',
  color: 'var(--text-muted)', cursor: 'pointer', fontSize: 12, padding: '4px 6px'
}

/**
 * Report + Block controls for a single piece of user-generated content.
 * onReported(contentId) and onBlocked(ownerId) let the page hide it right away.
 */
export default function ContentActions({ contentType, contentId, ownerId, text, onReported, onBlocked, style }) {
  const { user } = useAuth()
  const [mode, setMode] = useState(null) // 'report' | 'block'
  const [reason, setReason] = useState(REPORT_REASONS[0])
  const [busy, setBusy] = useState(false)

  // Nothing to report or block on your own content
  if (user && ownerId && user.id === ownerId) return null

  const open = (next) => {
    if (!user) { toast.error(`Sign in to ${next} content`); return }
    setMode(next)
  }

  const close = () => { setMode(null); setReason(REPORT_REASONS[0]) }

  const handleReport = async () => {
    setBusy(true)
    const { error } = await reportContent({ contentType, contentId, contentOwnerId: ownerId, contentText: text, reason })
    setBusy(false)
    if (error) { toast.error('Could not send report. Try again.'); return }
    toast.success('Reported. We review reports within 24 hours.')
    close()
    if (onReported) onReported(contentId)
  }

  const handleBlock = async () => {
    setBusy(true)
    const { error } = await blockUser({ blockedId: ownerId, contentType, contentId, contentText: text })
    setBusy(false)
    if (error) { toast.error('Could not block user. Try again.'); return }
    toast.success('User blocked. You will no longer see their content.')
    close()
    if (onBlocked) onBlocked(ownerId)
  }

  return (
    <>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, ...style }}>
        <button type="button" style={linkBtn} onClick={() => open('report')}>
          <Flag size={12} /> Report
        </button>
        {ownerId && (
          <button type="button" style={linkBtn} onClick={() => open('block')}>
            <Ban size={12} /> Block User
          </button>
        )}
      </span>

      {mode && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 9999, padding: 20
        }}>
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-bright)', borderRadius: 12, padding: 28, maxWidth: 440, width: '100%', textAlign: 'left' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <AlertTriangle size={22} style={{ color: 'var(--orange)', flexShrink: 0 }} />
              <h3 style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: 22, fontWeight: 900, textTransform: 'uppercase' }}>
                {mode === 'report' ? 'Report Content' : 'Block User'}
              </h3>
            </div>

            {mode === 'report' ? (
              <>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 14 }}>
                  Tell us what's wrong. Reports are reviewed within 24 hours and content that breaks our terms is removed.
                </p>
                <select className="form-input" value={reason} onChange={e => setReason(e.target.value)} style={{ marginBottom: 18, width: '100%' }}>
                  {REPORT_REASONS.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </>
            ) : (
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 18 }}>
                You will no longer see anything this user posts. We'll also be notified so we can review their content.
              </p>
            )}

            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center' }} onClick={close} disabled={busy}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={mode === 'report' ? handleReport : handleBlock}
                disabled={busy}
              >
                {busy ? 'Please wait...' : mode === 'report' ? 'Submit Report' : 'Block User'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

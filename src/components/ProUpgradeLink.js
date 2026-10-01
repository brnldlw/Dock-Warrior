import { Link } from 'react-router-dom'
import { useIsNativeApp, showNativePaywall } from '../hooks/useIsNativeApp'

/**
 * Drop-in replacement for <Link to="/pricing">.
 * In the native iOS app it opens the native In-App Purchase paywall and never
 * points at the website or web checkout, satisfying Apple guideline 3.1.1.
 * On web it behaves exactly like a normal Link to /pricing.
 */
export default function ProUpgradeLink({ className, style, children }) {
  const isNative = useIsNativeApp()

  if (isNative) {
    return (
      <button type="button" className={className} style={style} onClick={showNativePaywall}>
        {children}
      </button>
    )
  }

  return (
    <Link to="/pricing" className={className} style={style}>
      {children}
    </Link>
  )
}

import { useState } from 'react'
import { BRANDING } from '@/config/branding'

export function BrandLogo({ className = 'h-8 w-auto' }: { className?: string }) {
  const [failed, setFailed] = useState(false)
  return (
    <img
      src={failed ? BRANDING.logoFallback : BRANDING.logoUrl}
      alt={BRANDING.companyName}
      onError={() => setFailed(true)}
      className={className}
      style={{ objectFit: 'contain' }}
    />
  )
}

export function DeveloperCredit({ className = '' }: { className?: string }) {
  return (
    <span className={`text-xs font-semibold tracking-wide ${className}`}>
      <span className="legendary-credit-gradient">{BRANDING.creditPrefix}</span>
      <a
        href={BRANDING.website}
        target="_blank"
        rel="noopener noreferrer"
        className="legendary-credit-gradient underline decoration-transparent hover:decoration-[#22C8F4] transition-all"
      >
        {BRANDING.creditLinkText}
      </a>
    </span>
  )
}

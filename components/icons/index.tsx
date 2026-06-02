// components/icons/index.tsx

export function Spinner({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      className="animate-spin"
    >
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="2" strokeOpacity="0.25" />
      <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export function Eye({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <path d="M1.5 8C2.9 5 5.3 3.5 8 3.5S13.1 5 14.5 8C13.1 11 10.7 12.5 8 12.5S2.9 11 1.5 8Z"
        stroke="currentColor" strokeWidth="1.25" />
      <circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  )
}

export function EyeOff({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <path d="M2 2l12 12M6.5 6.7a2 2 0 0 0 2.8 2.8" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
      <path d="M4.5 4.9C3 5.8 1.8 6.8 1.5 8 2.9 11 5.3 12.5 8 12.5c1.1 0 2.1-.3 3-.7M7 3.6c.3 0 .7-.1 1-.1 2.7 0 5.1 1.5 6.5 4.5-.4.9-1 1.7-1.7 2.4"
        stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
    </svg>
  )
}

export function CheckMark({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <path d="M3 8l3.5 3.5L13 4.5" stroke="var(--ok)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function AlertCircle({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="6.5" stroke="var(--danger)" strokeWidth="1.25" />
      <path d="M8 5v3.5M8 11h.01" stroke="var(--danger)" strokeWidth="1.25" strokeLinecap="round" />
    </svg>
  )
}

export function GoogleMark({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none">
      <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615Z" fill="#4285F4" />
      <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z" fill="#34A853" />
      <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z" fill="#FBBC05" />
      <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z" fill="#EA4335" />
    </svg>
  )
}

export function KakaoMark({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none">
      <ellipse cx="9" cy="8.5" rx="7.5" ry="6.5" fill="#3C1E1E" />
      <path d="M5.5 10.5L6.8 7.2h4.4l1.3 3.3" stroke="#FEE500" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="7.3" cy="8.5" r="0.8" fill="#FEE500" />
      <circle cx="10.7" cy="8.5" r="0.8" fill="#FEE500" />
    </svg>
  )
}

export function NaverMark({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none">
      <path d="M10.2 9.3L7.5 5H5v8h2.8V9.7l2.7 3.3H13V5h-2.8v4.3Z" fill="white" />
    </svg>
  )
}

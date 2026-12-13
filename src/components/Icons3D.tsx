/**
 * Telefondagi "Universitet" sahifasi uchun 3D ko'rinishli bezak belgilari (gradient, qalinlik, yaltiroq dog').
 * Hammasi dekorativ: aria-hidden. Gradient id lari takrorlansa ham bir xil, shuning uchun muammo yo'q.
 */

type P = { size?: number }

/** Qizil kartada: oq-pushti odamlar */
export const Users3D = ({ size = 64 }: P) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 64 64">
    <defs>
      <radialGradient id="i3d-u1" cx=".35" cy=".3" r=".8">
        <stop offset="0" stopColor="#fff" />
        <stop offset="1" stopColor="#FFC2CC" />
      </radialGradient>
      <linearGradient id="i3d-u2" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff" />
        <stop offset="1" stopColor="#F7A9B6" />
      </linearGradient>
    </defs>
    <circle cx="43" cy="22" r="8" fill="#F7A9B6" />
    <path d="M30 50c0-9 6-14 13-14s13 5 13 14z" fill="#E98597" />
    <circle cx="26" cy="21" r="10" fill="url(#i3d-u1)" />
    <path d="M8 53c0-11 8-17 18-17s18 6 18 17z" fill="url(#i3d-u2)" />
    <ellipse cx="22.5" cy="17" rx="3" ry="4.5" transform="rotate(30 22.5 17)" fill="#fff" />
  </svg>
)

const RedGrad = ({ id }: { id: string }) => (
  <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stopColor="#F0566F" />
    <stop offset="1" stopColor="#A30E25" />
  </linearGradient>
)

/** Oq kartada: qizil akademik qalpoq */
export const Cap3D = ({ size = 54 }: P) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 64 64">
    <defs>
      <RedGrad id="i3d-c1" />
    </defs>
    <path d="M18 30v12c0 4 6.3 8 14 8s14-4 14-8V30z" fill="#7E0A1C" />
    <path d="M32 12 4 25l28 13 28-13z" fill="url(#i3d-c1)" />
    <path d="M32 12 4 25l28 4.5L60 25z" fill="#fff" opacity=".22" />
    <path d="M52 29v14" stroke="#F0B429" strokeWidth="3" strokeLinecap="round" />
    <circle cx="52" cy="45" r="3.5" fill="#F0B429" />
  </svg>
)

/** Oq kartada: ustunli bino */
export const Building3D = ({ size = 54 }: P) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 64 64">
    <defs>
      <RedGrad id="i3d-d1" />
    </defs>
    <path d="M10 26 32 10l22 16z" fill="url(#i3d-d1)" />
    <rect x="12" y="26" width="40" height="24" fill="#fff" />
    <rect x="12" y="26" width="40" height="4" fill="#F3C4CC" />
    <g fill="#C8213B">
      <rect x="16" y="32" width="5" height="16" rx="1" />
      <rect x="26" y="32" width="5" height="16" rx="1" />
      <rect x="36" y="32" width="5" height="16" rx="1" />
      <rect x="45" y="32" width="3" height="16" rx="1" />
    </g>
    <rect x="8" y="50" width="48" height="5" rx="1.5" fill="url(#i3d-d1)" />
  </svg>
)

/** Oq kartada: kitob */
export const Book3D = ({ size = 54 }: P) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 64 64">
    <defs>
      <RedGrad id="i3d-k1" />
    </defs>
    <path d="M14 14h32l6 4v36H20l-6-4z" fill="#7E0A1C" />
    <rect x="18" y="16" width="32" height="36" rx="2" fill="#fff" />
    <path d="M12 12a3 3 0 0 1 3-3h31v38H15a3 3 0 0 0-3 3z" fill="url(#i3d-k1)" />
    <path
      d="M20 18h18M20 24h12"
      stroke="#fff"
      strokeWidth="3"
      strokeLinecap="round"
      opacity=".85"
    />
  </svg>
)

/** Oq kartada: globus */
export const Globe3D = ({ size = 54 }: P) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 64 64">
    <defs>
      <radialGradient id="i3d-g1" cx=".35" cy=".3" r=".85">
        <stop offset="0" stopColor="#F4687F" />
        <stop offset="1" stopColor="#9B0C22" />
      </radialGradient>
    </defs>
    <circle cx="32" cy="32" r="22" fill="url(#i3d-g1)" />
    <g fill="none" stroke="#fff" strokeWidth="2.2" opacity=".8">
      <ellipse cx="32" cy="32" rx="9" ry="22" />
      <path d="M10 32h44M13.5 21h37M13.5 43h37M32 10v44" />
    </g>
    <ellipse
      cx="24"
      cy="20"
      rx="5"
      ry="3"
      transform="rotate(-35 24 20)"
      fill="#fff"
      opacity=".55"
    />
  </svg>
)

/** Qizil kartada: yulduz */
export const Star3D = ({ size = 68 }: P) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 64 64">
    <defs>
      <linearGradient id="i3d-s1" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff" />
        <stop offset="1" stopColor="#FFC9D2" />
      </linearGradient>
      <linearGradient id="i3d-s2" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#F7A9B6" />
        <stop offset="1" stopColor="#E07C8E" />
      </linearGradient>
    </defs>
    <path
      d="M33.5 8.5l7.4 15 16.5 2.4-11.9 11.6 2.8 16.4-14.8-7.8-14.7 7.8 2.8-16.4L9.7 25.9l16.4-2.4z"
      fill="#9E1026"
      opacity=".35"
      transform="translate(2.5 3)"
    />
    <path
      d="M32 6l7.4 15 16.5 2.4-11.9 11.6 2.8 16.4L32 43.6l-14.8 7.8 2.8-16.4L8.1 23.4l16.5-2.4z"
      fill="url(#i3d-s1)"
    />
    <path d="M32 31.5V43.6l14.8 7.8-2.8-16.4 11.9-11.6z" fill="url(#i3d-s2)" />
    <path d="M26 21.6l6-12.1 3 6.1c-3.6.5-6.6 3-9 6z" fill="#fff" opacity=".9" />
  </svg>
)

/** Qizil kartada: shisha lampochka */
export const Bulb3D = ({ size = 68 }: P) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 64 64">
    <defs>
      <radialGradient id="i3d-b1" cx=".35" cy=".3" r=".8">
        <stop offset="0" stopColor="#fff" />
        <stop offset=".55" stopColor="#FFE3E8" />
        <stop offset="1" stopColor="#F3A3B1" />
      </radialGradient>
      <linearGradient id="i3d-b2" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#E9E9EE" />
        <stop offset=".5" stopColor="#fff" />
        <stop offset="1" stopColor="#B9BAC4" />
      </linearGradient>
    </defs>
    <path
      d="M32 6a19 19 0 0 0-11 34.5c2 1.5 3 3.6 3 6V48h16v-1.5c0-2.4 1-4.5 3-6A19 19 0 0 0 32 6z"
      fill="url(#i3d-b1)"
    />
    <path
      d="M28 46V34l-3-5M36 46V34l3-5M25 29l3 2 4-2 4 2 3-2"
      fill="none"
      stroke="#D9576E"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect x="23.5" y="48" width="17" height="5" rx="2.5" fill="url(#i3d-b2)" />
    <rect x="24.5" y="53" width="15" height="4.5" rx="2.25" fill="url(#i3d-b2)" />
    <path d="M28 57.5h8a4 4 0 0 1-8 0z" fill="#9C9DA8" />
    <ellipse
      cx="24.5"
      cy="16"
      rx="4.5"
      ry="7"
      transform="rotate(35 24.5 16)"
      fill="#fff"
      opacity=".95"
    />
  </svg>
)

/** Qizil kartada: yuqoriga strelka (qalinlikli) */
export const Arrow3D = ({ size = 68 }: P) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 64 64">
    <defs>
      <linearGradient id="i3d-a1" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" stopColor="#FFC9D2" />
        <stop offset="1" stopColor="#fff" />
      </linearGradient>
    </defs>
    <path d="M15 53l24-24-8-8h25v25l-8-8-24 24z" fill="#C93B53" transform="translate(3 3)" />
    <path d="M12 50l24-24-8-8h25v25l-8-8-24 24z" fill="url(#i3d-a1)" />
    <path d="M30 20h20l-3 3H33z" fill="#fff" />
  </svg>
)

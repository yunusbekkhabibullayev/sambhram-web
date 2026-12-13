/**
 * Telefondagi "Universitet", "Ilm-fan", "Xalqaro" va "Talabalar hayoti" sahifalari uchun 3D ko'rinishli bezak belgilari (gradient, qalinlik, yaltiroq dog').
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

/** Ilm-fan markazlari, qizil kartada: mikrosxema */
export const Chip3D = ({ size = 68 }: P) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 64 64">
    <defs>
      <linearGradient id="i3d-ch1" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff" />
        <stop offset="1" stopColor="#FFC9D2" />
      </linearGradient>
    </defs>
    <path
      d="M24 8v8M32 8v8M40 8v8M24 48v8M32 48v8M40 48v8M8 24h8M8 32h8M8 40h8M48 24h8M48 32h8M48 40h8"
      stroke="#F7A9B6"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    <rect x="17" y="19" width="32" height="32" rx="6" fill="#B23A50" />
    <rect x="15" y="16" width="32" height="32" rx="6" fill="url(#i3d-ch1)" />
    <rect x="23" y="24" width="16" height="16" rx="3" fill="#B3132B" />
    <path
      d="M27 36v-8h3a2 2 0 0 1 0 4h-3M34 28v8"
      stroke="#fff"
      strokeWidth="2"
      fill="none"
      strokeLinecap="round"
    />
    <path d="M18 20h10" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
)

/** Ilm-fan markazlari, qizil kartada: qalqon */
export const Shield3D = ({ size = 68 }: P) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 64 64">
    <defs>
      <linearGradient id="i3d-sh1" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff" />
        <stop offset="1" stopColor="#FFC2CC" />
      </linearGradient>
      <linearGradient id="i3d-sh2" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#F7A9B6" />
        <stop offset="1" stopColor="#DD7186" />
      </linearGradient>
    </defs>
    <path
      d="M34.5 9 13 17v15c0 12 9 20 21.5 24C47 52 56 44 56 32V17z"
      fill="#9E1026"
      opacity=".35"
    />
    <path d="M32 6 10 14v15c0 12 9 20 22 24 13-4 22-12 22-24V14z" fill="url(#i3d-sh1)" />
    <path d="M32 6v47c13-4 22-12 22-24V14z" fill="url(#i3d-sh2)" />
    <path
      d="m22 29 7 7 13-13"
      fill="none"
      stroke="#B3132B"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M15 17l10-3.7v6" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
)

/** Ilm-fan markazlari, qizil kartada: raketa */
export const Rocket3D = ({ size = 68 }: P) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 64 64">
    <defs>
      <linearGradient id="i3d-rk1" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff" />
        <stop offset="1" stopColor="#FFC9D2" />
      </linearGradient>
      <linearGradient id="i3d-rk2" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFD166" />
        <stop offset="1" stopColor="#F08A24" />
      </linearGradient>
    </defs>
    <path d="M20 44c-5 2-7 9-7 9s7-2 9-7z" fill="url(#i3d-rk2)" />
    <path d="M18 34 10 32l8-9h9zM30 46l2 8 9-8v-9z" fill="#E98597" />
    <path
      d="M22 42 30 34c4-16 14-25 28-26-1 14-10 24-26 28z"
      fill="#B23A50"
      transform="translate(1.5 1.5)"
    />
    <path d="M22 42 30 34c4-16 14-25 28-26-1 14-10 24-26 28z" fill="url(#i3d-rk1)" />
    <path d="M22 42 32 32" stroke="#F3B6C1" strokeWidth="2" />
    <circle cx="44" cy="20" r="5" fill="#B3132B" />
    <circle cx="43" cy="19" r="1.6" fill="#fff" />
  </svg>
)

/** Xalqaro sahifa, qizil kartada: oq-pushti globus */
export const GlobeLight3D = ({ size = 64 }: P) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 64 64">
    <defs>
      <radialGradient id="i3d-xg1" cx=".35" cy=".3" r=".85">
        <stop offset="0" stopColor="#fff" />
        <stop offset="1" stopColor="#F7A9B6" />
      </radialGradient>
    </defs>
    <circle cx="33.5" cy="33.5" r="22" fill="#9E1026" opacity=".35" />
    <circle cx="32" cy="32" r="22" fill="url(#i3d-xg1)" />
    <g fill="none" stroke="#C8243D" strokeWidth="2.2" opacity=".75">
      <ellipse cx="32" cy="32" rx="9" ry="22" />
      <path d="M10 32h44M13.5 21h37M13.5 43h37M32 10v44" />
    </g>
    <ellipse cx="24" cy="20" rx="5" ry="3" transform="rotate(-35 24 20)" fill="#fff" />
  </svg>
)

/** Xalqaro sahifa, qizil kartada: samolyot */
export const Plane3D = ({ size = 68 }: P) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 64 64">
    <defs>
      <linearGradient id="i3d-xp1" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff" />
        <stop offset="1" stopColor="#FFC2CC" />
      </linearGradient>
    </defs>
    <path
      d="M12 52 54 12"
      stroke="#fff"
      strokeOpacity=".25"
      strokeWidth="2"
      strokeDasharray="3 5"
    />
    <path d="M30 26 10 22l-4 4 18 10z" fill="#E98597" />
    <path d="M38 34l4 20-4 4-10-18z" fill="#E98597" />
    <path d="M20 46 14 44l-3 3 8 4 4 8 3-3-2-6z" fill="#F7A9B6" />
    <path d="M51 9c3-1 5 1 4 4L26 42l-7-1-1-7z" fill="#B23A50" transform="translate(1.5 1.5)" />
    <path d="M51 9c3-1 5 1 4 4L26 42l-7-1-1-7z" fill="url(#i3d-xp1)" />
    <path d="M46 14 22 38" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
  </svg>
)

/** Xalqaro sahifa, qizil kartada: noutbuk (onlayn faoliyat) */
export const Laptop3D = ({ size = 68 }: P) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 64 64">
    <defs>
      <linearGradient id="i3d-xl1" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff" />
        <stop offset="1" stopColor="#FFC9D2" />
      </linearGradient>
    </defs>
    <rect x="13.5" y="13.5" width="40" height="28" rx="4" fill="#B23A50" />
    <rect x="12" y="12" width="40" height="28" rx="4" fill="url(#i3d-xl1)" />
    <rect x="16" y="16" width="32" height="20" rx="2" fill="#B3132B" />
    <path d="m29 21 7 5-7 5z" fill="#fff" />
    <path d="M6 44h52l-4 7H10z" fill="#F7A9B6" />
    <path d="M6 44h52v2H6z" fill="#fff" />
    <path d="M15 18h8" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".7" />
  </svg>
)

/** Talabalar hayoti, qizil kartada: yotoqxona binosi */
export const Dorm3D = ({ size = 70 }: P) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 64 64">
    <defs>
      <linearGradient id="i3d-ld1" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff" />
        <stop offset="1" stopColor="#FFC9D2" />
      </linearGradient>
      <linearGradient id="i3d-ld2" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#F7A9B6" />
        <stop offset="1" stopColor="#DD7186" />
      </linearGradient>
    </defs>
    <path d="M8 56h50" stroke="#9E1026" strokeOpacity=".35" strokeWidth="4" strokeLinecap="round" />
    <path d="M12 24 32 10l20 14v30H12z" fill="#B23A50" transform="translate(2 2)" />
    <path d="M12 24 32 10l20 14v30H12z" fill="url(#i3d-ld1)" />
    <path d="M32 10l20 14v30H32z" fill="url(#i3d-ld2)" />
    <path
      d="M8 26 32 8l24 18"
      fill="none"
      stroke="#fff"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <g fill="#B3132B">
      <rect x="18" y="28" width="6" height="6" rx="1" />
      <rect x="18" y="38" width="6" height="6" rx="1" />
      <rect x="38" y="28" width="6" height="6" rx="1" opacity=".8" />
      <rect x="38" y="38" width="6" height="6" rx="1" opacity=".8" />
    </g>
    <path d="M28 54V44h8v10" fill="#B3132B" />
  </svg>
)

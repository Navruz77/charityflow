export default function HeritageBackdrop() {
  return (
    <div className="heritage-backdrop" aria-hidden="true">
      <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id="heritage-geometry" width="72" height="72" patternUnits="userSpaceOnUse">
            <path
              d="M36 2 70 36 36 70 2 36 36 2Zm0 15 19 19-19 19-19-19 19-19Z"
              fill="none"
              stroke="var(--brand-sand-gold)"
              strokeWidth="1"
            />
            <path
              d="M36 8 43 29 64 36 43 43 36 64 29 43 8 36 29 29Z"
              fill="none"
              stroke="var(--brand-emerald)"
              strokeWidth=".75"
            />
          </pattern>
          <linearGradient id="heritage-hill" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="var(--brand-sage)" />
            <stop offset="1" stopColor="var(--surface)" />
          </linearGradient>
        </defs>

        <rect className="heritage-pattern" width="1440" height="900" fill="url(#heritage-geometry)" opacity=".25" />
        <g
          className="heritage-arch-motifs"
          fill="none"
          stroke="var(--brand-sand-gold)"
          strokeWidth="2"
          opacity=".72"
        >
          <path d="M-20 632V425c0-67 48-108 110-162 62 54 110 95 110 162v207" />
          <path d="M-4 632V430c0-57 39-92 94-140 55 48 94 83 94 140v202" />
          <path d="M-20 632h220m-204-16h188" />
          <path d="M1280 632V425c0-67 48-108 110-162 62 54 110 95 110 162v207" />
          <path d="M1296 632V430c0-57 39-92 94-140 55 48 94 83 94 140v202" />
          <path d="M1280 632h220m-204-16h188" />
        </g>

        <g className="heritage-lanterns" fill="none" stroke="var(--brand-sand-gold)" strokeWidth="2">
          <path d="M112 0v94m0 0-22 25v29h44v-29l-22-25Zm-20 54h40m-36 25h32" />
          <path d="M1320 0v68m0 0-20 22v28h40V90l-20-22Zm-18 46h36m-32 24h28" />
        </g>
        <g className="heritage-lanterns" fill="var(--brand-sand-gold)" stroke="var(--brand-emerald)" strokeWidth="1.5">
          <path d="M90 148h44l-5 23H95z" />
          <path d="M1300 116h40l-5 22h-30z" />
          <circle cx="112" cy="182" r="3" />
          <circle cx="1320" cy="150" r="3" />
        </g>
        <g className="heritage-lanterns" fill="none" stroke="var(--brand-emerald)" strokeWidth="1">
          <path d="M96 151v15m8-15v18m8-18v19m8-19v18m8-18v15" />
          <path d="M1306 119v14m8-14v17m8-17v17m8-17v14" />
        </g>

        <path
          d="M1210 78a43 43 0 1 0 54 61 49 49 0 1 1-54-61Z"
          fill="var(--brand-sand-gold)"
          opacity=".8"
        />
        <path
          d="M89 266a29 29 0 1 0 37 42 34 34 0 1 1-37-42Zm1260 42a27 27 0 1 0 34 39 32 32 0 1 1-34-39Z"
          fill="var(--brand-sand-gold)"
          opacity=".9"
        />
        <g className="heritage-clouds" fill="var(--surface)" opacity=".7">
          <path d="M290 202c8-20 37-21 49-6 15-12 40-3 40 16h-97c0-4 3-8 8-10Zm830 48c7-17 32-19 43-5 13-11 35-3 35 14h-85c0-4 2-7 7-9Z" />
        </g>

        <path
          d="M0 740c170-100 309-56 450-17 153 43 285 6 412-41 184-68 347-55 578 38v180H0Z"
          fill="url(#heritage-hill)"
          opacity=".88"
        />
        <path
          d="M0 808c198-68 338-18 511 18 153 32 319 20 460-16 185-47 321-13 469 26v64H0Z"
          fill="var(--brand-sage)"
          opacity=".72"
        />

        <g className="heritage-skyline" fill="var(--heritage-sage)" stroke="var(--brand-emerald)" strokeWidth="2" opacity=".82">
          <path d="M28 749V623h30v126zM21 624h44l-22-36zM37 652h12v17H37zm0 32h12v17H37z" />
          <path d="M77 749v-57h92v57zm4-58c8-25 22-38 42-38s34 13 42 38z" />
          <path d="M96 716a12 12 0 0 1 24 0v33H96zm38 0a12 12 0 0 1 24 0v33h-24z" />
          <path d="M1247 749v-64h116v64zm8-65c9-29 26-44 50-44s41 15 50 44z" />
          <path d="M1292 716a14 14 0 0 1 28 0v33h-28zm-28-13h12v18h-12zm72 0h12v18h-12z" />
          <path d="M1384 749V610h27v139zm-7-139h41l-20-35zm2 38h37v8h-37zm0 43h37v8h-37z" />
          <path d="M1398 573a7 7 0 0 1 14 0 7 7 0 0 1-14 0Z" fill="var(--brand-sand-gold)" />
        </g>
        <path
          d="M1297 639a12 12 0 1 0 15 17 14 14 0 1 1-15-17Z"
          fill="var(--brand-sand-gold)"
          opacity=".9"
        />

        <g className="heritage-edge-patterns" fill="none" stroke="var(--brand-sand-gold)" strokeWidth="1.5" opacity=".8">
          <path d="M18 278h150v150H18zM18 353h150m-75-75v150M27 287l132 132m0-132L27 419" />
          <path d="M1272 278h150v150h-150zM1272 353h150m-75-75v150m-66-141 132 132m0-132-132 132" />
          <path d="M92 299 105 337 143 350 105 363 92 401 79 363 41 350 79 337Z" />
          <path d="m1348 299 13 38 38 13-38 13-13 38-13-38-38-13 38-13Z" />
        </g>
      </svg>
    </div>
  )
}

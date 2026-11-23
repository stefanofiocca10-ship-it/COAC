type Placement = {
  x: number;
  y: number;
  s: number;
  v: 0 | 1 | 2;
};

const backFirs: Placement[] = [
  { x: 18, y: 112, s: 0.42, v: 0 },
  { x: 46, y: 108, s: 0.48, v: 1 },
  { x: 78, y: 114, s: 0.4, v: 2 },
  { x: 116, y: 115, s: 0.46, v: 0 },
  { x: 152, y: 110, s: 0.5, v: 1 },
  { x: 190, y: 115, s: 0.38, v: 2 },
  { x: 238, y: 117, s: 0.43, v: 0 },
  { x: 284, y: 112, s: 0.48, v: 1 },
  { x: 326, y: 116, s: 0.37, v: 2 },
  { x: 374, y: 115, s: 0.44, v: 0 },
  { x: 418, y: 110, s: 0.49, v: 1 },
  { x: 454, y: 114, s: 0.42, v: 2 },
  { x: 512, y: 117, s: 0.39, v: 0 },
  { x: 560, y: 114, s: 0.46, v: 1 },
  { x: 604, y: 110, s: 0.5, v: 2 },
  { x: 646, y: 115, s: 0.4, v: 0 },
  { x: 706, y: 117, s: 0.43, v: 1 },
  { x: 754, y: 113, s: 0.48, v: 2 },
  { x: 798, y: 109, s: 0.52, v: 0 },
  { x: 842, y: 114, s: 0.4, v: 1 },
  { x: 896, y: 116, s: 0.44, v: 2 },
  { x: 944, y: 111, s: 0.49, v: 0 },
  { x: 988, y: 115, s: 0.38, v: 1 },
  { x: 1044, y: 113, s: 0.46, v: 2 },
  { x: 1090, y: 109, s: 0.5, v: 0 },
  { x: 1134, y: 114, s: 0.42, v: 1 },
  { x: 1192, y: 116, s: 0.4, v: 2 },
  { x: 1240, y: 112, s: 0.48, v: 0 },
  { x: 1286, y: 108, s: 0.52, v: 1 },
  { x: 1332, y: 113, s: 0.42, v: 2 },
  { x: 1378, y: 110, s: 0.49, v: 0 },
  { x: 1418, y: 114, s: 0.44, v: 1 },
];

const midFirs: Placement[] = [
  { x: 28, y: 126, s: 0.66, v: 1 },
  { x: 66, y: 130, s: 0.57, v: 0 },
  { x: 130, y: 128, s: 0.62, v: 2 },
  { x: 170, y: 132, s: 0.54, v: 0 },
  { x: 258, y: 130, s: 0.61, v: 1 },
  { x: 298, y: 133, s: 0.52, v: 2 },
  { x: 394, y: 127, s: 0.68, v: 0 },
  { x: 438, y: 131, s: 0.59, v: 1 },
  { x: 478, y: 134, s: 0.5, v: 2 },
  { x: 582, y: 128, s: 0.64, v: 1 },
  { x: 626, y: 132, s: 0.56, v: 0 },
  { x: 774, y: 127, s: 0.66, v: 2 },
  { x: 818, y: 131, s: 0.58, v: 1 },
  { x: 922, y: 129, s: 0.62, v: 0 },
  { x: 964, y: 133, s: 0.52, v: 2 },
  { x: 1068, y: 126, s: 0.68, v: 1 },
  { x: 1112, y: 130, s: 0.59, v: 0 },
  { x: 1152, y: 134, s: 0.51, v: 2 },
  { x: 1262, y: 127, s: 0.66, v: 0 },
  { x: 1308, y: 131, s: 0.57, v: 1 },
  { x: 1356, y: 129, s: 0.62, v: 2 },
  { x: 1404, y: 126, s: 0.68, v: 0 },
];

const frontFirs: Placement[] = [
  { x: 48, y: 144, s: 0.86, v: 0 },
  { x: 92, y: 147, s: 0.74, v: 1 },
  { x: 146, y: 149, s: 0.65, v: 2 },
  { x: 278, y: 148, s: 0.7, v: 0 },
  { x: 416, y: 145, s: 0.84, v: 1 },
  { x: 462, y: 149, s: 0.68, v: 2 },
  { x: 604, y: 146, s: 0.78, v: 0 },
  { x: 644, y: 150, s: 0.62, v: 1 },
  { x: 796, y: 145, s: 0.82, v: 2 },
  { x: 838, y: 149, s: 0.66, v: 0 },
  { x: 944, y: 147, s: 0.72, v: 1 },
  { x: 1090, y: 144, s: 0.86, v: 0 },
  { x: 1134, y: 148, s: 0.7, v: 2 },
  { x: 1286, y: 145, s: 0.82, v: 1 },
  { x: 1332, y: 148, s: 0.72, v: 0 },
  { x: 1384, y: 144, s: 0.85, v: 2 },
];

const firShapes = [
  {
    body: "M0-92 L4-80 L2-81 L9-67 L4-69 L14-53 L8-56 L20-38 L12-42 L25-24 L15-29 L29-10 L12-14 L23-2 L0-5 L-24-2 L-13-14 L-30-10 L-16-29 L-26-24 L-13-42 L-21-38 L-9-56 L-15-53 L-5-69 L-10-67 L-2-81 L-4-80 Z",
    light: "M0-92 L4-80 L2-81 L9-67 L4-69 L14-53 L8-56 L20-38 L12-42 L25-24 L15-29 L29-10 L12-14 L23-2 L0-5 Z",
    trunk: "M-3-5 H3 V14 H-3 Z",
  },
  {
    body: "M0-84 L5-73 L2-74 L11-61 L6-63 L17-48 L10-51 L23-34 L14-38 L28-21 L17-25 L33-8 L15-12 L26-1 L0-4 L-26-1 L-15-12 L-33-8 L-17-25 L-28-21 L-14-38 L-23-34 L-10-51 L-17-48 L-6-63 L-11-61 L-2-74 L-5-73 Z",
    light: "M0-84 L5-73 L2-74 L11-61 L6-63 L17-48 L10-51 L23-34 L14-38 L28-21 L17-25 L33-8 L15-12 L26-1 L0-4 Z",
    trunk: "M-3.5-4 H3.5 V14 H-3.5 Z",
  },
  {
    body: "M0-98 L3.5-84 L1.5-85 L8-70 L4-72 L13-56 L7-59 L18-42 L11-45 L22-27 L13-31 L25-13 L11-17 L20-3 L0-6 L-20-3 L-11-17 L-25-13 L-13-31 L-22-27 L-11-45 L-18-42 L-7-59 L-13-56 L-4-72 L-8-70 L-1.5-85 L-3.5-84 Z",
    light: "M0-98 L3.5-84 L1.5-85 L8-70 L4-72 L13-56 L7-59 L18-42 L11-45 L22-27 L13-31 L25-13 L11-17 L20-3 L0-6 Z",
    trunk: "M-2.8-6 H2.8 V14 H-2.8 Z",
  },
];

export function AlpineScene({ variant }: { variant: "header" | "ridge" }) {
  const id = variant;
  const isRidge = variant === "ridge";
  const baseFill = isRidge ? "#f4f3ee" : "#1e3a2f";

  return (
    <div className={isRidge ? "alpine-scene alpine-ridge" : "alpine-scene alpine-header"} aria-hidden="true">
      <svg viewBox="0 0 1440 150" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={isRidge ? "#f4f3ee" : "#e6dfd3"} />
            <stop offset="65%" stopColor="#f4f3ee" />
            <stop offset="100%" stopColor="#e6dfd3" />
          </linearGradient>
          <radialGradient id={`${id}-glow`} cx="52%" cy="18%" r="45%">
            <stop offset="0%" stopColor="#fff8ea" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#fff8ea" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-far`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8d9b8c" />
            <stop offset="100%" stopColor="#b5b2a0" />
          </linearGradient>
          <linearGradient id={`${id}-rock`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2f5344" />
            <stop offset="100%" stopColor="#1e3a2f" />
          </linearGradient>
          <linearGradient id={`${id}-rock-lit`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#9c8264" />
            <stop offset="100%" stopColor="#65533e" />
          </linearGradient>
          <linearGradient id={`${id}-hill`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6d4c3a" />
            <stop offset="100%" stopColor="#5c4033" />
          </linearGradient>

          {firShapes.map((shape, idx) => (
            <g key={idx} id={`${id}-fir-b-${idx}`}>
              <path d={shape.body} fill="#2d4a36" />
              <path d={shape.light} fill="#3f6149" opacity="0.55" />
            </g>
          ))}
          {firShapes.map((shape, idx) => (
            <g key={idx} id={`${id}-fir-m-${idx}`}>
              <path d={shape.trunk} fill="#462b19" />
              <path d={shape.body} fill="#203929" />
              <path d={shape.light} fill="#33533d" opacity="0.65" />
            </g>
          ))}
          {firShapes.map((shape, idx) => (
            <g key={idx} id={`${id}-fir-f-${idx}`}>
              <path d={shape.trunk} fill="#3a2416" />
              <path d={shape.body} fill="#16291d" />
              <path d={shape.light} fill="#284432" opacity="0.7" />
            </g>
          ))}
        </defs>

        <rect width="1440" height="150" fill={`url(#${id}-sky)`} />
        <rect width="1440" height="150" fill={`url(#${id}-glow)`} />

        {/* Catena lontana */}
        <path
          className="alpine-far"
          fill={`url(#${id}-far)`}
          opacity="0.72"
          d="M-30 150 V88 L42 66 L96 78 L162 46 L216 62 L274 36 L344 72 L412 50 L478 68 L554 28 L620 56 L688 40 L758 74 L836 34 L908 62 L978 30 L1052 66 L1128 42 L1196 64 L1274 32 L1348 58 L1412 44 L1470 70 V150 Z"
        />

        {/* Cime principali (lato in ombra) */}
        <path
          fill={`url(#${id}-rock)`}
          d="M-20 150 V100 L46 70 L88 82 L156 44 L202 66 L266 56 L338 26 L398 58 L462 76 L536 46 L596 70 L678 22 L748 64 L812 80 L888 38 L946 66 L1026 28 L1098 68 L1164 48 L1236 30 L1304 66 L1374 40 L1460 84 V150 Z"
        />

        {/* Versanti al sole delle cime */}
        <g fill={`url(#${id}-rock-lit)`} opacity="0.82">
          <path d="M156 44 L202 66 L178 92 L146 82 Z" />
          <path d="M338 26 L398 58 L372 98 L334 70 Z" />
          <path d="M536 46 L596 70 L566 96 L532 74 Z" />
          <path d="M678 22 L748 64 L718 100 L672 68 Z" />
          <path d="M888 38 L946 66 L916 98 L882 72 Z" />
          <path d="M1026 28 L1098 68 L1064 100 L1020 68 Z" />
          <path d="M1236 30 L1304 66 L1272 98 L1230 68 Z" />
          <path d="M1374 40 L1440 76 L1412 102 L1368 72 Z" />
        </g>

        {/* Crinali chiari / neve in quota */}
        <g fill="#f7f4ee">
          <path d="M156 44 L178 58 L162 60 L150 52 Z" />
          <path d="M338 26 L372 46 L352 49 L336 38 L328 44 Z" />
          <path d="M536 46 L566 60 L548 62 L530 52 Z" />
          <path d="M678 22 L720 48 L694 50 L676 36 L664 44 Z" />
          <path d="M888 38 L918 56 L896 58 L880 46 Z" />
          <path d="M1026 28 L1066 52 L1040 54 L1022 40 L1014 48 Z" />
          <path d="M1236 30 L1274 52 L1248 54 L1230 40 L1222 48 Z" />
          <path d="M1374 40 L1408 58 L1388 60 L1366 48 Z" />
        </g>
        <g fill="#ffffff">
          <path d="M338 26 L358 38 L346 39 L334 32 Z" />
          <path d="M678 22 L702 38 L684 39 L670 30 Z" />
          <path d="M1026 28 L1050 42 L1034 43 L1020 34 Z" />
          <path d="M1236 30 L1258 44 L1244 45 L1230 36 Z" />
        </g>

        {/* Versanti boscati color legno */}
        <path
          fill={`url(#${id}-hill)`}
          d="M0 150 V110 Q120 92 250 106 T520 103 T820 108 T1120 100 T1440 106 V150 Z"
        />

        {/* Abeti lontani */}
        <g>
          {backFirs.map((t, i) => (
            <use
              key={i}
              href={`#${id}-fir-b-${t.v}`}
              transform={`translate(${t.x} ${t.y}) scale(${t.s})`}
            />
          ))}
        </g>

        {/* Seconda collina calda */}
        <path
          fill="#5c4033"
          d="M0 150 V124 Q180 110 360 122 T740 120 T1100 117 T1440 123 V150 Z"
        />

        {/* Abeti intermedi */}
        <g>
          {midFirs.map((t, i) => (
            <use
              key={i}
              href={`#${id}-fir-m-${t.v}`}
              transform={`translate(${t.x} ${t.y}) scale(${t.s})`}
            />
          ))}
        </g>

        {/* Abeti in primo piano */}
        <g>
          {frontFirs.map((t, i) => (
            <use
              key={i}
              href={`#${id}-fir-f-${t.v}`}
              transform={`translate(${t.x} ${t.y}) scale(${t.s})`}
            />
          ))}
        </g>

        {/* Base che raccorda alla sezione sotto */}
        <path
          fill={baseFill}
          d="M0 150 V142 Q220 135 480 142 T980 139 T1440 142 V150 Z"
        />
      </svg>
    </div>
  );
}

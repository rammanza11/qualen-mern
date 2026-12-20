import React from "react";
export default function Artwork() {
  return (
    <svg aria-hidden="true" viewBox="0 0 480 380" className="art">
      <defs>
        <linearGradient id="glass">
          <stop stopColor="#e19a2a" />
          <stop offset=".3" stopColor="#ffcd57" />
          <stop offset=".8" stopColor="#ffba36" />
          <stop offset="1" stopColor="#dd8524" />
        </linearGradient>
        <linearGradient id="tin">
          <stop stopColor="#bf4525" />
          <stop offset=".18" stopColor="#ff8053" />
          <stop offset=".8" stopColor="#f76537" />
          <stop offset="1" stopColor="#c94423" />
        </linearGradient>
        <g id="leaf">
          <path fill="#398560" d="M0 0Q-45 -68 24 -98Q58 -35 0 0" />
          <path d="M0 0L18 -76" fill="none" stroke="#164f40" strokeWidth="2" />
        </g>
        <g id="star" fill="#124c3d">
          <path d="M0 -15Q1 -1 12 0Q1 1 0 15Q-1 1 -12 0Q-1 -1 0 -15" />
        </g>
        <g id="grain">
          <path
            fill="currentColor"
            d="M0 0Q-18 -5 -14 -22Q1 -17 0 0M2 0Q20 -5 16 -22Q1 -17 2 0"
          />
        </g>
      </defs>
      <circle cx="247" cy="189" r="166" fill="#cee7cb" />
      <ellipse cx="244" cy="326" rx="195" ry="16" fill="#b0cfac" />
      <use href="#leaf" transform="translate(112 295) rotate(-53) scale(1.2)" />
      <use href="#leaf" transform="translate(355 296) rotate(40) scale(1.28)" />
      <use href="#leaf" transform="translate(336 280) rotate(10) scale(1.4)" />
      <use href="#star" x="81" y="118" />
      <use href="#star" x="406" y="135" />
      <use href="#star" x="366" y="64" />
      <g transform="rotate(-11 150 300)">
        <path
          d="M125 90H179V122C179 148 212 145 212 185V297Q212 321 193 321H111Q92 321 92 297V185C92 145 125 148 125 122Z"
          fill="url(#glass)"
        />
        <rect x="120" y="74" width="64" height="29" rx="6" fill="#154b3d" />
        <path d="M130 82H173M130 89H173" stroke="#357962" strokeWidth="3" />
        <path d="M92 182H212V290H92Z" fill="#fff4cc" />
        <circle cx="141" cy="241" r="34" fill="#ff862e" />
        <path
          fill="#286646"
          d="M142 210Q118 207 123 186Q145 189 142 210M143 210Q145 184 174 192Q166 213 143 210"
        />
        <path
          d="M106 169Q109 159 120 153"
          stroke="#ffeb9c"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </g>
      <g transform="rotate(7 260 206)">
        <path fill="#103f33" d="M177 69L215 45H345V292L310 320H177Z" />
        <path fill="#5b9b71" d="M177 69L215 45H345L310 69Z" />
        <path fill="#247359" d="M177 69H310V320H177Z" />
        <text
          x="244"
          y="134"
          textAnchor="middle"
          fontFamily="Georgia"
          fontWeight="bold"
          fontSize="51"
          letterSpacing="-3"
          fill="#fff8d9"
        >
          Oats
        </text>
        <path d="M205 150H282" stroke="#a9d8aa" strokeWidth="2" />
        <path d="M177 274Q220 207 310 258V320H177Z" fill="#95c789" />
        <path d="M177 251Q235 245 310 303V320H177Z" fill="#f5d37b" />
        <g transform="translate(241 263) rotate(15)" color="#ffde85">
          <path d="M1 0V-82" stroke="currentColor" strokeWidth="3" />
          {[0, 1, 2, 3].map((i) => (
            <use key={i} href="#grain" y={-17 * i} />
          ))}
        </g>
        <rect fill="white" x="193" y="282" width="64" height="27" />
        {[0, 4, 6, 11, 16, 20, 23, 26, 32, 38, 41, 46, 51].map((x, i) => (
          <rect
            key={x}
            x={198 + x}
            y="286"
            width={(i % 3) + 1}
            height="19"
            fill="#153930"
          />
        ))}
      </g>
      <g transform="rotate(10 344 309)">
        <rect
          x="293"
          y="160"
          width="94"
          height="164"
          rx="21"
          fill="url(#tin)"
        />
        <rect x="299" y="157" width="82" height="10" rx="5" fill="#e3e8db" />
        <rect x="301" y="316" width="78" height="8" rx="4" fill="#ced4bd" />
        <circle cx="340" cy="244" r="35" fill="#ffe595" />
        <circle cx="340" cy="244" r="28" fill="#ff9a31" />
        {Array.from({ length: 8 }, (_, i) => (
          <path
            key={i}
            transform={"rotate(" + i * 45 + " 340 244)"}
            d="M340 244V215"
            stroke="#ffe595"
            strokeWidth="3"
          />
        ))}
      </g>
      <g transform="translate(173 226) rotate(-37)" stroke="#113f34">
        <path d="M0 50V151" strokeWidth="26" strokeLinecap="round" />
        <path d="M0 66V83" stroke="#ffda74" strokeWidth="26" />
        <circle r="64" fill="#efffff" fillOpacity=".6" strokeWidth="12" />
        <path
          d="M-41 -10Q-35 -36 -9 -41"
          stroke="white"
          strokeWidth="8"
          strokeLinecap="round"
          fill="none"
        />
      </g>
      <path
        d="M150 226l15 15 31 -34"
        stroke="#11483b"
        strokeWidth="10"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

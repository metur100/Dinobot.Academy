import React from "react";

type IconProps = { size?: number; className?: string };

const base = (size: number): React.SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  xmlns: "http://www.w3.org/2000/svg",
  "aria-hidden": true,
  focusable: "false",
});

export const IconStar: React.FC<IconProps & { filled?: boolean }> = ({ size = 24, filled = true, className }) => (
  <svg {...base(size)} className={className}>
    <path
      d="M12 2.8l2.85 5.78 6.38.93-4.62 4.5 1.09 6.35L12 17.37l-5.7 2.99 1.09-6.35L2.77 9.5l6.38-.93L12 2.8z"
      fill={filled ? "#F5C35A" : "#EFE8DA"}
      stroke={filled ? "#78613E" : "#BEB3A0"}
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
    {filled && <path d="M9 7.3c.9-.7 2.2-.8 3.2-.3" stroke="#FFF0BB" strokeWidth="1.4" strokeLinecap="round" />}
  </svg>
);

export const IconHome: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg {...base(size)} className={className}>
    <path d="M3.5 11.4L12 4l8.5 7.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M5.5 10v9.2a1.3 1.3 0 001.3 1.3h3.4v-5.1h3.6v5.1h3.4a1.3 1.3 0 001.3-1.3V10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconArrowLeft: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg {...base(size)} className={className}>
    <path d="M19 12H5M11 6l-6 6 6 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconSound: React.FC<IconProps & { on: boolean }> = ({ size = 24, on, className }) => (
  <svg {...base(size)} className={className}>
    <path d="M4 9.5v5h3.4l4.3 3.5V6L7.4 9.5H4z" fill="currentColor" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    {on ? (
      <>
        <path d="M15 9a4.2 4.2 0 010 6M17.8 6.5a7.7 7.7 0 010 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </>
    ) : (
      <path d="M15 9.5l5 5M20 9.5l-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    )}
  </svg>
);

export const IconChevron: React.FC<IconProps> = ({ size = 20, className }) => (
  <svg {...base(size)} className={className}>
    <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconSparkle: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg {...base(size)} className={className}>
    <path d="M12 2.8l1.9 5.9 6.1 1.8-6.1 1.8L12 18.2l-1.9-5.9L4 10.5l6.1-1.8L12 2.8z" fill="currentColor" />
    <path d="M19 15.4l.8 2.1 2.1.8-2.1.8-.8 2.1-.8-2.1-2.1-.8 2.1-.8.8-2.1z" fill="currentColor" opacity=".65" />
  </svg>
);

export const IconPlay: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg {...base(size)} className={className}>
    <path d="M8 5.5v13l10-6.5-10-6.5z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
  </svg>
);

export const IconArrow: React.FC<IconProps & { dir: "up" | "down" | "left" | "right" }> = ({ size = 24, dir, className }) => {
  const d = { up: "M12 19V5M6 11l6-6 6 6", down: "M12 5v14M6 13l6 6 6-6", left: "M19 12H5M11 6l-6 6 6 6", right: "M5 12h14M13 6l6 6-6 6" }[dir];
  return (
    <svg {...base(size)} className={className}>
      <path d={d} stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export const IconClap: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg {...base(size)} className={className}>
    <path d="M8.2 11.2l-2.8-3.1a1.4 1.4 0 012-2l4.2 3.7M10.4 9.6V4.8a1.4 1.4 0 012.8 0v5M13.2 9.8V5.4a1.4 1.4 0 012.8 0v5.2M16 10.8V7.4a1.4 1.4 0 012.8 0v6.2c0 4.4-2.9 7.2-6.7 7.2-3.1 0-5.4-1.3-7.1-4.3l-1.7-3a1.5 1.5 0 012.6-1.5l1.7 2.3" fill="#F7CF8B" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M5.2 4.3L3.7 2.8M19.7 4.2l1.3-1.5M21.2 9.1h1.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const IconBulb: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg {...base(size)} className={className}>
    <path d="M8.5 15.2A6.5 6.5 0 1115.5 15c-.8.8-1.1 1.7-1.1 2.6h-4.8c0-.9-.3-1.8-1.1-2.4z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M9.8 20.3h4.4M10.8 22h2.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const IconRefresh: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg {...base(size)} className={className}>
    <path d="M20 11a8 8 0 10-2.2 7M20 4.5V11h-6.3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconCheck: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg {...base(size)} className={className}>
    <path d="M5 12.5l4.4 4.4L19.2 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconSettings: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg {...base(size)} className={className}>
    <circle cx="12" cy="12" r="3.1" stroke="currentColor" strokeWidth="2.1" />
    <circle cx="12" cy="12" r="6.6" stroke="currentColor" strokeWidth="2" />
    <path d="M12 2.9v2.4M12 18.7v2.4M2.9 12h2.4M18.7 12h2.4M5.6 5.6l1.7 1.7M16.7 16.7l1.7 1.7M18.4 5.6l-1.7 1.7M7.3 16.7l-1.7 1.7" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
  </svg>
);

export const IconHelp: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg {...base(size)} className={className}>
    <circle cx="12" cy="12" r="8.6" stroke="currentColor" strokeWidth="1.9" />
    <path d="M9.5 9.3a2.6 2.6 0 115.1.1c0 1.8-2.7 2-2.7 3.8" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
    <circle cx="12" cy="16.8" r="1.25" fill="currentColor" />
  </svg>
);

export const IconExit: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg {...base(size)} className={className}>
    <path d="M13 4H6.5A1.5 1.5 0 005 5.5v13A1.5 1.5 0 006.5 20H13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    <path d="M10 12h10M16 8l4 4-4 4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconTrophy: React.FC<IconProps> = ({ size = 24, className }) => (
  <svg {...base(size)} className={className}>
    <path d="M8 4h8v5a4 4 0 01-8 0V4zM8 6H5v2a3 3 0 003 3M16 6h3v2a3 3 0 01-3 3M12 13v4M8.5 20h7M10 17h4" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

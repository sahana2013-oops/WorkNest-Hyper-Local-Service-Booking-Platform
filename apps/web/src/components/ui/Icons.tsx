import React from 'react';

export interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
  className?: string;
  strokeWidth?: number;
}

const baseProps = {
  xmlns: 'http://www.w3.org/2000/svg',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

// 1. Home Services Glyph
export const IconHomeServices: React.FC<IconProps> = ({ size = 24, className = '', strokeWidth = 1.75, ...props }) => (
  <svg width={size} height={size} {...baseProps} strokeWidth={strokeWidth} className={className} {...props}>
    <path d="M3 10.5L12 3l9 7.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 19.5v-9z" />
    <path d="M9 21v-7h6v7" />
  </svg>
);

// 2. Tutoring / Education Glyph
export const IconTutoring: React.FC<IconProps> = ({ size = 24, className = '', strokeWidth = 1.75, ...props }) => (
  <svg width={size} height={size} {...baseProps} strokeWidth={strokeWidth} className={className} {...props}>
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    <path d="M8 7h8" />
    <path d="M8 11h5" />
  </svg>
);

// 3. Delivery Glyph
export const IconDelivery: React.FC<IconProps> = ({ size = 24, className = '', strokeWidth = 1.75, ...props }) => (
  <svg width={size} height={size} {...baseProps} strokeWidth={strokeWidth} className={className} {...props}>
    <circle cx="6" cy="18" r="3" />
    <circle cx="18" cy="18" r="3" />
    <path d="M9 18h6" />
    <path d="M6 15l4-8h5l2 4h4" />
    <path d="M10 7L8 3H4" />
  </svg>
);

// 4. Technology & IT Glyph
export const IconTech: React.FC<IconProps> = ({ size = 24, className = '', strokeWidth = 1.75, ...props }) => (
  <svg width={size} height={size} {...baseProps} strokeWidth={strokeWidth} className={className} {...props}>
    <rect x="2" y="4" width="20" height="12" rx="2" />
    <path d="M8 20h8" />
    <path d="M12 16v4" />
    <path d="M7 9h.01" />
  </svg>
);

// 5. Design & Creative Glyph
export const IconDesign: React.FC<IconProps> = ({ size = 24, className = '', strokeWidth = 1.75, ...props }) => (
  <svg width={size} height={size} {...baseProps} strokeWidth={strokeWidth} className={className} {...props}>
    <path d="M12 21a9 9 0 1 0-9-9c0 2 1.5 3.5 3.5 3.5h1.5a2 2 0 0 1 2 2v1a2.5 2.5 0 0 0 2 2.5z" />
    <circle cx="7.5" cy="8.5" r="1.25" fill="currentColor" />
    <circle cx="12" cy="7" r="1.25" fill="currentColor" />
    <circle cx="16.5" cy="8.5" r="1.25" fill="currentColor" />
    <circle cx="16.5" cy="13.5" r="1.25" fill="currentColor" />
  </svg>
);

// 6. Events & Photography Glyph
export const IconEvents: React.FC<IconProps> = ({ size = 24, className = '', strokeWidth = 1.75, ...props }) => (
  <svg width={size} height={size} {...baseProps} strokeWidth={strokeWidth} className={className} {...props}>
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
    <circle cx="12" cy="13" r="4" />
  </svg>
);

// 7. Business & Professional Glyph
export const IconBusiness: React.FC<IconProps> = ({ size = 24, className = '', strokeWidth = 1.75, ...props }) => (
  <svg width={size} height={size} {...baseProps} strokeWidth={strokeWidth} className={className} {...props}>
    <rect x="2" y="7" width="20" height="14" rx="2" />
    <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
    <path d="M12 12v2" />
  </svg>
);

// 8. Personal Help Glyph
export const IconPersonalHelp: React.FC<IconProps> = ({ size = 24, className = '', strokeWidth = 1.75, ...props }) => (
  <svg width={size} height={size} {...baseProps} strokeWidth={strokeWidth} className={className} {...props}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="10" cy="7" r="4" />
    <path d="M19 11l2 2-3 3" />
  </svg>
);

// 9. Repair & Maintenance Glyph
export const IconRepair: React.FC<IconProps> = ({ size = 24, className = '', strokeWidth = 1.75, ...props }) => (
  <svg width={size} height={size} {...baseProps} strokeWidth={strokeWidth} className={className} {...props}>
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
  </svg>
);

// 10. Marketing & Digital Glyph
export const IconMarketing: React.FC<IconProps> = ({ size = 24, className = '', strokeWidth = 1.75, ...props }) => (
  <svg width={size} height={size} {...baseProps} strokeWidth={strokeWidth} className={className} {...props}>
    <path d="M3 3v18h18" />
    <path d="M18.5 8.5L13.5 13.5L9.5 9.5L4.5 14.5" />
    <path d="M14 8.5h4.5V13" />
  </svg>
);

// ==========================================
// CORE UI ICONS (Matching 1.75px Marker Stroke)
// ==========================================

export const IconPin: React.FC<IconProps> = ({ size = 24, className = '', strokeWidth = 1.75, ...props }) => (
  <svg width={size} height={size} {...baseProps} strokeWidth={strokeWidth} className={className} {...props}>
    <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7z" />
    <circle cx="12" cy="9" r="2.5" fill="currentColor" />
  </svg>
);

export const IconClock: React.FC<IconProps> = ({ size = 24, className = '', strokeWidth = 1.75, ...props }) => (
  <svg width={size} height={size} {...baseProps} strokeWidth={strokeWidth} className={className} {...props}>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 6v6l4 2" />
  </svg>
);

export const IconRupee: React.FC<IconProps> = ({ size = 24, className = '', strokeWidth = 1.75, ...props }) => (
  <svg width={size} height={size} {...baseProps} strokeWidth={strokeWidth} className={className} {...props}>
    <path d="M6 3h12" />
    <path d="M6 8h12" />
    <path d="M6 13l6 8" />
    <path d="M6 13h4a4 4 0 0 0 0-8" />
  </svg>
);

export const IconRank: React.FC<IconProps> = ({ size = 24, className = '', strokeWidth = 1.75, ...props }) => (
  <svg width={size} height={size} {...baseProps} strokeWidth={strokeWidth} className={className} {...props}>
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
);

export const IconCheck: React.FC<IconProps> = ({ size = 24, className = '', strokeWidth = 1.75, ...props }) => (
  <svg width={size} height={size} {...baseProps} strokeWidth={strokeWidth} className={className} {...props}>
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

export const IconWarning: React.FC<IconProps> = ({ size = 24, className = '', strokeWidth = 1.75, ...props }) => (
  <svg width={size} height={size} {...baseProps} strokeWidth={strokeWidth} className={className} {...props}>
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

export const IconBell: React.FC<IconProps> = ({ size = 24, className = '', strokeWidth = 1.75, ...props }) => (
  <svg width={size} height={size} {...baseProps} strokeWidth={strokeWidth} className={className} {...props}>
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </svg>
);

export const CategoryIconMap: Record<string, React.FC<IconProps>> = {
  'Home Services': IconHomeServices,
  'Education & Tutoring': IconTutoring,
  'Delivery & Logistics': IconDelivery,
  'Technology & IT': IconTech,
  'Design & Creative': IconDesign,
  'Events & Photography': IconEvents,
  'Business & Professional': IconBusiness,
  'Personal Assistance': IconPersonalHelp,
  'Repair & Maintenance': IconRepair,
  'Marketing & Digital': IconMarketing,
};

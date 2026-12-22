import React from 'react';
import Svg, { Circle, Line, Path, Polygon, Rect } from 'react-native-svg';

interface IconProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export const IconSettings: React.FC<IconProps> = ({
  size = 18,
  color = '#F8FAFC',
  strokeWidth = 2,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="3.2" stroke={color} strokeWidth={strokeWidth} />
    <Path
      d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const IconBook: React.FC<IconProps> = ({
  size = 18,
  color = '#F8FAFC',
  strokeWidth = 2,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v17H6.5A2.5 2.5 0 0 0 4 22V5.5Z"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
    />
    <Path
      d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v17h5.5A2.5 2.5 0 0 1 20 22V5.5Z"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
    />
  </Svg>
);

export const IconArrowLeft: React.FC<IconProps> = ({
  size = 18,
  color = '#F8FAFC',
  strokeWidth = 2.2,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M19 12H5M11 6l-6 6 6 6"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const IconUndo: React.FC<IconProps> = ({
  size = 18,
  color = '#F8FAFC',
  strokeWidth = 2.1,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M9 14L4 9l5-5"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const IconRestart: React.FC<IconProps> = ({
  size = 18,
  color = '#F8FAFC',
  strokeWidth = 2.1,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M20 12a8 8 0 1 1-2.34-5.66L20 8.5"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M20 4v4.5h-4.5"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const IconClose: React.FC<IconProps> = ({
  size = 16,
  color = '#F8FAFC',
  strokeWidth = 2.4,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Line x1="6" y1="6" x2="18" y2="18" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <Line x1="18" y1="6" x2="6" y2="18" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
  </Svg>
);

export const IconMusic: React.FC<IconProps> = ({
  size = 18,
  color = '#F8FAFC',
  strokeWidth = 2,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M9 18V5l11-2v13"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Circle cx="6.5" cy="18" r="2.5" stroke={color} strokeWidth={strokeWidth} />
    <Circle cx="17.5" cy="16" r="2.5" stroke={color} strokeWidth={strokeWidth} />
  </Svg>
);

export const IconSound: React.FC<IconProps> = ({
  size = 18,
  color = '#F8FAFC',
  strokeWidth = 2,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Polygon
      points="11,5 6,9 2,9 2,15 6,15 11,19"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
    />
    <Path
      d="M15.5 8.5a5 5 0 0 1 0 7M18.8 5.5a9.2 9.2 0 0 1 0 13"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
  </Svg>
);

export const IconHaptics: React.FC<IconProps> = ({
  size = 18,
  color = '#F8FAFC',
  strokeWidth = 2,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="7.5" y="4" width="9" height="16" rx="2" stroke={color} strokeWidth={strokeWidth} />
    <Path d="M4 8v8M20 8v8" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
  </Svg>
);

export const IconWheel: React.FC<IconProps> = ({
  size = 18,
  color = '#F8FAFC',
  strokeWidth = 2,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth={strokeWidth} />
    <Circle cx="12" cy="12" r="2.3" stroke={color} strokeWidth={strokeWidth} />
    <Line x1="12" y1="3" x2="12" y2="9.7" stroke={color} strokeWidth={strokeWidth} />
    <Line x1="12" y1="14.3" x2="12" y2="21" stroke={color} strokeWidth={strokeWidth} />
    <Line x1="4.2" y1="7.5" x2="10" y2="10.8" stroke={color} strokeWidth={strokeWidth} />
    <Line x1="14" y1="13.2" x2="19.8" y2="16.5" stroke={color} strokeWidth={strokeWidth} />
    <Line x1="19.8" y1="7.5" x2="14" y2="10.8" stroke={color} strokeWidth={strokeWidth} />
    <Line x1="10" y1="13.2" x2="4.2" y2="16.5" stroke={color} strokeWidth={strokeWidth} />
  </Svg>
);

export const IconSparkles: React.FC<IconProps> = ({
  size = 18,
  color = '#F8FAFC',
  strokeWidth = 2,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
    />
    <Path
      d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z"
      fill={color}
    />
  </Svg>
);

export const IconUser: React.FC<IconProps> = ({
  size = 16,
  color = '#F8FAFC',
  strokeWidth = 2,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="8" r="4" stroke={color} strokeWidth={strokeWidth} />
    <Path
      d="M4.5 20a7.5 7.5 0 0 1 15 0"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
  </Svg>
);

export const IconBot: React.FC<IconProps> = ({
  size = 16,
  color = '#F8FAFC',
  strokeWidth = 2,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="4" y="8" width="16" height="11" rx="3" stroke={color} strokeWidth={strokeWidth} />
    <Line x1="12" y1="4" x2="12" y2="8" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <Circle cx="12" cy="3.2" r="1.2" fill={color} />
    <Circle cx="9.2" cy="13.5" r="1.4" fill={color} />
    <Circle cx="14.8" cy="13.5" r="1.4" fill={color} />
  </Svg>
);

export const IconTabletop: React.FC<IconProps> = ({
  size = 16,
  color = '#F8FAFC',
  strokeWidth = 2,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="5" y="5" width="14" height="14" rx="2.5" stroke={color} strokeWidth={strokeWidth} />
    <Line x1="12" y1="2" x2="12" y2="5" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <Line x1="12" y1="19" x2="12" y2="22" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <Line x1="2" y1="12" x2="5" y2="12" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <Line x1="19" y1="12" x2="22" y2="12" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
  </Svg>
);

export const IconPlay: React.FC<IconProps> = ({
  size = 18,
  color = '#0B0F1A',
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Polygon points="6,4 20,12 6,20" fill={color} />
  </Svg>
);

export const IconGlobe: React.FC<IconProps> = ({
  size = 18,
  color = '#F8FAFC',
  strokeWidth = 2,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth={strokeWidth} />
    <Path d="M3 12h18" stroke={color} strokeWidth={strokeWidth} />
    <Path
      d="M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18"
      stroke={color}
      strokeWidth={strokeWidth}
    />
  </Svg>
);

export const IconPalette: React.FC<IconProps> = ({
  size = 18,
  color = '#F8FAFC',
  strokeWidth = 2,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 3a9 9 0 1 0 0 18h1.5a2.5 2.5 0 0 0 0-5H13a1.5 1.5 0 0 1 0-3h4a4 4 0 0 0 4-4c0-3.3-4-6-9-6Z"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
    />
    <Circle cx="7.5" cy="11" r="1.2" fill={color} />
    <Circle cx="10.5" cy="7.5" r="1.2" fill={color} />
    <Circle cx="15" cy="8" r="1.2" fill={color} />
  </Svg>
);

export const IconRotate: React.FC<IconProps> = ({
  size = 14,
  color = '#121211',
  strokeWidth = 2.4,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M21 12a9 9 0 1 1-3.2-6.9L21 8"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M21 3v5h-5"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const IconArrowRight: React.FC<IconProps> = ({
  size = 16,
  color = '#F8FAFC',
  strokeWidth = 2.2,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M5 12h14M13 6l6 6-6 6"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const IconEdit: React.FC<IconProps> = ({
  size = 14,
  color = '#94A3B8',
  strokeWidth = 2,
}) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5Z"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

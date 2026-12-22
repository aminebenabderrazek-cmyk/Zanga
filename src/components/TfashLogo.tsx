import React from 'react';
import Svg, { G, Path } from 'react-native-svg';

interface TfashLogoProps {
  height?: number;
  monochromeColor?: string;
  inkColor?: string;
}

/**
 * Exact official Tfash vector logotype from https://tfash.tn/assets/logotype.svg.
 * Supports dark-mode white ink + orange 'h' (just like the black Tfash Edition 01 tote bag!)
 */
export const TfashLogo: React.FC<TfashLogoProps> = ({
  height = 24,
  monochromeColor,
  inkColor,
}) => {
  const aspectRatio = 2060 / 715;
  const width = Math.round(height * aspectRatio);
  const ink = monochromeColor ?? inkColor ?? '#121211';
  const accent = monochromeColor ?? '#FF7911';

  return (
    <Svg width={width} height={height} viewBox="0 0 2060 715">
      <G transform="translate(60 60)">
        <G transform="translate(0 0)">
          <Path
            fill="none"
            stroke={ink}
            strokeWidth={81}
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M40.5 82.5 L359.5 82.5"
          />
          <Path
            fill="none"
            stroke={ink}
            strokeWidth={81}
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M200.0 82.5 L200.0 554.5"
          />
        </G>
        <G transform="translate(410 0)">
          <Path
            fill="none"
            stroke={ink}
            strokeWidth={81}
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M140.0 554.5 L140.0 145.5"
          />
          <Path
            fill="none"
            stroke={ink}
            strokeWidth={81}
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M140.0 145.5 A120.0 105.0 0 0 1 260.0 40.5"
          />
          <Path
            fill="none"
            stroke={ink}
            strokeWidth={81}
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M45.0 248.5 L245.0 248.5"
          />
        </G>
        <G transform="translate(765 0)">
          <Path
            fill="none"
            stroke={ink}
            strokeWidth={81}
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M40.5 401.5 A153.0 153.0 0 1 1 346.5 401.5 A153.0 153.0 0 1 1 40.5 401.5"
          />
          <Path
            fill="none"
            stroke={ink}
            strokeWidth={81}
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M346.5 248.5 L346.5 554.5"
          />
        </G>
        <G transform="translate(1202 0)">
          <Path
            fill="none"
            stroke={ink}
            strokeWidth={81}
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M265.4 292.7 A118.0 76.5 0 1 0 158.5 401.5 A118.0 76.5 0 1 1 51.6 510.3"
          />
        </G>
        <G transform="translate(1569 0)">
          <Path
            fill="none"
            stroke={ink}
            strokeWidth={81}
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M40.5 348.5 A145.0 100.0 0 0 1 330.5 348.5 L330.5 554.5"
          />
          <Path
            fill="none"
            stroke={accent}
            strokeWidth={81}
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M40.5 40.5 L40.5 554.5"
          />
        </G>
      </G>
    </Svg>
  );
};

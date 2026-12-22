import React from 'react';
import { View } from 'react-native';
import Svg, {
  Circle,
  Ellipse,
  Path,
  Polygon,
} from 'react-native-svg';
import { PLAYER_PALETTES, PlayerColorId } from '../engine/types';

export type CatMood = 'normal' | 'happy' | 'sad';

interface CatPawnProps {
  colorId: PlayerColorId;
  size: number;
  active?: boolean;
  mood?: CatMood;
}

/**
 * Official Tfash ZANGA seated cat silhouette faithfully matching
 * https://tfash.tn/assets/products/zanga-logo.png:
 * - Flat iconic sculptural silhouette with upright rounded-tip ears,
 *   gently curved cheeks, tapered waist, wide seated base & right-side curled tail nub.
 * - Clean minimal aesthetic on the board, plus expressive celebration ('happy')
 *   and disappointed ('sad') variations for end-of-game modals!
 */
export const CatPawn: React.FC<CatPawnProps> = ({
  colorId,
  size,
  active = false,
  mood = 'normal',
}) => {
  const palette = PLAYER_PALETTES[colorId];

  // Exact silhouette traced closely from tfash.tn/assets/products/zanga-logo.png
  const officialSilhouettePath =
    'M 21.5 55.5 ' +
    'C 17.5 51.8 16.4 45.8 18.8 39.2 ' +
    'C 20.5 34.4 20.7 30.8 21.2 26.8 ' +
    'C 18.5 23.8 17.4 21.2 17.9 17.4 ' +
    'L 19.6 6.8 ' +
    'C 20.0 4.6 21.4 4.3 22.8 5.6 ' +
    'L 27.1 9.5 ' +
    'C 28.1 10.3 29.4 10.4 30.7 10.2 ' +
    'C 32.0 10.1 33.4 10.4 34.6 10.2 ' +
    'C 35.8 10.0 36.8 9.6 37.7 8.8 ' +
    'L 41.9 5.4 ' +
    'C 43.2 4.3 44.5 4.7 44.9 6.8 ' +
    'L 46.6 17.4 ' +
    'C 47.1 21.2 45.9 23.8 43.3 26.8 ' +
    'C 43.8 30.8 44.0 34.4 45.7 39.2 ' +
    'C 47.1 43.0 47.4 45.8 47.1 48.2 ' +
    'C 50.8 48.8 52.8 51.2 51.6 53.7 ' +
    'C 50.7 55.3 48.4 55.7 45.2 55.7 ' +
    'L 23.2 55.7 ' +
    'C 22.4 55.7 21.9 55.6 21.5 55.5 Z';

  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Svg width={size} height={size} viewBox="0 0 64 64">
        {/* Active turn halo ring */}
        {active && (
          <Circle
            cx="32"
            cy="33"
            r="28.5"
            fill="none"
            stroke={palette.main}
            strokeWidth="2.8"
            strokeOpacity="0.45"
          />
        )}

        {/* Crisp ground contact shadow */}
        <Ellipse cx="33" cy="57.2" rx="17" ry="4" fill="#121211" opacity="0.2" />

        {/* Golden Mini Crown for Winner Celebration */}
        {mood === 'happy' && (
          <Polygon
            points="25.5,11 27.5,3 32,7.5 36.5,3 38.5,11"
            fill="#FFD43B"
            stroke="#BF981A"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        )}

        {/* Official ZANGA Cat Silhouette (identical upright ears across all moods!) */}
        <Path
          d={officialSilhouettePath}
          fill={palette.main}
          stroke={palette.dark}
          strokeWidth="1.2"
          strokeLinejoin="round"
        />

        {/* Subtle minimalist face ONLY for Victory ('happy') or Defeat ('sad') moods */}
        {mood === 'happy' && (
          <>
            <Path
              d="M24.2 19.8 Q27 16.4 29.8 19.8"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <Path
              d="M34.6 19.8 Q37.4 16.4 40.2 19.8"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <Path
              d="M28.8 23.4 Q30.5 25.8 32.2 23.8 Q33.9 25.8 35.6 23.4"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </>
        )}

        {mood === 'sad' && (
          <>
            <Path
              d="M23.8 18.2 L29.0 16.6"
              stroke="#FFFFFF"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
            <Path
              d="M40.6 18.2 L35.4 16.6"
              stroke="#FFFFFF"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
            <Circle cx="26.8" cy="21.0" r="1.9" fill="#FFFFFF" />
            <Circle cx="37.6" cy="21.0" r="1.9" fill="#FFFFFF" />
            <Path
              d="M39.8 23.2 C41.4 25.4 41.4 27.2 39.8 27.2 C38.2 27.2 38.2 25.4 39.8 23.2 Z"
              fill="#8CD4E8"
              stroke="#2F8CA8"
              strokeWidth="0.7"
            />
            <Path
              d="M29.0 26.8 Q32.2 24.0 35.4 26.8"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </>
        )}
      </Svg>
    </View>
  );
};

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { PLAYER_PALETTES, PlayerColorId } from '../engine/types';
import { AppTheme, CYBER_THEME } from '../theme/tfashTheme';

interface WallRackProps {
  colorId: PlayerColorId;
  wallsLeft: number;
  maxWalls: number;
  compact?: boolean;
  theme?: AppTheme;
}

/**
 * Miniature Edition 01 charcoal tray holding vivid player-colored walls.
 * Empty slots stay completely transparent (zero trace).
 */
export const WallRack: React.FC<WallRackProps> = ({
  colorId,
  wallsLeft,
  maxWalls,
  compact = false,
  theme = CYBER_THEME,
}) => {
  const palette = PLAYER_PALETTES[colorId] ?? PLAYER_PALETTES.coral;
  const trayCount = maxWalls > 5 ? 2 : 1;
  const slotsPerTray = 5;

  const trays = Array.from({ length: trayCount }, (_, trayIndex) => {
    const startWall = trayIndex * slotsPerTray;
    return Math.max(0, Math.min(slotsPerTray, wallsLeft - startWall));
  });

  return (
    <View style={styles.row}>
      {trays.map((filledCount, tIdx) => (
        <View
          key={tIdx}
          style={[
            styles.tray,
            compact && styles.trayCompact,
            {
              backgroundColor: theme.boardFrame,
              borderColor: `${palette.main}80`,
            },
          ]}
        >
          {Array.from({ length: slotsPerTray }, (_, sIdx) => {
            const hasWall = sIdx < filledCount;
            return (
              <View
                key={sIdx}
                style={[
                  styles.slot,
                  compact && styles.slotCompact,
                  {
                    backgroundColor: hasWall ? palette.main : 'transparent',
                    borderTopColor: hasWall ? palette.light : 'transparent',
                  },
                ]}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 4,
    alignItems: 'center',
  },
  tray: {
    padding: 3,
    borderRadius: 5,
    borderWidth: 1,
    gap: 2,
    width: 34,
  },
  trayCompact: {
    width: 26,
    padding: 2,
    gap: 1.5,
  },
  slot: {
    height: 4,
    borderRadius: 1.5,
    borderTopWidth: 1,
  },
  slotCompact: {
    height: 3,
  },
});

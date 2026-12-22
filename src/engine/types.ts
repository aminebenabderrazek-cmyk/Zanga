export const BOARD_SIZE = 9;
export const WALL_GRID_SIZE = BOARD_SIZE - 1; // 8x8 wall intersections
export const TOTAL_WALLS = 20;
export const CENTER_POS: Position = { row: 4, col: 4 };

export type Orientation = 'H' | 'V';
export type PlayerColorId = 'coral' | 'turquoise' | 'orange' | 'yellow';
export type GoalEdge = 'top' | 'bottom' | 'left' | 'right' | 'center';
export type GoalMode = 'opposite' | 'center';
export type GameMode = 'ai' | 'local';
export type AIDifficulty = 'easy' | 'medium' | 'hard';
export type PlayerCount = 2 | 4;

export interface Position {
  row: number;
  col: number;
}

export interface Wall {
  row: number; // 0..7
  col: number; // 0..7
  orientation: Orientation;
  ownerIndex: number;
}

export interface SeatConfig {
  isAI: boolean;
  colorId: PlayerColorId;
  name?: string;
}

export interface PlayerState {
  index: number;
  colorId: PlayerColorId;
  name?: string;
  position: Position;
  goalEdge: GoalEdge;
  wallsLeft: number;
  maxWalls: number;
  isAI: boolean;
}

export type GameMove =
  | {
      type: 'move';
      playerIndex: number;
      to: Position;
    }
  | {
      type: 'wall';
      playerIndex: number;
      wall: Omit<Wall, 'ownerIndex'>;
    };

export interface WallValidationResult {
  valid: boolean;
  reason?: 'no_walls' | 'out_of_bounds' | 'overlap' | 'blocks_path';
  blockedPlayerIndex?: number;
}

export interface GameState {
  mode: GameMode;
  goalMode: GoalMode;
  difficulty: AIDifficulty;
  playerCount: PlayerCount;
  players: PlayerState[];
  walls: Wall[];
  currentPlayerIndex: number;
  winnerIndex: number | null;
  turnCount: number;
  lastMove: GameMove | null;
}

export interface PlayerPalette {
  id: PlayerColorId;
  main: string;
  light: string;
  dark: string;
  rackBg: string;
  rackSlot: string;
  badgeText: string;
}

/** Exact 4 official Zanga cat colors sampled directly from tfash.tn/assets/products/zanga-logo.png */
export const PLAYER_PALETTES: Record<PlayerColorId, PlayerPalette> = {
  coral: {
    id: 'coral',
    main: '#E32535',
    light: '#F4626F',
    dark: '#A81523',
    rackBg: '#E32535',
    rackSlot: '#FAD0D4',
    badgeText: '#FFFFFF',
  },
  turquoise: {
    id: 'turquoise',
    main: '#5BBBD7',
    light: '#8CD4E8',
    dark: '#2F8CA8',
    rackBg: '#5BBBD7',
    rackSlot: '#D4EEF6',
    badgeText: '#FFFFFF',
  },
  orange: {
    id: 'orange',
    main: '#FA9229',
    light: '#FDB568',
    dark: '#C96B0B',
    rackBg: '#FA9229',
    rackSlot: '#FDE4C8',
    badgeText: '#121211',
  },
  yellow: {
    id: 'yellow',
    main: '#F2C944',
    light: '#F8DE82',
    dark: '#BF981A',
    rackBg: '#F2C944',
    rackSlot: '#FCF1CB',
    badgeText: '#121211',
  },
};

/** Official Tfash palette (--paper #FCFBF8, --plate #F4F1EA, --ink #121211, --orange #FF7911) + physical 3D board */
export const BOARD_COLORS = {
  appBg: '#FCFBF8',
  cardBg: '#FFFFFF',
  plate: '#F4F1EA',
  rule: '#D3CEC4',
  accent: '#FF7911',
  accentDark: '#D96104',
  frame: '#A87256',
  frameHighlight: '#C08A6C',
  frameShadow: '#7E4E38',
  groove: '#C6967A',
  tile: '#F4F1EA',
  tileHighlight: '#FCFBF8',
  tileShadow: '#D7CEC0',
  wall: '#1E1A17',
  wallTop: '#4A423C',
  wallBottom: '#121211',
  wallRim: '#FCFBF8',
  emboss: '#F4F1EA',
  textPrimary: '#121211',
  textSecondary: '#6E6B64',
  success: '#1FB260',
  danger: '#B3261E',
};

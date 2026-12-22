import {
  AIDifficulty,
  BOARD_SIZE,
  CENTER_POS,
  GameMode,
  GameMove,
  GameState,
  GoalEdge,
  GoalMode,
  Orientation,
  PlayerColorId,
  PlayerCount,
  PlayerState,
  Position,
  SeatConfig,
  TOTAL_WALLS,
  WALL_GRID_SIZE,
  Wall,
  WallValidationResult,
} from './types';

export function createInitialGameState(options: {
  mode: GameMode;
  playerCount: PlayerCount;
  goalMode?: GoalMode;
  difficulty?: AIDifficulty;
  startingPlayerIndex?: number;
  custom2PColors?: [PlayerColorId, PlayerColorId];
  seats?: SeatConfig[];
}): GameState {
  const {
    mode,
    playerCount,
    goalMode = 'opposite',
    difficulty = 'medium',
    startingPlayerIndex = 0,
    custom2PColors = ['coral', 'turquoise'],
    seats,
  } = options;
  const wallsPerPlayer = TOTAL_WALLS / playerCount; // 10 for 2P, 5 for 4P

  const p1Color: PlayerColorId = custom2PColors?.[0] ?? 'coral';
  const p2Color: PlayerColorId = custom2PColors?.[1] ?? 'turquoise';

  const layout2P: Array<{
    position: Position;
    goalEdge: GoalEdge;
    defaultColor: PlayerColorId;
    defaultAI: boolean;
  }> = [
    { position: { row: 8, col: 4 }, goalEdge: 'top', defaultColor: p1Color, defaultAI: false },
    { position: { row: 0, col: 4 }, goalEdge: 'bottom', defaultColor: p2Color, defaultAI: mode === 'ai' },
  ];

  const layout4P: Array<{
    position: Position;
    goalEdge: GoalEdge;
    defaultColor: PlayerColorId;
    defaultAI: boolean;
  }> = [
    { position: { row: 8, col: 4 }, goalEdge: 'top', defaultColor: 'coral', defaultAI: false },
    { position: { row: 4, col: 0 }, goalEdge: 'right', defaultColor: 'orange', defaultAI: mode === 'ai' },
    { position: { row: 0, col: 4 }, goalEdge: 'bottom', defaultColor: 'turquoise', defaultAI: mode === 'ai' },
    { position: { row: 4, col: 8 }, goalEdge: 'left', defaultColor: 'yellow', defaultAI: mode === 'ai' },
  ];

  const baseLayout = playerCount === 2 ? layout2P : layout4P;

  const players: PlayerState[] = baseLayout.map((slot, idx) => {
    const custom = seats && seats[idx];
    return {
      index: idx,
      colorId: custom?.colorId ?? slot.defaultColor,
      name: custom?.name?.trim() || undefined,
      position: { ...slot.position },
      goalEdge: goalMode === 'center' ? 'center' : slot.goalEdge,
      wallsLeft: wallsPerPlayer,
      maxWalls: wallsPerPlayer,
      isAI: custom ? custom.isAI : slot.defaultAI,
    };
  });

  const safeStart =
    startingPlayerIndex >= 0 && startingPlayerIndex < players.length
      ? startingPlayerIndex
      : 0;

  return {
    mode,
    goalMode,
    difficulty,
    playerCount,
    players,
    walls: [],
    currentPlayerIndex: safeStart,
    winnerIndex: null,
    turnCount: 0,
    lastMove: null,
  };
}

export function isInBoard(row: number, col: number): boolean {
  return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;
}

export function isGoalPosition(pos: Position, goalEdge: GoalEdge): boolean {
  switch (goalEdge) {
    case 'top':
      return pos.row === 0;
    case 'bottom':
      return pos.row === BOARD_SIZE - 1;
    case 'left':
      return pos.col === 0;
    case 'right':
      return pos.col === BOARD_SIZE - 1;
    case 'center':
      return pos.row === CENTER_POS.row && pos.col === CENTER_POS.col;
  }
}

/** Fast lookup sets for O(1) wall checks during pathfinding and AI search */
export interface WallIndex {
  h: Uint8Array; // 8x8 flat grid: 1 if H wall at (r, c)
  v: Uint8Array; // 8x8 flat grid: 1 if V wall at (r, c)
}

export function buildWallIndex(walls: readonly Wall[]): WallIndex {
  const h = new Uint8Array(WALL_GRID_SIZE * WALL_GRID_SIZE);
  const v = new Uint8Array(WALL_GRID_SIZE * WALL_GRID_SIZE);
  for (let i = 0; i < walls.length; i++) {
    const w = walls[i];
    const idx = w.row * WALL_GRID_SIZE + w.col;
    if (w.orientation === 'H') {
      h[idx] = 1;
    } else {
      v[idx] = 1;
    }
  }
  return { h, v };
}

function hasH(index: WallIndex, row: number, col: number): boolean {
  if (row < 0 || row >= WALL_GRID_SIZE || col < 0 || col >= WALL_GRID_SIZE) {
    return false;
  }
  return index.h[row * WALL_GRID_SIZE + col] === 1;
}

function hasV(index: WallIndex, row: number, col: number): boolean {
  if (row < 0 || row >= WALL_GRID_SIZE || col < 0 || col >= WALL_GRID_SIZE) {
    return false;
  }
  return index.v[row * WALL_GRID_SIZE + col] === 1;
}

/** Checks if a wall sits directly between two orthogonally adjacent cells */
export function isBlockedBetween(
  wallIndex: WallIndex,
  r1: number,
  c1: number,
  r2: number,
  c2: number
): boolean {
  if (r2 === r1 + 1 && c2 === c1) {
    // Moving down: check horizontal groove below r1
    return hasH(wallIndex, r1, c1) || hasH(wallIndex, r1, c1 - 1);
  }
  if (r2 === r1 - 1 && c2 === c1) {
    // Moving up: check horizontal groove below r2
    return hasH(wallIndex, r2, c1) || hasH(wallIndex, r2, c1 - 1);
  }
  if (c2 === c1 + 1 && r2 === r1) {
    // Moving right: check vertical groove right of c1
    return hasV(wallIndex, r1, c1) || hasV(wallIndex, r1 - 1, c1);
  }
  if (c2 === c1 - 1 && r2 === r1) {
    // Moving left: check vertical groove right of c2
    return hasV(wallIndex, r1, c2) || hasV(wallIndex, r1 - 1, c2);
  }
  return true;
}

function isCellOccupied(
  players: readonly PlayerState[],
  row: number,
  col: number,
  ignorePlayerIndex?: number
): boolean {
  for (let i = 0; i < players.length; i++) {
    if (i === ignorePlayerIndex) continue;
    const p = players[i].position;
    if (p.row === row && p.col === col) return true;
  }
  return false;
}

const DIRECTIONS: readonly [number, number][] = [
  [-1, 0], // up
  [1, 0], // down
  [0, -1], // left
  [0, 1], // right
];

/**
 * Returns all valid destination cells for the specified player,
 * implementing official Zanga / Quoridor rules including straight jumps
 * and diagonal side-step jumps (for both 2-player and 4-player games).
 */
export function getValidPawnMoves(
  state: GameState,
  playerIndex: number = state.currentPlayerIndex,
  precomputedWalls?: WallIndex
): Position[] {
  const player = state.players[playerIndex];
  const wallIndex = precomputedWalls ?? buildWallIndex(state.walls);
  const { row, col } = player.position;
  const results: Position[] = [];
  const seen = new Set<number>();

  const addMove = (r: number, c: number) => {
    const key = r * BOARD_SIZE + c;
    if (!seen.has(key)) {
      seen.add(key);
      results.push({ row: r, col: c });
    }
  };

  for (const [dr, dc] of DIRECTIONS) {
    const nr = row + dr;
    const nc = col + dc;

    if (!isInBoard(nr, nc)) continue;
    if (isBlockedBetween(wallIndex, row, col, nr, nc)) continue;

    if (!isCellOccupied(state.players, nr, nc, playerIndex)) {
      addMove(nr, nc);
      continue;
    }

    // Neighbor cell is occupied by another cat: try straight jump first
    const jr = nr + dr;
    const jc = nc + dc;
    const canJumpStraight =
      isInBoard(jr, jc) &&
      !isBlockedBetween(wallIndex, nr, nc, jr, jc) &&
      !isCellOccupied(state.players, jr, jc, playerIndex);

    if (canJumpStraight) {
      addMove(jr, jc);
    } else {
      // Straight jump blocked (wall, board edge, or 3rd cat) -> diagonal side-steps allowed
      const sideDirs: [number, number][] =
        dr !== 0
          ? [
              [0, -1],
              [0, 1],
            ]
          : [
              [-1, 0],
              [1, 0],
            ];

      for (const [sdr, sdc] of sideDirs) {
        const sr = nr + sdr;
        const sc = nc + sdc;
        if (
          isInBoard(sr, sc) &&
          !isBlockedBetween(wallIndex, nr, nc, sr, sc) &&
          !isCellOccupied(state.players, sr, sc, playerIndex)
        ) {
          addMove(sr, sc);
        }
      }
    }
  }

  return results;
}

/**
 * Computes shortest path distance (BFS) from a position to the target edge,
 * considering only walls (official rule: other pawns do not count as permanent barriers).
 */
export function getShortestPathDistance(
  wallIndex: WallIndex,
  start: Position,
  goalEdge: GoalEdge
): number {
  if (isGoalPosition(start, goalEdge)) return 0;

  const visited = new Uint8Array(BOARD_SIZE * BOARD_SIZE);
  const queueR = new Int8Array(BOARD_SIZE * BOARD_SIZE);
  const queueC = new Int8Array(BOARD_SIZE * BOARD_SIZE);
  const queueD = new Int8Array(BOARD_SIZE * BOARD_SIZE);

  let head = 0;
  let tail = 0;

  visited[start.row * BOARD_SIZE + start.col] = 1;
  queueR[tail] = start.row;
  queueC[tail] = start.col;
  queueD[tail] = 0;
  tail++;

  while (head < tail) {
    const r = queueR[head];
    const c = queueC[head];
    const d = queueD[head];
    head++;

    for (let i = 0; i < 4; i++) {
      const nr = r + DIRECTIONS[i][0];
      const nc = c + DIRECTIONS[i][1];
      if (nr < 0 || nr >= BOARD_SIZE || nc < 0 || nc >= BOARD_SIZE) continue;

      const idx = nr * BOARD_SIZE + nc;
      if (visited[idx]) continue;
      if (isBlockedBetween(wallIndex, r, c, nr, nc)) continue;

      if (
        (goalEdge === 'top' && nr === 0) ||
        (goalEdge === 'bottom' && nr === BOARD_SIZE - 1) ||
        (goalEdge === 'left' && nc === 0) ||
        (goalEdge === 'right' && nc === BOARD_SIZE - 1) ||
        (goalEdge === 'center' && nr === CENTER_POS.row && nc === CENTER_POS.col)
      ) {
        return d + 1;
      }

      visited[idx] = 1;
      queueR[tail] = nr;
      queueC[tail] = nc;
      queueD[tail] = d + 1;
      tail++;
    }
  }

  return Infinity;
}

/** Returns the actual shortest path cells (from start to goal cell) for AI & hints */
export function getShortestPath(
  wallIndex: WallIndex,
  start: Position,
  goalEdge: GoalEdge
): Position[] | null {
  if (isGoalPosition(start, goalEdge)) return [start];

  const total = BOARD_SIZE * BOARD_SIZE;
  const visited = new Uint8Array(total);
  const parent = new Int16Array(total).fill(-1);
  const queue = new Int16Array(total);

  let head = 0;
  let tail = 0;
  const startIdx = start.row * BOARD_SIZE + start.col;
  visited[startIdx] = 1;
  queue[tail++] = startIdx;

  while (head < tail) {
    const curIdx = queue[head++];
    const r = Math.floor(curIdx / BOARD_SIZE);
    const c = curIdx % BOARD_SIZE;

    for (let i = 0; i < 4; i++) {
      const nr = r + DIRECTIONS[i][0];
      const nc = c + DIRECTIONS[i][1];
      if (nr < 0 || nr >= BOARD_SIZE || nc < 0 || nc >= BOARD_SIZE) continue;

      const nextIdx = nr * BOARD_SIZE + nc;
      if (visited[nextIdx]) continue;
      if (isBlockedBetween(wallIndex, r, c, nr, nc)) continue;

      visited[nextIdx] = 1;
      parent[nextIdx] = curIdx;

      if (
        (goalEdge === 'top' && nr === 0) ||
        (goalEdge === 'bottom' && nr === BOARD_SIZE - 1) ||
        (goalEdge === 'left' && nc === 0) ||
        (goalEdge === 'right' && nc === BOARD_SIZE - 1) ||
        (goalEdge === 'center' && nr === CENTER_POS.row && nc === CENTER_POS.col)
      ) {
        const path: Position[] = [];
        let trace = nextIdx;
        while (trace !== -1) {
          path.push({
            row: Math.floor(trace / BOARD_SIZE),
            col: trace % BOARD_SIZE,
          });
          trace = parent[trace];
        }
        path.reverse();
        return path;
      }

      queue[tail++] = nextIdx;
    }
  }

  return null;
}

/** Checks purely geometric wall conflicts (without BFS) */
export function hasWallOverlap(
  wallIndex: WallIndex,
  row: number,
  col: number,
  orientation: Orientation
): boolean {
  // Same intersection (duplicate or crossing H/V)
  if (hasH(wallIndex, row, col) || hasV(wallIndex, row, col)) {
    return true;
  }
  if (orientation === 'H') {
    return hasH(wallIndex, row, col - 1) || hasH(wallIndex, row, col + 1);
  }
  return hasV(wallIndex, row - 1, col) || hasV(wallIndex, row + 1, col);
}

/**
 * Full wall placement validation:
 * 1. Player has remaining walls
 * 2. Coordinates in bounds [0..7]
 * 3. No overlap or crossing
 * 4. Every player still has a path to their goal edge (Golden Rule of Zanga)
 */
export function validateWallPlacement(
  state: GameState,
  row: number,
  col: number,
  orientation: Orientation,
  playerIndex: number = state.currentPlayerIndex,
  precomputedWalls?: WallIndex
): WallValidationResult {
  const player = state.players[playerIndex];
  if (!player || player.wallsLeft <= 0) {
    return { valid: false, reason: 'no_walls' };
  }

  if (row < 0 || row >= WALL_GRID_SIZE || col < 0 || col >= WALL_GRID_SIZE) {
    return { valid: false, reason: 'out_of_bounds' };
  }

  const wallIndex = precomputedWalls ?? buildWallIndex(state.walls);
  if (hasWallOverlap(wallIndex, row, col, orientation)) {
    return { valid: false, reason: 'overlap' };
  }

  // Temporarily add wall to wallIndex and check all players' reachability
  const idx = row * WALL_GRID_SIZE + col;
  const targetArr = orientation === 'H' ? wallIndex.h : wallIndex.v;
  targetArr[idx] = 1;

  let blockedPlayerIndex: number | undefined;
  for (let i = 0; i < state.players.length; i++) {
    const p = state.players[i];
    const dist = getShortestPathDistance(wallIndex, p.position, p.goalEdge);
    if (!Number.isFinite(dist)) {
      blockedPlayerIndex = i;
      break;
    }
  }

  // Restore mutation if precomputedWalls was passed in
  targetArr[idx] = 0;

  if (blockedPlayerIndex !== undefined) {
    return { valid: false, reason: 'blocks_path', blockedPlayerIndex };
  }

  return { valid: true };
}

/** Applies a validated pawn move and returns the next immutable GameState */
export function applyPawnMove(state: GameState, to: Position): GameState | null {
  if (state.winnerIndex !== null) return null;

  const validMoves = getValidPawnMoves(state, state.currentPlayerIndex);
  const isLegal = validMoves.some((m) => m.row === to.row && m.col === to.col);
  if (!isLegal) return null;

  const playerIndex = state.currentPlayerIndex;
  const nextPlayers = state.players.map((p, idx) =>
    idx === playerIndex ? { ...p, position: { row: to.row, col: to.col } } : p
  );

  const movedPlayer = nextPlayers[playerIndex];
  const won = isGoalPosition(movedPlayer.position, movedPlayer.goalEdge);
  const move: GameMove = {
    type: 'move',
    playerIndex,
    to: { row: to.row, col: to.col },
  };

  return {
    ...state,
    players: nextPlayers,
    currentPlayerIndex: won
      ? playerIndex
      : (playerIndex + 1) % state.players.length,
    winnerIndex: won ? playerIndex : null,
    turnCount: state.turnCount + 1,
    lastMove: move,
  };
}

/** Applies a validated wall placement and returns the next immutable GameState */
export function applyWallPlacement(
  state: GameState,
  row: number,
  col: number,
  orientation: Orientation
): GameState | null {
  if (state.winnerIndex !== null) return null;

  const validation = validateWallPlacement(
    state,
    row,
    col,
    orientation,
    state.currentPlayerIndex
  );
  if (!validation.valid) return null;

  const playerIndex = state.currentPlayerIndex;
  const newWall: Wall = {
    row,
    col,
    orientation,
    ownerIndex: playerIndex,
  };

  const nextPlayers = state.players.map((p, idx) =>
    idx === playerIndex ? { ...p, wallsLeft: p.wallsLeft - 1 } : p
  );

  const move: GameMove = {
    type: 'wall',
    playerIndex,
    wall: { row, col, orientation },
  };

  return {
    ...state,
    players: nextPlayers,
    walls: [...state.walls, newWall],
    currentPlayerIndex: (playerIndex + 1) % state.players.length,
    turnCount: state.turnCount + 1,
    lastMove: move,
  };
}

export function applyMove(state: GameState, move: GameMove): GameState | null {
  if (move.playerIndex !== state.currentPlayerIndex) return null;
  if (move.type === 'move') {
    return applyPawnMove(state, move.to);
  }
  return applyWallPlacement(
    state,
    move.wall.row,
    move.wall.col,
    move.wall.orientation
  );
}

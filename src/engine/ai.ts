import {
  buildWallIndex,
  getShortestPath,
  getShortestPathDistance,
  getValidPawnMoves,
  isGoalPosition,
  validateWallPlacement,
  WallIndex,
} from './rules';
import {
  AIDifficulty,
  GameMove,
  GameState,
  Orientation,
  WALL_GRID_SIZE,
} from './types';

interface CandidateWall {
  row: number;
  col: number;
  orientation: Orientation;
}

/**
 * Generates high-value candidate walls:
 * - Walls directly intersecting any opponent's shortest path
 * - Walls adjacent to opponent pawns or existing walls
 * This trims 128 possible walls down to ~15-30 strategic walls so AI runs in <25ms.
 */
function getCandidateWalls(
  state: GameState,
  aiIndex: number,
  wallIndex: WallIndex
): CandidateWall[] {
  const seen = new Set<string>();
  const candidates: CandidateWall[] = [];

  const tryAdd = (r: number, c: number, orientation: Orientation) => {
    if (r < 0 || r >= WALL_GRID_SIZE || c < 0 || c >= WALL_GRID_SIZE) return;
    const key = `${r},${c},${orientation}`;
    if (seen.has(key)) return;
    seen.add(key);

    const check = validateWallPlacement(state, r, c, orientation, aiIndex, wallIndex);
    if (check.valid) {
      candidates.push({ row: r, col: c, orientation });
    }
  };

  // Focus on opponents' shortest paths (especially the leading opponent)
  for (let i = 0; i < state.players.length; i++) {
    if (i === aiIndex) continue;
    const opp = state.players[i];
    const path = getShortestPath(wallIndex, opp.position, opp.goalEdge);
    if (!path) continue;

    // Prioritize the first 5 steps of the opponent's shortest path
    const limit = Math.min(path.length - 1, 5);
    for (let s = 0; s < limit; s++) {
      const a = path[s];
      const b = path[s + 1];

      if (a.row !== b.row) {
        // Vertical step -> block with horizontal wall between minRow and minRow+1
        const wr = Math.min(a.row, b.row);
        tryAdd(wr, a.col, 'H');
        tryAdd(wr, a.col - 1, 'H');
      } else {
        // Horizontal step -> block with vertical wall between minCol and minCol+1
        const wc = Math.min(a.col, b.col);
        tryAdd(a.row, wc, 'V');
        tryAdd(a.row - 1, wc, 'V');
      }
    }

    // Also include walls directly near the opponent pawn
    const { row: pr, col: pc } = opp.position;
    for (let dr = -1; dr <= 0; dr++) {
      for (let dc = -1; dc <= 0; dc++) {
        tryAdd(pr + dr, pc + dc, 'H');
        tryAdd(pr + dr, pc + dc, 'V');
      }
    }
  }

  return candidates;
}

/**
 * Evaluates a board position from aiIndex's perspective.
 * Higher is better for aiIndex.
 */
function evaluateBoard(
  state: GameState,
  aiIndex: number,
  wallIndex: WallIndex,
  overridePos?: { playerIndex: number; row: number; col: number },
  wallDeltaForAI = 0
): number {
  const aiPlayer = state.players[aiIndex];
  const aiPos =
    overridePos && overridePos.playerIndex === aiIndex
      ? { row: overridePos.row, col: overridePos.col }
      : aiPlayer.position;

  if (isGoalPosition(aiPos, aiPlayer.goalEdge)) {
    return 10000;
  }

  const myDist = getShortestPathDistance(wallIndex, aiPos, aiPlayer.goalEdge);
  if (!Number.isFinite(myDist)) return -10000;

  let minOppDist = Infinity;
  let totalOppDist = 0;
  let oppCount = 0;

  for (let i = 0; i < state.players.length; i++) {
    if (i === aiIndex) continue;
    const p = state.players[i];
    const pPos =
      overridePos && overridePos.playerIndex === i
        ? { row: overridePos.row, col: overridePos.col }
        : p.position;

    if (isGoalPosition(pPos, p.goalEdge)) {
      return -10000;
    }

    const d = getShortestPathDistance(wallIndex, pPos, p.goalEdge);
    if (d < minOppDist) minOppDist = d;
    totalOppDist += d;
    oppCount++;
  }

  const avgOppDist = oppCount > 0 ? totalOppDist / oppCount : minOppDist;
  const wallsLeft = aiPlayer.wallsLeft + wallDeltaForAI;

  // Strongly prefer reducing own path and increasing leading opponent's path,
  // while valuing conserving walls slightly so the AI doesn't waste walls early.
  return (
    minOppDist * 14 +
    avgOppDist * 3 -
    myDist * 15.5 +
    wallsLeft * 1.15
  );
}

/**
 * Computes the best AI move for the current player according to difficulty:
 * - easy: playful, mostly walks toward goal, occasional simple wall
 * - medium: strong tactical play using shortest-path differential
 * - hard: deeper evaluation with defensive counter-check (avoids self-trapping detours)
 */
export function chooseAIMove(
  state: GameState,
  difficulty: AIDifficulty = state.difficulty
): GameMove {
  const aiIndex = state.currentPlayerIndex;
  const aiPlayer = state.players[aiIndex];
  const wallIndex = buildWallIndex(state.walls);

  const pawnMoves = getValidPawnMoves(state, aiIndex, wallIndex);

  // 1. Always take an immediate winning move!
  for (const pos of pawnMoves) {
    if (isGoalPosition(pos, aiPlayer.goalEdge)) {
      return { type: 'move', playerIndex: aiIndex, to: pos };
    }
  }

  // Score all pawn moves
  const scoredPawnMoves = pawnMoves.map((pos) => {
    const score = evaluateBoard(state, aiIndex, wallIndex, {
      playerIndex: aiIndex,
      row: pos.row,
      col: pos.col,
    });
    return {
      move: { type: 'move', playerIndex: aiIndex, to: pos } as GameMove,
      score,
    };
  });
  scoredPawnMoves.sort((a, b) => b.score - a.score);

  const bestPawn = scoredPawnMoves[0];

  // EASY AI: 75% moves along good path, 25% random valid move or simple wall
  if (difficulty === 'easy') {
    const roll = Math.random();
    if (roll < 0.2 && scoredPawnMoves.length > 1) {
      return scoredPawnMoves[Math.min(1, scoredPawnMoves.length - 1)].move;
    }
    if (roll > 0.8 && aiPlayer.wallsLeft > 0 && state.turnCount >= 2) {
      const walls = getCandidateWalls(state, aiIndex, wallIndex);
      if (walls.length > 0) {
        const pick = walls[Math.floor(Math.random() * Math.min(5, walls.length))];
        return { type: 'wall', playerIndex: aiIndex, wall: pick };
      }
    }
    return bestPawn.move;
  }

  // MEDIUM & HARD AI: evaluate strategic candidate walls
  let bestOverall = bestPawn;

  if (aiPlayer.wallsLeft > 0) {
    const myCurrentDist = getShortestPathDistance(
      wallIndex,
      aiPlayer.position,
      aiPlayer.goalEdge
    );

    let minOppCurrentDist = Infinity;
    for (let i = 0; i < state.players.length; i++) {
      if (i === aiIndex) continue;
      const d = getShortestPathDistance(
        wallIndex,
        state.players[i].position,
        state.players[i].goalEdge
      );
      if (d < minOppCurrentDist) minOppCurrentDist = d;
    }

    // Only consider spending a wall if opponent is threatening or game has developed
    const shouldConsiderWalls =
      minOppCurrentDist <= myCurrentDist + 2 ||
      minOppCurrentDist <= 5 ||
      state.turnCount >= 2;

    if (shouldConsiderWalls) {
      const candidates = getCandidateWalls(state, aiIndex, wallIndex);

      for (const w of candidates) {
        const idx = w.row * WALL_GRID_SIZE + w.col;
        const arr = w.orientation === 'H' ? wallIndex.h : wallIndex.v;
        arr[idx] = 1;

        let score = evaluateBoard(state, aiIndex, wallIndex, undefined, -1);

        // In Hard mode, add bonus for walls that create big net path advantage (+2 or more)
        // and penalize walls that hurt the AI's own shortest path
        if (difficulty === 'hard') {
          const newMyDist = getShortestPathDistance(
            wallIndex,
            aiPlayer.position,
            aiPlayer.goalEdge
          );
          let newMinOppDist = Infinity;
          for (let i = 0; i < state.players.length; i++) {
            if (i === aiIndex) continue;
            const d = getShortestPathDistance(
              wallIndex,
              state.players[i].position,
              state.players[i].goalEdge
            );
            if (d < newMinOppDist) newMinOppDist = d;
          }

          const oppDelay = newMinOppDist - minOppCurrentDist;
          const selfDelay = newMyDist - myCurrentDist;
          const netGain = oppDelay - selfDelay;

          // Strong bonus for delaying opponent cleanly without hurting self
          score += netGain * 3.5;
          if (oppDelay <= 0) {
            score -= 10; // Don't waste walls that don't actually slow the leader
          }
          // Extra urgency when opponent is 1-2 steps from winning
          if (minOppCurrentDist <= 2 && oppDelay >= 1) {
            score += 22;
          }
        } else {
          // Medium mode slight jitter so games feel varied and fun
          score += (Math.random() - 0.5) * 4;
        }

        arr[idx] = 0;

        if (score > bestOverall.score) {
          bestOverall = {
            move: { type: 'wall', playerIndex: aiIndex, wall: w },
            score,
          };
        }
      }
    }
  }

  return bestOverall.move;
}

import assert from 'node:assert/strict';
import test from 'node:test';
import { chooseAIMove } from './ai';
import {
  applyMove,
  applyPawnMove,
  applyWallPlacement,
  createInitialGameState,
  getValidPawnMoves,
  validateWallPlacement,
} from './rules';
import type { GameState } from './types';

test('Initial setup for 2 players and 4 players matches physical Tfash Zanga', () => {
  const g2 = createInitialGameState({ mode: 'local', playerCount: 2 });
  assert.equal(g2.players.length, 2);
  assert.deepEqual(g2.players[0].position, { row: 8, col: 4 });
  assert.equal(g2.players[0].wallsLeft, 10);
  assert.deepEqual(g2.players[1].position, { row: 0, col: 4 });
  assert.equal(g2.players[1].wallsLeft, 10);

  const g4 = createInitialGameState({ mode: 'local', playerCount: 4 });
  assert.equal(g4.players.length, 4);
  for (const p of g4.players) {
    assert.equal(p.wallsLeft, 5);
  }
  assert.deepEqual(g4.players[0].position, { row: 8, col: 4 });
  assert.deepEqual(g4.players[1].position, { row: 4, col: 0 });
  assert.deepEqual(g4.players[2].position, { row: 0, col: 4 });
  assert.deepEqual(g4.players[3].position, { row: 4, col: 8 });
});

test('Straight jump and diagonal jump rules when two cats meet', () => {
  const base = createInitialGameState({ mode: 'local', playerCount: 2 });
  // Place coral at (5,4) and turquoise directly above at (4,4)
  const faceToFace: GameState = {
    ...base,
    players: [
      { ...base.players[0], position: { row: 5, col: 4 } },
      { ...base.players[1], position: { row: 4, col: 4 } },
    ],
  };

  // No wall behind turquoise -> straight jump to (3,4) allowed, NOT diagonals (4,3)/(4,5)
  const movesStraight = getValidPawnMoves(faceToFace, 0);
  assert.ok(movesStraight.some((m) => m.row === 3 && m.col === 4));
  assert.ok(!movesStraight.some((m) => m.row === 4 && m.col === 3));
  assert.ok(!movesStraight.some((m) => m.row === 4 && m.col === 5));

  // Add horizontal wall behind turquoise at row=3, col=4 -> blocks (4,4)->(3,4)
  // Now diagonal jumps to (4,3) and (4,5) MUST be allowed!
  const withWallBehind: GameState = {
    ...faceToFace,
    walls: [{ row: 3, col: 4, orientation: 'H', ownerIndex: 1 }],
  };
  const movesDiag = getValidPawnMoves(withWallBehind, 0);
  assert.ok(!movesDiag.some((m) => m.row === 3 && m.col === 4));
  assert.ok(movesDiag.some((m) => m.row === 4 && m.col === 3));
  assert.ok(movesDiag.some((m) => m.row === 4 && m.col === 5));
});

test('Wall overlap, crossing, and Golden Rule anti-trapping checks', () => {
  let state = createInitialGameState({ mode: 'local', playerCount: 2 });

  // Place H wall at (4, 4)
  const s1 = applyWallPlacement(state, 4, 4, 'H');
  assert.ok(s1);
  state = s1;

  // Duplicate H at (4, 4) -> rejected
  assert.equal(validateWallPlacement(state, 4, 4, 'H').reason, 'overlap');
  // Crossing V at (4, 4) -> rejected
  assert.equal(validateWallPlacement(state, 4, 4, 'V').reason, 'overlap');
  // Overlapping adjacent H at (4, 3) and (4, 5) -> rejected
  assert.equal(validateWallPlacement(state, 4, 3, 'H').reason, 'overlap');
  assert.equal(validateWallPlacement(state, 4, 5, 'H').reason, 'overlap');
  // Non-overlapping H at (4, 6) -> valid!
  assert.equal(validateWallPlacement(state, 4, 6, 'H').valid, true);

  // Build an almost complete wall barrier across row 4 leaving only col 8 open
  const nearSeal: GameState = {
    ...state,
    walls: [
      { row: 4, col: 0, orientation: 'H', ownerIndex: 0 },
      { row: 4, col: 2, orientation: 'H', ownerIndex: 1 },
      { row: 4, col: 4, orientation: 'H', ownerIndex: 0 },
      { row: 4, col: 6, orientation: 'H', ownerIndex: 1 },
      // Vertical wall sealing the last gap at col 7 -> row 4..5
      { row: 4, col: 7, orientation: 'V', ownerIndex: 0 },
    ],
  };

  // Placing an H wall at (3, 7) would completely trap coral/turquoise!
  const trapCheck = validateWallPlacement(nearSeal, 3, 7, 'H');
  assert.equal(trapCheck.valid, false);
  assert.equal(trapCheck.reason, 'blocks_path');
});

test('Win detection triggers when cat reaches opposite edge (direct & diagonal jump)', () => {
  const base = createInitialGameState({ mode: 'local', playerCount: 2 });
  // Direct step to empty goal square (0, 2)
  const nearWinDirect: GameState = {
    ...base,
    players: [
      { ...base.players[0], position: { row: 1, col: 2 } },
      base.players[1],
    ],
  };
  const finishedDirect = applyPawnMove(nearWinDirect, { row: 0, col: 2 });
  assert.ok(finishedDirect);
  assert.equal(finishedDirect.winnerIndex, 0);

  // Diagonal jump onto goal row (0, 3) when opponent stands on (0, 4) at board edge
  const nearWinJump: GameState = {
    ...base,
    players: [
      { ...base.players[0], position: { row: 1, col: 4 } },
      base.players[1], // at (0, 4)
    ],
  };
  const finishedJump = applyPawnMove(nearWinJump, { row: 0, col: 3 });
  assert.ok(finishedJump);
  assert.equal(finishedJump.winnerIndex, 0);
});

test('Full simulated AI vs AI games finish cleanly for 2P and 4P', () => {
  for (const playerCount of [2, 4] as const) {
    for (const difficulty of ['easy', 'medium', 'hard'] as const) {
      let state = createInitialGameState({
        mode: 'ai',
        playerCount,
        difficulty,
      });

      let safetyTurns = 0;
      while (state.winnerIndex === null && safetyTurns < 250) {
        const move = chooseAIMove(state, difficulty);
        const next = applyMove(state, move);
        assert.ok(
          next !== null,
          `AI returned illegal move in ${playerCount}P ${difficulty}: ${JSON.stringify(move)}`
        );
        state = next;
        safetyTurns++;
      }

      assert.notEqual(
        state.winnerIndex,
        null,
        `Game did not finish within 250 turns (${playerCount}P ${difficulty})`
      );
    }
  }
});

test('Mixed Humans + Bots seat configuration (e.g. 3 Humans + 1 Bot & custom Duo colors/names)', () => {
  const mixed4 = createInitialGameState({
    mode: 'local',
    playerCount: 4,
    difficulty: 'hard',
    seats: [
      { isAI: false, colorId: 'coral', name: 'Amine' },
      { isAI: false, colorId: 'orange', name: 'Youssef' },
      { isAI: false, colorId: 'turquoise', name: 'Sarra' },
      { isAI: true, colorId: 'yellow', name: 'Bot Jaune' },
    ],
  });
  assert.equal(mixed4.players[0].name, 'Amine');
  assert.equal(mixed4.players[0].isAI, false);
  assert.equal(mixed4.players[2].name, 'Sarra');
  assert.equal(mixed4.players[3].isAI, true);
  assert.equal(mixed4.players[3].wallsLeft, 5);

  const customDuo = createInitialGameState({
    mode: 'ai',
    playerCount: 2,
    seats: [
      { isAI: false, colorId: 'orange', name: 'Amine' },
      { isAI: true, colorId: 'yellow', name: 'Bot Pro' },
    ],
  });
  assert.equal(customDuo.players[0].colorId, 'orange');
  assert.equal(customDuo.players[1].colorId, 'yellow');
  assert.equal(customDuo.players[0].wallsLeft, 10);
});

test('Center Race goalMode (4P & 2P) detects win at (4,4), enforces anti-trapping, and AI completes match', () => {
  let state = createInitialGameState({
    mode: 'local',
    goalMode: 'center',
    playerCount: 4,
    difficulty: 'medium',
  });

  assert.equal(state.goalMode, 'center');
  assert.equal(state.players.every((p) => p.goalEdge === 'center'), true);

  // Pinwheel-box 3 sides of center (4,4) with zero overlap, then verify sealing the 4th side is rejected!
  state = {
    ...state,
    walls: [
      { row: 3, col: 3, orientation: 'H', ownerIndex: 0 }, // top of (4,4)
      { row: 3, col: 4, orientation: 'V', ownerIndex: 1 }, // right of (4,4)
      { row: 4, col: 4, orientation: 'H', ownerIndex: 2 }, // bottom of (4,4)
    ],
  };
  const sealCenter = validateWallPlacement(state, 4, 3, 'V', 0); // left of (4,4)
  assert.equal(sealCenter.valid, false);
  assert.equal(sealCenter.reason, 'blocks_path');

  // Direct move into (4,4) wins immediately
  const nearCenter = {
    ...createInitialGameState({ mode: 'local', goalMode: 'center', playerCount: 4 }),
    players: createInitialGameState({
      mode: 'local',
      goalMode: 'center',
      playerCount: 4,
    }).players.map((p, idx) =>
      idx === 0 ? { ...p, position: { row: 5, col: 4 } } : p
    ),
  };
  const won = applyPawnMove(nearCenter, { row: 4, col: 4 });
  assert.ok(won);
  assert.equal(won!.winnerIndex, 0);

  // Full 4P AI vs AI Center Race completes cleanly with winner on (4,4)
  let aiGame = createInitialGameState({
    mode: 'ai',
    goalMode: 'center',
    playerCount: 4,
    difficulty: 'medium',
  });
  let guard = 0;
  while (aiGame.winnerIndex === null && guard < 180) {
    const mv = chooseAIMove(aiGame, 'medium');
    const next = applyMove(aiGame, mv);
    assert.ok(next, 'AI produced invalid move in center race');
    aiGame = next!;
    guard++;
  }
  assert.notEqual(aiGame.winnerIndex, null);
  const winnerPos = aiGame.players[aiGame.winnerIndex!].position;
  assert.deepEqual(winnerPos, { row: 4, col: 4 });
});

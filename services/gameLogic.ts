
import { Domino } from '../types';
import { DOMINO_SET } from '../constants';

export const shuffleAndDeal = (playerCount: number, tilesPerPlayer: number) => {
  const shuffled = [...DOMINO_SET].sort(() => Math.random() - 0.5);
  const hands: Domino[][] = [];
  for (let i = 0; i < playerCount; i++) {
    hands.push(shuffled.splice(0, tilesPerPlayer));
  }
  return { hands, remaining: shuffled };
};

export const canPlay = (domino: Domino, board: Domino[]): 'left' | 'right' | 'both' | null => {
  if (board.length === 0) return 'both';
  const leftEnd = board[0][0];
  const rightEnd = board[board.length - 1][1];
  
  const matchesLeft = domino[0] === leftEnd || domino[1] === leftEnd;
  const matchesRight = domino[0] === rightEnd || domino[1] === rightEnd;

  if (matchesLeft && matchesRight) return 'both';
  if (matchesLeft) return 'left';
  if (matchesRight) return 'right';
  return null;
};

export type QiuQiuSpecial = 'SIX_DEVIL' | 'TWIN' | 'BIG_PURE' | 'SMALL_PURE' | 'NORMAL';

export const getQiuQiuResult = (hand: Domino[]) => {
  if (hand.length !== 4) return { type: 'NORMAL' as QiuQiuSpecial, scores: [0, 0] };
  
  const totalPips = hand.map(t => t[0] + t[1]);
  
  // 1. Six Devil: All 4 cards have exactly 6 pips
  if (totalPips.every(p => p === 6)) return { type: 'SIX_DEVIL' as QiuQiuSpecial, scores: [9, 9] };
  
  // 2. Twins: All 4 cards are balak (doubles)
  if (hand.every(t => t[0] === t[1])) return { type: 'TWIN' as QiuQiuSpecial, scores: [9, 9] };
  
  const sumTotal = totalPips.reduce((a, b) => a + b, 0);
  
  // 3. Pure Big: Sum of all pips >= 39
  if (sumTotal >= 39) return { type: 'BIG_PURE' as QiuQiuSpecial, scores: [9, 9] };
  
  // 4. Pure Small: Sum of all pips <= 9
  if (sumTotal <= 9) return { type: 'SMALL_PURE' as QiuQiuSpecial, scores: [9, 9] };

  // Standard calculation: modulo 10 of first two and last two
  // Best possible arrangement is usually the goal in real QiuQiu, 
  // but for MVP we take the sequential grouping.
  const g1 = (totalPips[0] + totalPips[1]) % 10;
  const g2 = (totalPips[2] + totalPips[3]) % 10;
  
  return { type: 'NORMAL' as QiuQiuSpecial, scores: [g1, g2] };
};

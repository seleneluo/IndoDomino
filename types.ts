
export type Domino = [number, number];

export enum GameMode {
  HUB = 'HUB',
  GAPLE = 'GAPLE',
  QIUQIU = 'QIUQIU'
}

export type Language = 'id' | 'zh';

export interface GameState {
  playerHand: Domino[];
  aiHands: Domino[][];
  board: Domino[];
  turn: number; // 0: Player, 1-3: AI
  status: 'playing' | 'ended' | 'waiting';
  winner?: string;
  history: string[];
}

export interface QiuQiuState {
  playerHand: Domino[];
  aiHands: Domino[][];
  playerChips: number;
  aiChips: number[];
  pot: number;
  groups: [number, number]; // Modulo 10 results
  status: 'dealing' | 'betting' | 'showdown' | 'ended';
  currentTurn: number; // 0: Player, 1-3: AI
  lastAction: string;
}

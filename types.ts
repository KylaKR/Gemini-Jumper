export enum GameState {
  Start,
  Playing,
  GameOver,
}

export enum PowerUpType {
  SuperJump,
}

export interface Player {
  x: number;
  y: number;
  width: number;
  height: number;
  vy: number; // vertical velocity
  vx: number; // horizontal velocity
  onPlatform: boolean;
}

export interface Platform {
  x: number;
  y: number;
  width: number;
  height: number;
  isBroken?: boolean;
  isMoving?: boolean;
  vx?: number; // horizontal velocity
}

export interface PowerUp {
    x: number;
    y: number;
    width: number;
    height: number;
    type: PowerUpType;
}

export interface Particle {
    x: number;
    y: number;
    size: number;
    vx: number;
    vy: number;
    opacity: number;
    color?: string;
}
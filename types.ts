export enum GameState {
  CHAR_SELECT = 'CHAR_SELECT',
  FIGHTING = 'FIGHTING',
  GAME_OVER = 'GAME_OVER',
}

export enum PlayerState {
  IDLE = 'idle',
  MOVING = 'moving',
  JUMPING = 'jumping',
  ATTACKING = 'attacking',
  HIT = 'hit',
  DEAD = 'dead',
  // Character-specific states
  SLAMMING = 'slamming',
  SLIDING = 'sliding',
  INVULNERABLE = 'invulnerable',
}


export interface CharacterAbility {
  name: string;
  cd: number;
}

export interface Character {
  name: string;
  size: { w: number; h: number };
  color: string;
  imageSrc: string; // Added image source property
  abilities: {
    ab1: CharacterAbility;
    ab2: CharacterAbility;
    ab3: CharacterAbility;
    hyper: CharacterAbility;
  };
  // The draw function is now optional as we transition to images
  draw?: (ctx: CanvasRenderingContext2D, props: { x: number, y: number, width: number, height: number, frameCount: number, hypercharge: { active: boolean } }) => void;
}

export interface PlayerUIState {
  hp: number;
  maxHp: number;
  shield: number;
  name: string;
  cooldowns: {
    ab1: number;
    ab2: number;
    ab3: number;
    hyper: number;
  };
  maxCooldowns: {
    ab1: number;
    ab2: number;
    ab3: number;
    hyper: number;
  };
}

export interface GameUIState {
  p1: PlayerUIState;
  p2: PlayerUIState;
  round: number;
  p1Score: number;
  p2Score: number;
  roundState: string;
  roundMessage: string;
  subMessage: string;
}
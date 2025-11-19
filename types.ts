export enum GameState {
  MENU = 'MENU',
  CLASS_SELECTION = 'CLASS_SELECTION',
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED',
  GAME_OVER = 'GAME_OVER'
}

export enum WeaponType {
  SWORD = 'Espada a 2 Manos',
  BOW = 'Arco',
  STAFF = 'Báculo'
}

export interface Stats {
  vig: number; // Vitality
  str: number; // Strength
  agi: number; // Agility
  int: number; // Intelligence
}

export interface PlayerState {
  hp: number;
  maxHp: number;
  mana: number;
  maxMana: number;
  stamina: number;
  maxStamina: number;
  position: [number, number, number];
  stats: Stats;
  weapon: WeaponType;
  xp: number;
  level: number;
  potions: {
    health: number;
    mana: number;
  };
}

export interface Enemy {
  id: string;
  type: 'walker' | 'tank' | 'spirit';
  position: [number, number, number];
  hp: number;
  maxHp: number;
  damage: number;
  speed: number;
  state: 'idle' | 'chasing' | 'attacking' | 'dead';
  color: string;
  scale: number;
}

export interface Projectile {
  id: string;
  position: [number, number, number];
  velocity: [number, number, number];
  type: 'arrow' | 'fireball';
  damage: number;
  createdAt: number;
}

export interface DamageNumber {
  id: string;
  value: number;
  position: [number, number, number];
  life: number;
  color: string;
}

export interface Wall {
  position: [number, number, number];
  size: [number, number, number];
}
import { Stats, WeaponType } from './types';

// Stats Multipliers
export const HP_PER_VIG = 10;
export const DEF_PER_VIG = 0.5;
export const LOAD_PER_STR = 2;
export const STAMINA_PER_AGI = 5;
export const SPEED_MOD_PER_AGI = 0.02;
export const MANA_PER_INT = 10;

// Weapon Config
export const WEAPON_STATS = {
  [WeaponType.SWORD]: {
    damageBase: 15,
    scaling: 'str',
    staminaCost: 25,
    range: 2.5,
    cooldown: 800,
    manaCost: 0
  },
  [WeaponType.BOW]: {
    damageBase: 8,
    scaling: 'agi',
    staminaCost: 10,
    range: 50,
    cooldown: 600,
    manaCost: 0,
    projectileSpeed: 25
  },
  [WeaponType.STAFF]: {
    damageBase: 20,
    scaling: 'int',
    staminaCost: 5,
    range: 40,
    cooldown: 1000,
    manaCost: 15,
    projectileSpeed: 15,
    aoeRadius: 3
  }
};

// Regen
export const REGEN_INTERVAL_NORMAL = 3000;
export const REGEN_INTERVAL_SPECIAL = 1000;
export const REGEN_PERCENT = 0.01;

// World
export const MAP_SIZE = 40;
export const WALL_HEIGHT = 6;

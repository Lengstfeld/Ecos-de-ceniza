import React, { useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { MainMenu, ClassSelection, HUD, GameOverScreen, PauseMenu } from './components/UI';
import { GameScene } from './components/GameScene';
import { GameState, PlayerState, WeaponType, Stats, Enemy, Wall } from './types';
import { HP_PER_VIG, MANA_PER_INT, STAMINA_PER_AGI, MAP_SIZE, WALL_HEIGHT } from './constants';

// Procedural Generation Functions
const generateMap = (): { walls: Wall[], spawns: [number, number, number][] } => {
  const walls: Wall[] = [];
  const spawns: [number, number, number][] = [];
  const gridSize = 4; // 4x4 unit blocks
  
  // Boundary Walls
  walls.push({ position: [0, WALL_HEIGHT/2, -MAP_SIZE/2], size: [MAP_SIZE, WALL_HEIGHT, 1] });
  walls.push({ position: [0, WALL_HEIGHT/2, MAP_SIZE/2], size: [MAP_SIZE, WALL_HEIGHT, 1] });
  walls.push({ position: [-MAP_SIZE/2, WALL_HEIGHT/2, 0], size: [1, WALL_HEIGHT, MAP_SIZE] });
  walls.push({ position: [MAP_SIZE/2, WALL_HEIGHT/2, 0], size: [1, WALL_HEIGHT, MAP_SIZE] });

  // Random Pillars / Rooms
  for (let x = -MAP_SIZE/2 + 5; x < MAP_SIZE/2 - 5; x += 8) {
    for (let z = -MAP_SIZE/2 + 5; z < MAP_SIZE/2 - 5; z += 8) {
      if (Math.random() > 0.3) {
        // Pillar
        walls.push({ 
          position: [x + (Math.random()-0.5)*2, WALL_HEIGHT/2, z + (Math.random()-0.5)*2], 
          size: [2 + Math.random()*2, WALL_HEIGHT, 2 + Math.random()*2] 
        });
      } else {
        // Open space, potential spawn
        spawns.push([x, 1, z]);
      }
    }
  }
  return { walls, spawns };
};

const generateEnemies = (spawns: [number, number, number][], difficulty: number): Enemy[] => {
  const enemies: Enemy[] = [];
  const count = 5 + difficulty * 2;
  
  for (let i = 0; i < count; i++) {
    if (spawns.length === 0) break;
    const spawnIndex = Math.floor(Math.random() * spawns.length);
    const pos = spawns[spawnIndex];
    
    const typeRoll = Math.random();
    let type: Enemy['type'] = 'walker';
    let hp = 50 + difficulty * 10;
    let dmg = 5 + difficulty * 2;
    let spd = 2;
    let color = "#888";
    let scale = 1;

    if (typeRoll > 0.8) {
      type = 'tank';
      hp *= 2;
      dmg *= 1.5;
      spd = 1.5;
      color = "#522"; // Dark Red
      scale = 1.5;
    } else if (typeRoll > 0.6) {
      type = 'spirit';
      hp *= 0.5;
      dmg *= 2;
      spd = 3.5;
      color = "#225"; // Dark Blue
      scale = 0.8;
    }

    enemies.push({
      id: `e-${i}-${Date.now()}`,
      type,
      position: [pos[0] + Math.random(), pos[1], pos[2] + Math.random()],
      hp,
      maxHp: hp,
      damage: dmg,
      speed: spd,
      state: 'idle',
      color,
      scale
    });
  }
  return enemies;
};

const INITIAL_STATS: Stats = { vig: 5, str: 5, agi: 5, int: 5 };

function App() {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [player, setPlayer] = useState<PlayerState>({
    hp: 100, maxHp: 100,
    mana: 50, maxMana: 50,
    stamina: 100, maxStamina: 100,
    position: [0, 1, 0],
    stats: INITIAL_STATS,
    weapon: WeaponType.SWORD,
    xp: 0, level: 1,
    potions: { health: 1, mana: 1 }
  });
  
  const [walls, setWalls] = useState<Wall[]>([]);
  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  // Keyboard listener for Pause (P)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyP') {
        setGameState(prev => {
          if (prev === GameState.PLAYING) return GameState.PAUSED;
          if (prev === GameState.PAUSED) return GameState.PLAYING;
          return prev;
        });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const initGame = (weapon: WeaponType) => {
    // Init Stats based on weapon choice for flavor
    let stats = { ...INITIAL_STATS };
    if (weapon === WeaponType.SWORD) { stats.str += 3; stats.vig += 2; }
    if (weapon === WeaponType.BOW) { stats.agi += 3; stats.vig += 1; stats.str += 1; }
    if (weapon === WeaponType.STAFF) { stats.int += 4; stats.vig += 1; }

    const maxHp = 50 + stats.vig * HP_PER_VIG;
    const maxMana = 20 + stats.int * MANA_PER_INT;
    const maxStamina = 50 + stats.agi * STAMINA_PER_AGI;

    setPlayer({
      hp: maxHp, maxHp,
      mana: maxMana, maxMana,
      stamina: maxStamina, maxStamina,
      position: [0, 1, 15], // Start slightly away from center
      stats,
      weapon,
      xp: 0, level: 1,
      potions: { health: 2, mana: 1 }
    });

    const map = generateMap();
    setWalls(map.walls);
    setEnemies(generateEnemies(map.spawns, 1));
    setGameState(GameState.PLAYING);
  };

  const handleMessage = (msg: string) => {
    setMessage(msg);
    setTimeout(() => setMessage(null), 2000);
  };

  return (
    <div className="w-full h-screen bg-black relative overflow-hidden">
      {/* 3D SCENE - Always rendered but paused logic if in PAUSED state */}
      {(gameState === GameState.PLAYING || gameState === GameState.PAUSED) && (
        <Canvas shadows camera={{ fov: 75, position: [0, 1, 0] }}>
          <GameScene 
            player={player} 
            setPlayer={setPlayer} 
            walls={walls}
            enemies={enemies}
            setEnemies={setEnemies}
            onGameOver={() => setGameState(GameState.GAME_OVER)}
            addMessage={handleMessage}
            isPaused={gameState === GameState.PAUSED}
          />
        </Canvas>
      )}

      {/* UI OVERLAYS */}
      {gameState === GameState.MENU && (
        <MainMenu 
          onStart={() => setGameState(GameState.CLASS_SELECTION)} 
          onExit={() => window.close()} 
        />
      )}

      {gameState === GameState.CLASS_SELECTION && (
        <ClassSelection onSelect={initGame} />
      )}

      {gameState === GameState.PLAYING && (
        <HUD player={player} message={message} />
      )}
      
      {gameState === GameState.PAUSED && (
        <PauseMenu 
          onResume={() => setGameState(GameState.PLAYING)}
          onExit={() => setGameState(GameState.MENU)}
        />
      )}

      {gameState === GameState.GAME_OVER && (
        <GameOverScreen onRestart={() => setGameState(GameState.MENU)} />
      )}
    </div>
  );
}

export default App;
import React from 'react';
import { GameState, PlayerState, WeaponType, Stats } from '../types';
import { WEAPON_STATS } from '../constants';
import { Shield, Zap, Sword, Activity, Heart, Skull, Play, LogOut, Pause } from 'lucide-react';

// --- COMPONENTS ---

interface MenuProps {
  onStart: () => void;
  onExit: () => void;
}

export const MainMenu: React.FC<MenuProps> = ({ onStart, onExit }) => (
  <div className="absolute inset-0 bg-black text-white flex flex-col items-center justify-center z-50 bg-opacity-95">
    <h1 className="text-6xl font-bold mb-2 text-stone-200 tracking-widest uppercase" style={{ fontFamily: 'serif' }}>Ecos de Ceniza</h1>
    <p className="text-stone-500 mb-12 text-xl italic">Sobrevive a la oscuridad.</p>
    
    <div className="space-y-4 w-64">
      <button onClick={onStart} className="w-full py-3 border border-stone-600 hover:bg-stone-800 hover:border-stone-400 transition-all text-stone-300 font-serif uppercase tracking-widest flex items-center justify-center gap-2">
        <Play size={16} /> Jugar
      </button>
      <button onClick={onExit} className="w-full py-3 border border-red-900/30 text-red-900/50 hover:bg-red-900/10 hover:text-red-800 hover:border-red-800 transition-all font-serif uppercase tracking-widest flex items-center justify-center gap-2">
        <LogOut size={16} /> Salir
      </button>
    </div>
    <p className="absolute bottom-8 text-xs text-stone-700">Versión 1.0.0 - Procedural Dark Fantasy</p>
  </div>
);

interface ClassSelectProps {
  onSelect: (weapon: WeaponType) => void;
}

export const ClassSelection: React.FC<ClassSelectProps> = ({ onSelect }) => {
  const classes = [
    {
      id: WeaponType.SWORD,
      name: "Caballero Caído",
      desc: "Alto daño físico. Consume estamina media.",
      icon: <Sword size={48} className="text-stone-400" />,
      stats: "Fuerza ++ | Estamina --"
    },
    {
      id: WeaponType.BOW,
      name: "Cazador de Sombras",
      desc: "Daño a distancia rápido. Munición infinita.",
      icon: <Activity size={48} className="text-emerald-400" />,
      stats: "Agilidad ++ | Daño -"
    },
    {
      id: WeaponType.STAFF,
      name: "Erudito del Vacío",
      desc: "Magia de fuego AOE. Consume maná.",
      icon: <Zap size={48} className="text-blue-400" />,
      stats: "Inteligencia ++ | Maná --"
    }
  ];

  return (
    <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-50 text-stone-200">
      <h2 className="text-3xl font-serif mb-8 border-b border-stone-700 pb-2 px-10">Elige tu Destino</h2>
      <div className="flex gap-6 flex-wrap justify-center max-w-4xl">
        {classes.map((c) => (
          <div key={c.id} 
               onClick={() => onSelect(c.id)}
               className="w-64 border border-stone-800 bg-stone-900/50 p-6 hover:bg-stone-800 hover:border-stone-500 cursor-pointer transition-all group flex flex-col items-center text-center">
            <div className="mb-4 group-hover:scale-110 transition-transform">{c.icon}</div>
            <h3 className="text-xl font-bold mb-2 text-stone-100">{c.name}</h3>
            <div className="text-xs text-stone-500 mb-4 uppercase tracking-wider">{c.id}</div>
            <p className="text-sm text-stone-400 mb-4 h-12">{c.desc}</p>
            <span className="text-xs font-mono text-yellow-600/80">{c.stats}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

interface HUDProps {
  player: PlayerState;
  message: string | null;
}

export const HUD: React.FC<HUDProps> = ({ player, message }) => {
  // Calculate percentages
  const hpPct = (player.hp / player.maxHp) * 100;
  const manaPct = (player.mana / player.maxMana) * 100;
  const stmPct = (player.stamina / player.maxStamina) * 100;

  return (
    <div className="absolute inset-0 pointer-events-none z-10">
      {/* Crosshair is in CSS */}
      <div className="crosshair"></div>

      {/* Message Overlay */}
      {message && (
        <div className="absolute top-1/4 left-0 right-0 text-center animate-bounce">
          <span className="text-yellow-100/80 text-lg font-serif bg-black/50 px-4 py-1 rounded">{message}</span>
        </div>
      )}

      {/* Stats Top Left */}
      <div className="absolute top-4 left-4 space-y-1 opacity-80 font-mono text-xs text-stone-400 bg-black/40 p-2 rounded">
        <div>VIG: {player.stats.vig}</div>
        <div>STR: {player.stats.str}</div>
        <div>AGI: {player.stats.agi}</div>
        <div>INT: {player.stats.int}</div>
      </div>
      
      {/* Potions Top Right */}
      <div className="absolute top-4 right-4 flex flex-col gap-2 items-end font-mono text-sm text-stone-200">
        <div className="flex items-center gap-2">
          <span>[Q] Poción Vida: {player.potions.health}</span>
          <div className="w-4 h-4 bg-red-700 rounded-full border border-stone-400"></div>
        </div>
        <div className="flex items-center gap-2">
          <span>[E] Poción Maná: {player.potions.mana}</span>
          <div className="w-4 h-4 bg-blue-700 rounded-full border border-stone-400"></div>
        </div>
      </div>

      {/* Status Bars Bottom Left */}
      <div className="absolute bottom-8 left-8 w-64 space-y-3">
        {/* HP */}
        <div className="relative h-4 bg-stone-900 border border-stone-700">
          <div 
            className="absolute top-0 left-0 h-full bg-red-800 transition-all duration-300" 
            style={{ width: `${hpPct}%` }}
          ></div>
          <span className="absolute inset-0 flex items-center justify-center text-[10px] text-white font-bold tracking-wider">
            {Math.floor(player.hp)} / {Math.floor(player.maxHp)}
          </span>
        </div>

        {/* Mana */}
        <div className="relative h-3 bg-stone-900 border border-stone-700">
          <div 
            className="absolute top-0 left-0 h-full bg-blue-800 transition-all duration-300" 
            style={{ width: `${manaPct}%` }}
          ></div>
           <span className="absolute inset-0 flex items-center justify-center text-[9px] text-white/80">MANA</span>
        </div>

        {/* Stamina */}
        <div className="relative h-3 bg-stone-900 border border-stone-700">
          <div 
            className="absolute top-0 left-0 h-full bg-emerald-800 transition-all duration-300" 
            style={{ width: `${stmPct}%` }}
          ></div>
          <span className="absolute inset-0 flex items-center justify-center text-[9px] text-white/80">STAMINA</span>
        </div>
        
        <div className="text-stone-500 text-xs font-serif pt-1">
          Arma: <span className="text-stone-300 uppercase">{player.weapon}</span>
        </div>
      </div>
    </div>
  );
};

interface PauseMenuProps {
  onResume: () => void;
  onExit: () => void;
}

export const PauseMenu: React.FC<PauseMenuProps> = ({ onResume, onExit }) => (
  <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-50 backdrop-blur-sm">
    <h2 className="text-4xl font-serif text-stone-200 mb-12 tracking-[0.2em] border-b border-stone-600 pb-2 uppercase">Pausa</h2>
    <div className="flex flex-col gap-6 w-72">
      <button onClick={onResume} className="py-4 bg-stone-900 border border-stone-600 text-stone-300 hover:bg-stone-800 hover:text-white hover:border-stone-400 transition-all uppercase tracking-widest font-serif flex items-center justify-center gap-2 group">
        <Play size={16} className="group-hover:fill-current" /> Reanudar Partida
      </button>
      <button onClick={onExit} className="py-4 bg-red-950/30 border border-red-900/50 text-red-400 hover:bg-red-900/50 hover:text-red-200 hover:border-red-800 transition-all uppercase tracking-widest font-serif flex items-center justify-center gap-2">
        <LogOut size={16} /> Salir al Menú
      </button>
    </div>
  </div>
);

export const GameOverScreen: React.FC<{ onRestart: () => void }> = ({ onRestart }) => (
  <div className="absolute inset-0 bg-red-950/90 flex flex-col items-center justify-center z-50">
    <h1 className="text-6xl font-serif text-red-500 mb-4 tracking-widest uppercase drop-shadow-lg">Has Muerto</h1>
    <p className="text-stone-400 mb-8">Tus ecos se desvanecen en la oscuridad...</p>
    <button 
      onClick={onRestart}
      className="px-8 py-3 bg-stone-900 border border-red-800 text-red-500 hover:bg-red-900 hover:text-stone-100 transition-all uppercase tracking-widest"
    >
      Reintentar
    </button>
  </div>
);
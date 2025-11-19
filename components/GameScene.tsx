import React, { useRef, useEffect, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { PointerLockControls, Stars, Text } from '@react-three/drei';
import * as THREE from 'three';
import { 
  PlayerState, Enemy, Projectile, Wall, WeaponType, DamageNumber 
} from '../types';
import { WEAPON_STATS } from '../constants';

// --- HELPERS ---

const checkCollision = (pos: [number, number, number], walls: Wall[], radius: number): boolean => {
  for (const wall of walls) {
    const minX = wall.position[0] - wall.size[0] / 2 - radius;
    const maxX = wall.position[0] + wall.size[0] / 2 + radius;
    const minZ = wall.position[2] - wall.size[2] / 2 - radius;
    const maxZ = wall.position[2] + wall.size[2] / 2 + radius;
    
    if (pos[0] >= minX && pos[0] <= maxX && pos[2] >= minZ && pos[2] <= maxZ) {
      return true;
    }
  }
  return false;
};

// --- SUB-COMPONENTS ---

const Floor = () => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
    <planeGeometry args={[100, 100]} />
    <meshStandardMaterial color="#151515" roughness={0.8} metalness={0.4} />
  </mesh>
);

const WallsRenderer: React.FC<{ walls: Wall[] }> = ({ walls }) => {
  return (
    <group>
      {walls.map((w, i) => (
        <mesh key={i} position={new THREE.Vector3(...w.position)} castShadow receiveShadow>
          <boxGeometry args={[w.size[0], w.size[1], w.size[2]]} />
          <meshStandardMaterial color="#2a2a2a" roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
};

const WeaponModel: React.FC<{ type: WeaponType, isAttacking: boolean, isPaused: boolean }> = ({ type, isAttacking, isPaused }) => {
  const group = useRef<THREE.Group>(null);
  const { camera } = useThree();

  useFrame((state) => {
    if (isPaused || !group.current) return;
    
    // Sync with camera
    group.current.position.copy(camera.position);
    group.current.rotation.copy(camera.rotation);
    
    // Static Offset (Bottom Right)
    group.current.translateX(0.4);
    group.current.translateY(-0.4);
    group.current.translateZ(-0.5);

    // Animation
    if (isAttacking) {
      // Thrust/Recoil
      const recoil = type === WeaponType.BOW ? 0.2 : 0.5;
      group.current.translateZ(recoil);
      group.current.rotateX(-0.1);
    } else {
      // Breathing sway
      const t = state.clock.getElapsedTime();
      group.current.translateY(Math.sin(t * 1.5) * 0.01);
      group.current.rotateZ(Math.sin(t * 1) * 0.02);
    }
  });

  return (
    <group ref={group}>
       {type === WeaponType.SWORD && (
         <mesh rotation={[0.2, -0.2, 0]}>
           <boxGeometry args={[0.08, 0.08, 1.2]} />
           <meshStandardMaterial color="#555" metalness={0.9} roughness={0.1} />
           <mesh position={[0, 0, 0.4]}>
             <boxGeometry args={[0.3, 0.05, 0.1]} />
             <meshStandardMaterial color="#333" />
           </mesh>
         </mesh>
       )}
       {type === WeaponType.BOW && (
         <group rotation={[0, 0, Math.PI / 8]}>
           <mesh>
             <torusGeometry args={[0.4, 0.02, 8, 20, Math.PI / 1.5]} />
             <meshStandardMaterial color="#5D4037" />
           </mesh>
           <mesh position={[0, 0, 0]} rotation={[0, 0, 0]}>
              <cylinderGeometry args={[0.005, 0.005, 0.8]} />
              <meshStandardMaterial color="#aaa" />
           </mesh>
         </group>
       )}
       {type === WeaponType.STAFF && (
         <mesh rotation={[0.3, 0, 0]}>
           <cylinderGeometry args={[0.03, 0.02, 1]} />
           <meshStandardMaterial color="#3e2723" />
           <mesh position={[0, 0.5, 0]}>
             <octahedronGeometry args={[0.08]} />
             <meshStandardMaterial color="#00ffff" emissive="#0088ff" emissiveIntensity={2} />
           </mesh>
         </mesh>
       )}
    </group>
  );
};

const EnemiesRenderer: React.FC<{ enemies: Enemy[] }> = ({ enemies }) => {
  return (
    <group>
      {enemies.map((e) => (
        <group key={e.id} position={new THREE.Vector3(...e.position)}>
          {/* Body */}
          <mesh position={[0, 1, 0]} scale={e.scale}>
            <capsuleGeometry args={[0.4, 1, 4, 8]} />
            <meshStandardMaterial 
              color={e.color} 
              emissive={e.color} 
              emissiveIntensity={e.state === 'attacking' ? 0.8 : 0.1} 
            />
          </mesh>
          {/* Eyes (Direction indicator) */}
          <mesh position={[0, 1.5 * e.scale, 0.3 * e.scale]}>
             <boxGeometry args={[0.4 * e.scale, 0.1, 0.2]} />
             <meshBasicMaterial color="red" />
          </mesh>
          {/* Health Bar */}
          <mesh position={[0, 2.8 * e.scale, 0]}>
             <planeGeometry args={[1, 0.1]} />
             <meshBasicMaterial color="black" />
          </mesh>
          <mesh position={[-(1 - e.hp/e.maxHp)/2, 2.8 * e.scale, 0.01]}>
             <planeGeometry args={[e.hp/e.maxHp, 0.08]} />
             <meshBasicMaterial color="red" />
          </mesh>
        </group>
      ))}
    </group>
  );
};

const ProjectilesRenderer: React.FC<{ projectiles: Projectile[] }> = ({ projectiles }) => {
  return (
    <group>
      {projectiles.map((p) => (
        <mesh key={p.id} position={new THREE.Vector3(...p.position)}>
          <sphereGeometry args={[p.type === 'fireball' ? 0.3 : 0.05]} />
          <meshStandardMaterial 
            color={p.type === 'fireball' ? "orange" : "white"} 
            emissive={p.type === 'fireball' ? "red" : "white"}
            emissiveIntensity={2}
          />
          {p.type === 'fireball' && <pointLight intensity={1} distance={4} color="orange" />}
        </mesh>
      ))}
    </group>
  );
};

const DamageNumbers: React.FC<{ numbers: DamageNumber[] }> = ({ numbers }) => {
  return (
    <group>
      {numbers.map((n) => (
        <Text
          key={n.id}
          position={[n.position[0], n.position[1] + (1 - n.life) * 2, n.position[2]]}
          color={n.color}
          fontSize={0.5}
          anchorX="center"
          anchorY="middle"
          fillOpacity={n.life}
          outlineWidth={0.05}
          outlineColor="black"
        >
          {Math.round(n.value)}
        </Text>
      ))}
    </group>
  );
};

// --- MAIN GAME LOGIC ---

interface GameSceneProps {
  player: PlayerState;
  setPlayer: React.Dispatch<React.SetStateAction<PlayerState>>;
  walls: Wall[];
  enemies: Enemy[];
  setEnemies: React.Dispatch<React.SetStateAction<Enemy[]>>;
  onGameOver: () => void;
  addMessage: (msg: string) => void;
  isPaused: boolean;
}

export const GameScene: React.FC<GameSceneProps> = ({ 
  player, setPlayer, walls, enemies, setEnemies, onGameOver, addMessage, isPaused
}) => {
  const { camera } = useThree();
  const [projectiles, setProjectiles] = useState<Projectile[]>([]);
  const [damageNumbers, setDamageNumbers] = useState<DamageNumber[]>([]);
  const [isAttacking, setIsAttacking] = useState(false);
  
  // Input State
  const keys = useRef<{ [key: string]: boolean }>({});
  const lastAttackTime = useRef(0);
  const lastRegenTime = useRef(0);
  const attackTimeout = useRef<any>(null);
  
  // Mouse click handler for attack
  useEffect(() => {
    const handleDown = (e: MouseEvent) => {
      if (isPaused) return;
      if (document.pointerLockElement && e.button === 0) attack();
    };
    const handleKeyDown = (e: KeyboardEvent) => keys.current[e.code] = true;
    const handleKeyUp = (e: KeyboardEvent) => keys.current[e.code] = false;
    
    // Potions
    const handlePotion = (e: KeyboardEvent) => {
      if (isPaused) return;
      if (e.code === 'KeyQ') usePotion('health');
      if (e.code === 'KeyE') usePotion('mana');
    };

    window.addEventListener('mousedown', handleDown);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('keydown', handlePotion);

    return () => {
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('keydown', handlePotion);
    };
  }, [player.weapon, player.potions, isPaused]);

  const usePotion = (type: 'health' | 'mana') => {
    setPlayer(prev => {
      if (type === 'health' && prev.potions.health > 0) {
        addMessage("¡Poción de Vida usada!");
        return { 
          ...prev, 
          hp: Math.min(prev.maxHp, prev.hp + prev.maxHp * 0.4), 
          potions: { ...prev.potions, health: prev.potions.health - 1 } 
        };
      }
      if (type === 'mana' && prev.potions.mana > 0) {
        addMessage("¡Poción de Maná usada!");
        return { 
          ...prev, 
          mana: Math.min(prev.maxMana, prev.mana + prev.maxMana * 0.4), 
          potions: { ...prev.potions, mana: prev.potions.mana - 1 } 
        };
      }
      return prev;
    });
  };

  const attack = () => {
    const now = Date.now();
    const weapon = WEAPON_STATS[player.weapon];
    
    // Check Cooldown & Resources
    if (now - lastAttackTime.current < weapon.cooldown) return;
    if (player.stamina < weapon.staminaCost) return;
    if (player.mana < weapon.manaCost) return;

    lastAttackTime.current = now;

    // Visual Feedback
    setIsAttacking(true);
    if(attackTimeout.current) clearTimeout(attackTimeout.current);
    attackTimeout.current = setTimeout(() => setIsAttacking(false), 200);

    // Consume Resources
    setPlayer(p => ({
      ...p,
      stamina: p.stamina - weapon.staminaCost,
      mana: p.mana - weapon.manaCost
    }));

    // Calculate Damage based on scaling
    let dmg = weapon.damageBase;
    if (weapon.scaling === 'str') dmg += player.stats.str * 2;
    if (weapon.scaling === 'agi') dmg += player.stats.agi * 1.5;
    if (weapon.scaling === 'int') dmg += player.stats.int * 2.5;

    // Execute Attack
    const direction = new THREE.Vector3();
    camera.getWorldDirection(direction);
    const origin = camera.position.clone();

    if (player.weapon === WeaponType.SWORD) {
      // Melee: Short Raycast or Sphere check in front
      const attackPos = origin.clone().add(direction.multiplyScalar(1.5)); // 1.5 units in front
      let hit = false;
      
      setEnemies(prev => prev.map(e => {
        const ePos = new THREE.Vector3(...e.position);
        // Simple hit check
        if (ePos.distanceTo(attackPos) < 2.5) { // Hit radius
          hit = true;
          spawnDamageNumber(dmg, e.position, 'white');
          return { ...e, hp: e.hp - dmg, state: 'chasing' }; // Agro on hit
        }
        return e;
      }));
      
    } else {
      // Ranged: Spawn Projectile
      const type = player.weapon === WeaponType.STAFF ? 'fireball' : 'arrow';
      // Fix for TS error: projectileSpeed only exists on some weapons
      const projSpeed = (weapon as any).projectileSpeed || 10;

      setProjectiles(prev => [...prev, {
        id: Math.random().toString(),
        position: [origin.x, origin.y - 0.2, origin.z],
        velocity: [direction.x * projSpeed, direction.y * projSpeed, direction.z * projSpeed],
        type,
        damage: dmg,
        createdAt: now
      }]);
    }
  };

  const spawnDamageNumber = (val: number, pos: [number, number, number], color: string = 'white') => {
    setDamageNumbers(prev => [...prev, {
      id: Math.random().toString(),
      value: val,
      position: [pos[0], pos[1] + 1, pos[2]],
      life: 1.0,
      color
    }]);
  };

  // Main Game Loop
  useFrame((state, delta) => {
    if (isPaused) return;

    const now = Date.now();

    // 1. Player Movement
    const speed = 5 + (player.stats.agi * 0.02);
    const moveVector = new THREE.Vector3(0, 0, 0);
    
    if (keys.current['KeyW']) moveVector.z += 1;
    if (keys.current['KeyS']) moveVector.z -= 1;
    if (keys.current['KeyA']) moveVector.x -= 1;
    if (keys.current['KeyD']) moveVector.x += 1;

    if (moveVector.length() > 0) {
      moveVector.normalize().multiplyScalar(speed * delta);
      
      // Convert local movement to world based on camera yaw only (ignore pitch)
      const euler = new THREE.Euler(0, camera.rotation.y, 0);
      const direction = moveVector.clone().applyEuler(euler);
      direction.z = -direction.z;
      direction.x = -direction.x;

      const nextPos: [number, number, number] = [
        camera.position.x + direction.x,
        camera.position.y,
        camera.position.z + direction.z
      ];

      if (!checkCollision(nextPos, walls, 0.5)) {
        camera.position.x = nextPos[0];
        camera.position.z = nextPos[2];
      }
    }
    
    // Sync player state pos with camera
    player.position = [camera.position.x, camera.position.y, camera.position.z];

    // 2. Player Regen Logic (1% every 3s for HP/Mana)
    if (now - lastRegenTime.current > 3000) {
        lastRegenTime.current = now;
        setPlayer(p => ({
            ...p,
            hp: Math.min(p.maxHp, p.hp + p.maxHp * 0.01),
            mana: Math.min(p.maxMana, p.mana + p.maxMana * 0.01),
            stamina: Math.min(p.maxStamina, p.stamina + p.maxStamina * 0.15) // Stamina burst
        }));
    } else {
        // Constant stamina regen if not fatigued
        setPlayer(p => ({ ...p, stamina: Math.min(p.maxStamina, p.stamina + 15 * delta) }));
    }

    // 3. Projectiles Physics
    setProjectiles(prev => prev.filter(p => {
      // Move
      p.position[0] += p.velocity[0] * delta;
      p.position[1] += p.velocity[1] * delta;
      p.position[2] += p.velocity[2] * delta;

      // Wall Collision
      if (checkCollision(p.position, walls, 0.1)) return false;
      
      // Enemy Collision
      let hit = false;
      const pPos = new THREE.Vector3(...p.position);
      
      for (const e of enemies) {
         if (e.state === 'dead') continue;
         const ePos = new THREE.Vector3(...e.position);
         // Hit Check
         if (Math.abs(p.position[1] - 1) < 1 && pPos.distanceTo(new THREE.Vector3(ePos.x, pPos.y, ePos.z)) < 0.7) {
            hit = true;
            // AOE Check
            if (p.type === 'fireball') {
               setEnemies(curr => curr.map(subE => {
                 if(subE.state === 'dead') return subE;
                 const dist = new THREE.Vector3(...subE.position).distanceTo(pPos);
                 if (dist < 3) { 
                    const dmg = p.damage * (1 - dist/3);
                    spawnDamageNumber(dmg, subE.position, 'orange');
                    return { ...subE, hp: subE.hp - dmg, state: 'chasing' };
                 }
                 return subE;
               }));
            } else {
               // Single Target
               spawnDamageNumber(p.damage, e.position, 'yellow');
               setEnemies(curr => curr.map(subE => subE.id === e.id ? { ...subE, hp: subE.hp - p.damage, state: 'chasing' } : subE));
            }
            break;
         }
      }

      return !hit && (now - p.createdAt < 2000); 
    }));

    // 4. Enemy AI & Regeneration
    setEnemies(prev => prev.map((e): Enemy => {
        if (e.hp <= 0 && e.state !== 'dead') {
            // Die Logic (Loot)
            if (Math.random() < 0.12) {
                // Drop Bias logic
                const dropBiasVig = player.stats.vig > player.stats.int;
                const dropBiasInt = player.stats.int > player.stats.vig;
                let isHealth = Math.random() > 0.5;
                
                if (dropBiasVig) isHealth = Math.random() < 0.7; // 70% Health
                if (dropBiasInt) isHealth = Math.random() < 0.3; // 70% Mana (30% Health)
                
                // Equal stats = 50/50 (default)

                if (isHealth) {
                    addMessage("¡Poción de Vida encontrada!");
                    setPlayer(p => ({...p, potions: {...p.potions, health: p.potions.health + 1}}));
                } else {
                    addMessage("¡Poción de Maná encontrada!");
                    setPlayer(p => ({...p, potions: {...p.potions, mana: p.potions.mana + 1}}));
                }
            }
            return { ...e, state: 'dead' };
        }
        if (e.state === 'dead') return e;

        const ePos = new THREE.Vector3(...e.position);
        const pPos = new THREE.Vector3(camera.position.x, 0, camera.position.z);
        const dist = ePos.distanceTo(pPos);

        // Fix for TS error: explicit type to prevent narrowing to string
        let nextState: Enemy['state'] = e.state;
        let nextHp = e.hp;
        
        // Passive Regeneration (1% per 3s approx)
        // We use 1%/3s = 0.33% per sec
        if (e.state === 'idle' && e.hp < e.maxHp) {
            const regenAmount = (e.maxHp * 0.0033) * delta; 
            nextHp = Math.min(e.maxHp, e.hp + regenAmount);
        }

        if (e.state === 'idle' && dist < 15) nextState = 'chasing';
        
        let nextPos = e.position;

        if (nextState === 'chasing') {
            if (dist > 1.5) {
                // Move towards player
                const dir = pPos.sub(ePos).normalize();
                const moveAmt = e.speed * delta;
                const attemptPos: [number,number,number] = [
                    e.position[0] + dir.x * moveAmt,
                    e.position[1],
                    e.position[2] + dir.z * moveAmt
                ];
                
                if (!checkCollision(attemptPos, walls, 0.5)) {
                    nextPos = attemptPos;
                }
            } else {
                // Attack Player
                if (Math.random() < 0.015) { // Slightly slower attacks
                    setPlayer(p => {
                        const defense = p.stats.vig * 0.5; // Flat reduction per point? Or percentage.
                        // Using 0.5% resist per point from prompt spec? "Aumenta la Defensa"
                        const reduction = Math.min(0.5, p.stats.vig * 0.01); 
                        const incDmg = e.damage * (1 - reduction);
                        
                        spawnDamageNumber(Math.round(incDmg), [camera.position.x, camera.position.y-0.5, camera.position.z], 'red');
                        
                        const newHp = p.hp - incDmg;
                        if (newHp <= 0) onGameOver();
                        return { ...p, hp: newHp };
                    });
                }
            }
        }

        return { ...e, position: nextPos, state: nextState, hp: nextHp };
    }).filter(e => e.state !== 'dead' || Math.random() > 0.02)); // Dead bodies fade out

    // 5. Damage Numbers animation
    setDamageNumbers(prev => prev.map(n => ({ ...n, life: n.life - delta * 1.5 })).filter(n => n.life > 0));

  });

  return (
    <>
      {/* Only enable controls if not paused */}
      {!isPaused && <PointerLockControls />}
      
      {/* Atmosphere */}
      <ambientLight intensity={0.05} color="#111122" />
      <pointLight position={[0, 15, 0]} intensity={0.2} color="#334455" />
      <fog attach="fog" args={['#000000', 2, 18]} />
      <Stars radius={80} depth={50} count={3000} factor={4} saturation={0} fade speed={0.5} />

      {/* Player Light (Flashlight) */}
      <pointLight position={camera.position} intensity={1.5} distance={12} color="#ffaa55" decay={2.5} />

      <Floor />
      <WallsRenderer walls={walls} />
      <EnemiesRenderer enemies={enemies} />
      <ProjectilesRenderer projectiles={projectiles} />
      <DamageNumbers numbers={damageNumbers} />
      
      <WeaponModel type={player.weapon} isAttacking={isAttacking} isPaused={isPaused} />
    </>
  );
};
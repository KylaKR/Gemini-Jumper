import React, { useRef, useEffect, useCallback } from 'react';
import { Player, Platform, Particle, PowerUp, PowerUpType } from '../types';
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  PLAYER_WIDTH,
  PLAYER_HEIGHT,
  PLAYER_JUMP_FORCE,
  GRAVITY,
  PLATFORM_HEIGHT,
  PLATFORM_START_COUNT,
  PLATFORM_VERTICAL_GAP,
  PLATFORM_MIN_WIDTH,
  PLATFORM_MAX_WIDTH,
  PLAYER_HORIZONTAL_SPEED,
  POWERUP_CHANCE,
  POWERUP_SIZE,
  SUPER_JUMP_FORCE,
  POWERUP_DURATION,
  DIFFICULTY_SCORE_INTERVAL,
  PLATFORM_WIDTH_REDUCTION_PER_LEVEL,
  PLATFORM_MIN_WIDTH_CLAMP,
  PLATFORM_MAX_WIDTH_CLAMP,
  PLATFORM_GAP_INCREASE_PER_LEVEL,
  PLATFORM_MAX_GAP_CLAMP,
} from '../constants';

interface GameProps {
  onGameOver: (score: number) => void;
}

const difficultyColors = [
    ['#0f172a', '#312e81'], // Level 0
    ['#140f2a', '#4c2e81'], // Level 1 (more purple)
    ['#2a0f14', '#812e4c'], // Level 2 (reddish)
    ['#0f2a14', '#2e814c'], // Level 3 (greenish)
    ['#2a2a0f', '#81812e'], // Level 4 (yellowish)
    ['#2a0f0f', '#812e2e'], // Level 5 (dark red)
];

const Game: React.FC<GameProps> = ({ onGameOver }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameData = useRef({
    player: null as Player | null,
    platforms: [] as Platform[],
    powerups: [] as PowerUp[],
    particles: [] as Particle[],
    animationFrameId: 0,
    score: 0,
    cameraY: 0,
    keysPressed: {} as Record<string, boolean>,
    activePowerUp: { type: null as PowerUpType | null, timer: 0 },
    difficultyLevel: 0,
  });

  const createParticles = (x: number, y: number, count: number, color: string) => {
    const { current } = gameData;
      for (let i = 0; i < count; i++) {
        current.particles.push({
            x,
            y,
            size: Math.random() * 3 + 1,
            vx: (Math.random() - 0.5) * 4,
            vy: (Math.random() - 0.5) * 4,
            opacity: 1,
            color: color,
        });
    }
  }

  const createPlatform = useCallback((y: number): Platform => {
    const { current } = gameData;
    const difficultyLevel = current.difficultyLevel;

    // Decrease platform width based on difficulty
    const widthReduction = difficultyLevel * PLATFORM_WIDTH_REDUCTION_PER_LEVEL;
    const minWidth = Math.max(PLATFORM_MIN_WIDTH_CLAMP, PLATFORM_MIN_WIDTH - widthReduction);
    const maxWidth = Math.max(PLATFORM_MAX_WIDTH_CLAMP, PLATFORM_MAX_WIDTH - widthReduction);

    const width = Math.random() * (maxWidth - minWidth) + minWidth;
    const x = Math.random() * (CANVAS_WIDTH - width);
    
    // Chance to spawn a powerup on the platform
    if (y < CANVAS_HEIGHT - 200 && Math.random() < POWERUP_CHANCE) {
        current.powerups.push({
            x: x + width / 2 - POWERUP_SIZE / 2,
            y: y - POWERUP_SIZE,
            width: POWERUP_SIZE,
            height: POWERUP_SIZE,
            type: PowerUpType.SuperJump,
        });
    }
    
    const isMoving = Math.random() < 0.15 + (difficultyLevel * 0.02); // Moving platforms more common

    return {
      x,
      y,
      width,
      height: PLATFORM_HEIGHT,
      isMoving: isMoving,
      vx: isMoving ? (Math.random() > 0.5 ? 1 : -1) * (Math.random() * 0.5 + 0.5 + (difficultyLevel * 0.1)) : 0,
    };
  }, []);

  const initGame = useCallback(() => {
    const { current } = gameData;
    current.score = 0;
    current.cameraY = 0;
    current.platforms = [];
    current.powerups = [];
    current.particles = [];
    current.activePowerUp = { type: null, timer: 0 };
    current.keysPressed = {};
    current.difficultyLevel = 0;
    
    current.player = {
      x: CANVAS_WIDTH / 2 - PLAYER_WIDTH / 2,
      y: CANVAS_HEIGHT - 100,
      width: PLAYER_WIDTH,
      height: PLAYER_HEIGHT,
      vy: 0,
      vx: 0,
      onPlatform: false,
    };

    for (let i = 0; i < PLATFORM_START_COUNT; i++) {
      let y = CANVAS_HEIGHT - 50 - i * PLATFORM_VERTICAL_GAP;
      if (i === 0) {
        const platform = createPlatform(y);
        platform.x = current.player.x + (PLAYER_WIDTH / 2) - (platform.width / 2);
        platform.isMoving = false;
        current.platforms.push(platform);
      } else {
         current.platforms.push(createPlatform(y));
      }
    }
    
    current.player.y = current.platforms[0].y - current.player.height;
    current.player.onPlatform = true;

  }, [createPlatform]);
  
  const handleJump = useCallback(() => {
    const { current } = gameData;
    if (current.player && current.player.onPlatform) {
        current.player.vy = current.activePowerUp.type === PowerUpType.SuperJump
            ? SUPER_JUMP_FORCE
            : PLAYER_JUMP_FORCE;
        current.player.onPlatform = false;
        createParticles(current.player.x + current.player.width / 2, current.player.y + current.player.height, 20, '#00FFFF');
    }
  }, []);

  const gameLoop = useCallback(() => {
    const { current } = gameData;
    if (!current.player) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !canvas) return;

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    const colorIndex = Math.min(current.difficultyLevel, difficultyColors.length - 1);
    const [color1, color2] = difficultyColors[colorIndex];

    const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    gradient.addColorStop(0, color1);
    gradient.addColorStop(1, color2);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    current.particles.forEach((p, index) => {
        p.x += p.vx;
        p.y += p.vy;
        p.opacity -= 0.02;
        if(p.opacity <= 0) {
            current.particles.splice(index, 1);
        } else {
            ctx.beginPath();
            ctx.arc(p.x, p.y - current.cameraY, p.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${p.color === '#fde047' ? '253, 224, 71' : '0, 255, 255'}, ${p.opacity})`;
            ctx.fill();
        }
    });

    if (current.activePowerUp.timer > 0) {
        current.activePowerUp.timer--;
        if (current.activePowerUp.timer <= 0) {
            current.activePowerUp.type = null;
        }
    }

    let player = current.player;
    player.vy += GRAVITY;
    player.y += player.vy;

    player.vx = 0;
    if (current.keysPressed['a'] || current.keysPressed['arrowleft']) {
        player.vx = -PLAYER_HORIZONTAL_SPEED;
    }
    if (current.keysPressed['d'] || current.keysPressed['arrowright']) {
        player.vx = PLAYER_HORIZONTAL_SPEED;
    }
    player.x += player.vx;
    
    if (player.x + player.width < 0) {
        player.x = CANVAS_WIDTH;
    } else if (player.x > CANVAS_WIDTH) {
        player.x = -player.width;
    }


    if (player.y - current.cameraY < CANVAS_HEIGHT / 3) {
        current.cameraY = player.y - CANVAS_HEIGHT / 3;
    }
    
    player.onPlatform = false;
    if (player.vy > 0) {
      current.platforms.forEach(platform => {
        if (
          player.y + player.height >= platform.y &&
          player.y + player.height <= platform.y + platform.height + 10 &&
          player.x + player.width > platform.x &&
          player.x < platform.x + platform.width
        ) {
          player.vy = 0;
          player.y = platform.y - player.height;
          player.onPlatform = true;
        }
      });
    }

    current.powerups.forEach((powerup, index) => {
        if (player.x < powerup.x + powerup.width &&
            player.x + player.width > powerup.x &&
            player.y < powerup.y + powerup.height &&
            player.y + player.height > powerup.y) {
                current.activePowerUp = { type: powerup.type, timer: POWERUP_DURATION };
                current.powerups.splice(index, 1);
                createParticles(powerup.x + powerup.width/2, powerup.y + powerup.height/2, 30, '#fde047');
            }
    });

    current.platforms.forEach(platform => {
      if (platform.isMoving) {
        platform.x += platform.vx || 0;
        if (platform.x <= 0 || platform.x + platform.width >= CANVAS_WIDTH) {
          platform.vx = -(platform.vx || 0);
        }
      }
    });

    if (current.platforms.length > 0 && current.platforms[0].y - current.cameraY > CANVAS_HEIGHT) {
        current.platforms.shift();
        const highestPlatformY = current.platforms[current.platforms.length - 1].y;

        const gapIncrease = current.difficultyLevel * PLATFORM_GAP_INCREASE_PER_LEVEL;
        const currentGap = Math.min(PLATFORM_MAX_GAP_CLAMP, PLATFORM_VERTICAL_GAP + gapIncrease);

        current.platforms.push(createPlatform(highestPlatformY - currentGap));
        current.score += 10;

        const newDifficultyLevel = Math.floor(current.score / DIFFICULTY_SCORE_INTERVAL);
        if (newDifficultyLevel > current.difficultyLevel) {
            current.difficultyLevel = newDifficultyLevel;
            createParticles(CANVAS_WIDTH/2, player.y - current.cameraY, 50, '#fde047');
        }
    }
    current.powerups = current.powerups.filter(p => p.y - current.cameraY < CANVAS_HEIGHT);

    ctx.save();
    ctx.translate(player.x, player.y - current.cameraY);
    ctx.fillStyle = '#00FFFF';
    if(current.activePowerUp.type === PowerUpType.SuperJump) {
        ctx.fillStyle = '#fde047';
        ctx.shadowColor = '#fde047';
    } else {
        ctx.shadowColor = '#00FFFF';
    }
    ctx.shadowBlur = 15;
    ctx.fillRect(0, 0, player.width, player.height);
    ctx.restore();


    current.platforms.forEach(platform => {
      ctx.fillStyle = platform.isMoving ? '#fde047' : '#a78bfa';
      ctx.shadowColor = platform.isMoving ? '#fde047' : '#a78bfa';
      ctx.shadowBlur = 10;
      ctx.fillRect(platform.x, platform.y - current.cameraY, platform.width, platform.height);
    });

    current.powerups.forEach(powerup => {
        ctx.fillStyle = '#fde047';
        ctx.shadowColor = '#fde047';
        ctx.shadowBlur = 15;
        const pulse = Math.sin(Date.now() * 0.005) * 2 + 2;
        ctx.beginPath();
        const centerX = powerup.x + powerup.width / 2;
        const centerY = powerup.y + powerup.height / 2 - current.cameraY;
        ctx.arc(centerX, centerY, powerup.width / 2 + pulse, 0, 2 * Math.PI);
        ctx.fill();
    });
    ctx.shadowBlur = 0;


    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.font = '32px Orbitron';
    ctx.textAlign = 'center';
    ctx.fillText(`${current.score}`, CANVAS_WIDTH / 2, 50);

    if (player.y - current.cameraY > CANVAS_HEIGHT) {
      onGameOver(current.score);
      cancelAnimationFrame(current.animationFrameId);
      return;
    }

    current.animationFrameId = requestAnimationFrame(gameLoop);
  }, [onGameOver, createPlatform, handleJump]);
  
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const key = e.key.toLowerCase();
    gameData.current.keysPressed[key] = true;
    if (key === ' ') {
      e.preventDefault();
      handleJump();
    }
  }, [handleJump]);

  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    gameData.current.keysPressed[e.key.toLowerCase()] = false;
  }, []);

  useEffect(() => {
    initGame();
    gameData.current.animationFrameId = requestAnimationFrame(gameLoop);
    
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.addEventListener('pointerdown', handleJump);
    }
    
    return () => {
      cancelAnimationFrame(gameData.current.animationFrameId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (canvas) {
        canvas.removeEventListener('pointerdown', handleJump);
      }
    };
  }, [initGame, gameLoop, handleKeyDown, handleKeyUp, handleJump]);

  return (
    <div className="flex flex-col items-center">
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        className="bg-black border-2 border-indigo-400 shadow-lg shadow-indigo-500/50 rounded-lg"
      />
    </div>
  );
};

export default Game;
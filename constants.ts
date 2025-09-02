export const CANVAS_WIDTH = 400;
export const CANVAS_HEIGHT = 600;

// Player settings
export const PLAYER_WIDTH = 30;
export const PLAYER_HEIGHT = 30;
export const PLAYER_JUMP_FORCE = -11; // Negative is up
export const GRAVITY = 0.4;
export const PLAYER_HORIZONTAL_SPEED = 4;

// Platform settings
export const PLATFORM_HEIGHT = 15;
export const PLATFORM_START_COUNT = 8;
export const PLATFORM_VERTICAL_GAP = 90;
export const PLATFORM_MIN_WIDTH = 80;
export const PLATFORM_MAX_WIDTH = 120;

// Power-up settings
export const POWERUP_CHANCE = 0.15; // 15% chance for a power-up to spawn on a new platform
export const POWERUP_SIZE = 20;
export const SUPER_JUMP_FORCE = -17;
export const POWERUP_DURATION = 300; // frames (~5 seconds at 60fps)

// Game difficulty
export const SCROLL_SPEED = 2;
export const DIFFICULTY_SCORE_INTERVAL = 500;
export const PLATFORM_WIDTH_REDUCTION_PER_LEVEL = 8;
export const PLATFORM_MIN_WIDTH_CLAMP = 40;
export const PLATFORM_MAX_WIDTH_CLAMP = 60;
export const PLATFORM_GAP_INCREASE_PER_LEVEL = 10;
export const PLATFORM_MAX_GAP_CLAMP = 150;

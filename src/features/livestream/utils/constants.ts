export const LAYOUT_CONSTANTS = {
  MAX_TILES_PER_PAGE: 25,
  MIN_TILE_WIDTH: 240,
  MAX_TILE_WIDTH: 640,
  ASPECT_RATIO: 16 / 9,
  TILE_GAP: 16,
  SIDEBAR_WIDTH: 320,
  CONTROL_BAR_HEIGHT: 80,
  CHAT_WIDTH: 360,
} as const;

export const ROLES = {
  TEACHER: 'teacher',
  STUDENT: 'student',
  INSTRUCTOR: 'instructor',
  MODERATOR: 'moderator',
} as const;

export const EMOJI_REACTIONS = [
  { emoji: '👍', label: 'Thumbs up' },
  { emoji: '❤️', label: 'Heart' },
  { emoji: '👏', label: 'Clap' },
  { emoji: '🎉', label: 'Party' },
  { emoji: '🔥', label: 'Fire' },
  { emoji: '✋', label: 'Hand raise' },
] as const;

export const QUALITY_PRESETS = {
  LOW: { width: 320, height: 180, frameRate: 15 },
  MEDIUM: { width: 640, height: 360, frameRate: 24 },
  HIGH: { width: 1280, height: 720, frameRate: 30 },
} as const;

export const NETWORK_QUALITY_LABELS = {
  0: 'No connection',
  1: 'Poor',
  2: 'Bad',
  3: 'Fair',
  4: 'Good',
  5: 'Excellent',
} as const;

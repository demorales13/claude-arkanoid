// Cada nivel es un array de BLOCK_ROWS strings de longitud BLOCK_COLS.
// 'X' = bloque presente en esa celda, '.' = hueco (sin bloque).
// El color de cada fila lo sigue decidiendo ROW_COLORS (blocks.js), igual en los 3 niveles.

const LEVELS = [
  // Nivel 1 — cuadrícula completa (igual que el MVP actual)
  [
    'XXXXXXXXXX',
    'XXXXXXXXXX',
    'XXXXXXXXXX',
    'XXXXXXXXXX',
    'XXXXXXXXXX',
    'XXXXXXXXXX',
  ],
  // Nivel 2 — hueco en forma de diamante en el centro
  [
    'XXXXXXXXXX',
    'XXXX..XXXX',
    'XXX....XXX',
    'XXX....XXX',
    'XXXX..XXXX',
    'XXXXXXXXXX',
  ],
  // Nivel 3 — tablero de ajedrez (más disperso, más difícil de encadenar golpes)
  [
    'X.X.X.X.X.',
    '.X.X.X.X.X',
    'X.X.X.X.X.',
    '.X.X.X.X.X',
    'X.X.X.X.X.',
    '.X.X.X.X.X',
  ],
];

const TOTAL_LEVELS = LEVELS.length;

function isLastLevel( level ) {
  return level >= TOTAL_LEVELS;
}

function goToNextLevel() {
  GameState.level += 1;
  setBallSpeedForLevel( GameState.level );
  resetPaddle();
  resetBall();
  createBlocks( GameState.level );
  GameState.screen = 'playing';
}

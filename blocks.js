const BLOCK_ROWS = 6;
const BLOCK_COLS = 10;
const BLOCK_WIDTH = 76;
const BLOCK_HEIGHT = 26;
const BLOCK_GAP = 4;
const BLOCK_TOP_OFFSET = 60;
const BLOCK_POINTS = 10;

const ROW_COLORS = [ 'red', 'yellow', 'cyan', 'magenta', 'hotpink', 'green' ];

const BREAK_SOUND_SRC = 'assets/sounds/break-sound.mp3';

// Precarga el archivo en la caché del navegador para evitar latencia en la primera reproducción; el playback en sí sigue usando new Audio() por evento.
new Audio( BREAK_SOUND_SRC );

let Blocks = [];
let Explosions = [];

function playBreakSound() {
  if ( GameState.muted ) return;
  const audio = new Audio( BREAK_SOUND_SRC );
  audio.volume = SOUND_VOLUME;
  audio.play().catch( () => {} );
}

function createBlocks( level ) {
  const gridWidth = BLOCK_COLS * BLOCK_WIDTH + ( BLOCK_COLS - 1 ) * BLOCK_GAP;
  const leftOffset = ( CANVAS_WIDTH - gridWidth ) / 2;
  const layout = LEVELS[ level - 1 ];

  Blocks = [];
  for ( let row = 0; row < BLOCK_ROWS; row++ ) {
    for ( let col = 0; col < BLOCK_COLS; col++ ) {
      if ( layout[ row ][ col ] !== 'X' ) continue;

      Blocks.push( {
        row, col,
        color: ROW_COLORS[ row ],
        x: leftOffset + col * ( BLOCK_WIDTH + BLOCK_GAP ),
        y: BLOCK_TOP_OFFSET + row * ( BLOCK_HEIGHT + BLOCK_GAP ),
        alive: true,
      } );
    }
  }

  Explosions = [];
}

function spawnExplosion( block, now ) {
  Explosions.push( {
    x: block.x,
    y: block.y,
    width: BLOCK_WIDTH,
    height: BLOCK_HEIGHT,
    color: block.color,
    startTime: now,
  } );
}

function allBlocksDestroyed() {
  return Blocks.every( block => !block.alive );
}

function drawBlocks( ctx ) {
  for ( const block of Blocks ) {
    if ( !block.alive ) continue;
    drawSprite( ctx, `block_${ block.color }`, block.x, block.y, BLOCK_WIDTH, BLOCK_HEIGHT );
  }
}

function shiftExplosions( delta ) {
  for ( const explosion of Explosions ) {
    explosion.startTime += delta;
  }
}

function updateExplosions( now ) {
  Explosions = Explosions.filter( explosion => now - explosion.startTime < EXPLOSION_DURATION );
}

function drawExplosions( ctx, now ) {
  for ( const explosion of Explosions ) {
    const elapsed = now - explosion.startTime;
    const frameIndex = Math.min( 3, Math.max( 0, Math.floor( elapsed / ( EXPLOSION_DURATION / 4 ) ) ) );
    const frame = EXPLOSION_FRAMES[ explosion.color ][ frameIndex ];
    drawFrame( ctx, frame, explosion.x, explosion.y, explosion.width, explosion.height );
  }
}

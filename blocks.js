const BLOCK_ROWS = 6;
const BLOCK_COLS = 10;
const BLOCK_WIDTH = 76;
const BLOCK_HEIGHT = 26;
const BLOCK_GAP = 4;
const BLOCK_TOP_OFFSET = 60;
const BLOCK_POINTS = 10;

const ROW_COLORS = [ 'red', 'yellow', 'cyan', 'magenta', 'hotpink', 'green' ];

let Blocks = [];

function createBlocks() {
  const gridWidth = BLOCK_COLS * BLOCK_WIDTH + ( BLOCK_COLS - 1 ) * BLOCK_GAP;
  const leftOffset = ( CANVAS_WIDTH - gridWidth ) / 2;

  Blocks = [];
  for ( let row = 0; row < BLOCK_ROWS; row++ ) {
    for ( let col = 0; col < BLOCK_COLS; col++ ) {
      Blocks.push( {
        row, col,
        color: ROW_COLORS[ row ],
        x: leftOffset + col * ( BLOCK_WIDTH + BLOCK_GAP ),
        y: BLOCK_TOP_OFFSET + row * ( BLOCK_HEIGHT + BLOCK_GAP ),
        alive: true,
      } );
    }
  }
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

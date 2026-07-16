const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;

const GameState = {
  screen: 'start',   // 'start' | 'playing' | 'paused' | 'gameover' | 'win'
  score: 0,
  lives: 3,
};

function drawStartScreen( ctx ) {
  ctx.fillStyle = '#000';
  ctx.fillRect( 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT );

  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';

  ctx.font = 'bold 48px sans-serif';
  ctx.fillText( 'ARKANOID', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 20 );

  ctx.font = '20px sans-serif';
  ctx.fillText( 'Pulsa una tecla para empezar', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 30 );
}

function drawHUD( ctx ) {
  ctx.fillStyle = '#fff';
  ctx.font = '18px sans-serif';

  ctx.textAlign = 'left';
  ctx.fillText( `Puntuación: ${ GameState.score }`, 16, 30 );

  ctx.textAlign = 'right';
  ctx.fillText( `Vidas: ${ GameState.lives }`, CANVAS_WIDTH - 16, 30 );
}

function update() {
  if ( GameState.screen === 'playing' ) {
    updatePaddle();
    updateBall();
  }
}

function draw( ctx ) {
  if ( GameState.screen === 'start' ) {
    drawStartScreen( ctx );
    return;
  }

  ctx.fillStyle = '#000';
  ctx.fillRect( 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT );

  if ( GameState.screen === 'playing' ) {
    drawBlocks( ctx );
    drawPaddle( ctx );
    drawBall( ctx );
    drawHUD( ctx );
  }
}

function handleKeyDown( e ) {
  if ( GameState.screen === 'start' ) {
    resetBall();
    createBlocks();
    GameState.screen = 'playing';
  }
}

document.addEventListener( 'keydown', handleKeyDown );

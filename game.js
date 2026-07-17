const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;

const GameState = {
  screen: 'start',   // 'start' | 'playing' | 'paused' | 'levelup' | 'gameover' | 'win'
  score: 0,
  lives: 3,
  muted: false,
  level: 1,
};

let pauseStartTime = null;

const RESTART_BUTTON = {
  x: CANVAS_WIDTH / 2 - 90,
  y: CANVAS_HEIGHT / 2 + 60,
  width: 180,
  height: 50,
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

  ctx.textAlign = 'center';
  ctx.fillText( `Nivel: ${ GameState.level }`, CANVAS_WIDTH / 2, 30 );

  ctx.font = '14px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText( `Sonido: ${ GameState.muted ? 'OFF' : 'ON' }`, CANVAS_WIDTH - 16, 50 );
}

function drawPauseOverlay( ctx ) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.fillRect( 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT );

  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 48px sans-serif';
  ctx.fillText( 'PAUSA', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 );
}

function drawRestartButton( ctx ) {
  ctx.fillStyle = '#2a7';
  ctx.fillRect( RESTART_BUTTON.x, RESTART_BUTTON.y, RESTART_BUTTON.width, RESTART_BUTTON.height );

  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText( 'Reiniciar', RESTART_BUTTON.x + RESTART_BUTTON.width / 2, RESTART_BUTTON.y + RESTART_BUTTON.height / 2 );
  ctx.textBaseline = 'alphabetic';
}

function drawWinScreen( ctx ) {
  ctx.fillStyle = '#000';
  ctx.fillRect( 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT );

  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 48px sans-serif';
  ctx.fillText( '¡VICTORIA!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 60 );

  ctx.font = '24px sans-serif';
  ctx.fillText( `Puntuación final: ${ GameState.score }`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 10 );

  drawRestartButton( ctx );
}

function drawLevelUpScreen( ctx ) {
  ctx.fillStyle = '#000';
  ctx.fillRect( 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT );

  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 48px sans-serif';
  ctx.fillText( `¡Nivel ${ GameState.level } superado!`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 20 );

  ctx.font = '20px sans-serif';
  ctx.fillText( 'Pulsa una tecla para continuar', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 30 );
}

function drawGameOverScreen( ctx ) {
  ctx.fillStyle = '#000';
  ctx.fillRect( 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT );

  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 48px sans-serif';
  ctx.fillText( 'GAME OVER', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 60 );

  ctx.font = '24px sans-serif';
  ctx.fillText( `Puntuación final: ${ GameState.score }`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 10 );

  drawRestartButton( ctx );
}

function resetGame() {
  GameState.score = 0;
  GameState.lives = 3;
  GameState.level = 1;
  resetPaddle();
  setBallSpeedForLevel( GameState.level );
  resetBall();
  createBlocks( GameState.level );
  GameState.screen = 'playing';
}

function isInsideRestartButton( x, y ) {
  return x >= RESTART_BUTTON.x && x <= RESTART_BUTTON.x + RESTART_BUTTON.width &&
    y >= RESTART_BUTTON.y && y <= RESTART_BUTTON.y + RESTART_BUTTON.height;
}

function handleCanvasClick( e ) {
  if ( GameState.screen !== 'win' && GameState.screen !== 'gameover' ) return;

  const rect = canvas.getBoundingClientRect();
  const x = ( e.clientX - rect.left ) * ( canvas.width / rect.width );
  const y = ( e.clientY - rect.top ) * ( canvas.height / rect.height );

  if ( isInsideRestartButton( x, y ) ) {
    resetGame();
  }
}

function update( timestamp ) {
  if ( GameState.screen === 'playing' ) {
    updatePaddle();
    updateBall( timestamp );
    updateExplosions( timestamp );

    if ( GameState.lives <= 0 ) {
      GameState.screen = 'gameover';
      return;
    }

    if ( allBlocksDestroyed() && Explosions.length === 0 ) {
      GameState.screen = isLastLevel( GameState.level ) ? 'win' : 'levelup';
    }
  }
}

function draw( ctx, timestamp ) {
  if ( GameState.screen === 'start' ) {
    drawStartScreen( ctx );
    return;
  }

  if ( GameState.screen === 'win' ) {
    drawWinScreen( ctx );
    return;
  }

  if ( GameState.screen === 'levelup' ) {
    drawLevelUpScreen( ctx );
    return;
  }

  if ( GameState.screen === 'gameover' ) {
    drawGameOverScreen( ctx );
    return;
  }

  ctx.fillStyle = '#000';
  ctx.fillRect( 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT );

  if ( GameState.screen === 'playing' || GameState.screen === 'paused' ) {
    drawBlocks( ctx );
    drawExplosions( ctx, timestamp );
    drawPaddle( ctx );
    drawBall( ctx );
    drawHUD( ctx );
  }

  if ( GameState.screen === 'paused' ) {
    drawPauseOverlay( ctx );
  }
}

function handleKeyDown( e ) {
  if ( e.key === 's' || e.key === 'S' ) {
    GameState.muted = !GameState.muted;
    return;
  }

  if ( GameState.screen === 'start' ) {
    setBallSpeedForLevel( GameState.level );
    resetBall();
    createBlocks( GameState.level );
    GameState.screen = 'playing';
    return;
  }

  if ( GameState.screen === 'levelup' ) {
    goToNextLevel();
    return;
  }

  if ( e.key === 'p' || e.key === 'P' ) {
    if ( GameState.screen === 'playing' ) {
      GameState.screen = 'paused';
      pauseStartTime = performance.now();
    } else if ( GameState.screen === 'paused' ) {
      GameState.screen = 'playing';
      shiftExplosions( performance.now() - pauseStartTime );
      pauseStartTime = null;
    }
  }
}

document.addEventListener( 'keydown', handleKeyDown );

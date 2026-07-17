const Ball = {
  x: 400, y: 552,
  radius: 8,
  dx: 4, dy: -4,
  speed: 5.6,
};

const BASE_BALL_SPEED = 5.6;           // velocidad del nivel 1 (igual que hoy)
const SPEED_INCREASE_PER_LEVEL = 0.05; // +5% de velocidad por cada nivel

const BALL_MAX_BOUNCE_ANGLE = Math.PI / 3; // 60°, ángulo máximo de salida en los bordes de la paleta

const BOUNCE_SOUND_SRC = 'assets/sounds/ball-bounce.mp3';
const SOUND_VOLUME = 0.5;

// Precarga el archivo en la caché del navegador para evitar latencia en la primera reproducción; el playback en sí sigue usando new Audio() por evento.
new Audio( BOUNCE_SOUND_SRC );

function playBounceSound() {
  if ( GameState.muted ) return;
  const audio = new Audio( BOUNCE_SOUND_SRC );
  audio.volume = SOUND_VOLUME;
  audio.play().catch( () => {} );
}

function setBallSpeedForLevel( level ) {
  Ball.speed = BASE_BALL_SPEED * Math.pow( 1 + SPEED_INCREASE_PER_LEVEL, level - 1 );
}

function resetBall() {
  Ball.x = Paddle.x + Paddle.width / 2;
  Ball.y = Paddle.y - Ball.radius;
  Ball.dx = Ball.speed * Math.SQRT1_2;
  Ball.dy = -Ball.speed * Math.SQRT1_2;
}

function updateBall( now ) {
  Ball.x += Ball.dx;
  Ball.y += Ball.dy;

  if ( Ball.x - Ball.radius <= 0 ) {
    Ball.x = Ball.radius;
    Ball.dx = -Ball.dx;
    playBounceSound();
  } else if ( Ball.x + Ball.radius >= CANVAS_WIDTH ) {
    Ball.x = CANVAS_WIDTH - Ball.radius;
    Ball.dx = -Ball.dx;
    playBounceSound();
  }

  if ( Ball.y - Ball.radius <= 0 ) {
    Ball.y = Ball.radius;
    Ball.dy = -Ball.dy;
    playBounceSound();
  }

  checkBlockCollision( now );
  checkPaddleCollision();

  if ( Ball.y - Ball.radius > CANVAS_HEIGHT ) {
    GameState.lives -= 1;
    resetBall();
  }
}

function checkBlockCollision( now ) {
  for ( const block of Blocks ) {
    if ( !block.alive ) continue;

    const closestX = Math.max( block.x, Math.min( Ball.x, block.x + BLOCK_WIDTH ) );
    const closestY = Math.max( block.y, Math.min( Ball.y, block.y + BLOCK_HEIGHT ) );
    const dx = Ball.x - closestX;
    const dy = Ball.y - closestY;

    if ( dx * dx + dy * dy > Ball.radius * Ball.radius ) continue;

    block.alive = false;
    GameState.score += BLOCK_POINTS;
    spawnExplosion( block, now );
    playBreakSound();

    const overlapLeft = ( Ball.x + Ball.radius ) - block.x;
    const overlapRight = ( block.x + BLOCK_WIDTH ) - ( Ball.x - Ball.radius );
    const overlapTop = ( Ball.y + Ball.radius ) - block.y;
    const overlapBottom = ( block.y + BLOCK_HEIGHT ) - ( Ball.y - Ball.radius );

    const minOverlapX = Math.min( overlapLeft, overlapRight );
    const minOverlapY = Math.min( overlapTop, overlapBottom );

    if ( minOverlapX < minOverlapY ) {
      Ball.dx = -Ball.dx;
    } else {
      Ball.dy = -Ball.dy;
    }

    break;
  }
}

function checkPaddleCollision() {
  const hitsPaddle =
    Ball.dy > 0 &&
    Ball.y + Ball.radius >= Paddle.y &&
    Ball.y + Ball.radius <= Paddle.y + Paddle.height &&
    Ball.x + Ball.radius >= Paddle.x &&
    Ball.x - Ball.radius <= Paddle.x + Paddle.width;

  if ( !hitsPaddle ) return;

  const paddleCenter = Paddle.x + Paddle.width / 2;
  const relativeIntersect = ( Ball.x - paddleCenter ) / ( Paddle.width / 2 );
  const clampedIntersect = Math.max( -1, Math.min( 1, relativeIntersect ) );
  const bounceAngle = clampedIntersect * BALL_MAX_BOUNCE_ANGLE;

  Ball.dx = Ball.speed * Math.sin( bounceAngle );
  Ball.dy = -Ball.speed * Math.cos( bounceAngle );
  Ball.y = Paddle.y - Ball.radius;

  playBounceSound();
}

function drawBall( ctx ) {
  drawSprite( ctx, 'ball', Ball.x - Ball.radius, Ball.y - Ball.radius, Ball.radius * 2, Ball.radius * 2 );
}

const Ball = {
  x: 400, y: 552,
  radius: 8,
  dx: 4, dy: -4,
  speed: 5.6,
};

const BALL_MAX_BOUNCE_ANGLE = Math.PI / 3; // 60°, ángulo máximo de salida en los bordes de la paleta

function resetBall() {
  Ball.x = Paddle.x + Paddle.width / 2;
  Ball.y = Paddle.y - Ball.radius;
  Ball.dx = 4;
  Ball.dy = -4;
}

function updateBall() {
  Ball.x += Ball.dx;
  Ball.y += Ball.dy;

  if ( Ball.x - Ball.radius <= 0 ) {
    Ball.x = Ball.radius;
    Ball.dx = -Ball.dx;
  } else if ( Ball.x + Ball.radius >= CANVAS_WIDTH ) {
    Ball.x = CANVAS_WIDTH - Ball.radius;
    Ball.dx = -Ball.dx;
  }

  if ( Ball.y - Ball.radius <= 0 ) {
    Ball.y = Ball.radius;
    Ball.dy = -Ball.dy;
  }

  checkPaddleCollision();

  if ( Ball.y - Ball.radius > CANVAS_HEIGHT ) {
    GameState.lives -= 1;
    console.log( 'Vidas restantes:', GameState.lives ); // temporal, se sustituye por el HUD en el paso 8
    resetBall();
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
}

function drawBall( ctx ) {
  drawSprite( ctx, 'ball', Ball.x - Ball.radius, Ball.y - Ball.radius, Ball.radius * 2, Ball.radius * 2 );
}

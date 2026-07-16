const Paddle = {
  x: 340, y: 560,
  width: 120, height: 16,
  speed: 7,
};

const paddleKeys = {
  left: false,
  right: false,
};

function handlePaddleKeyDown( e ) {
  if ( e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A' ) paddleKeys.left = true;
  if ( e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D' ) paddleKeys.right = true;
}

function handlePaddleKeyUp( e ) {
  if ( e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A' ) paddleKeys.left = false;
  if ( e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D' ) paddleKeys.right = false;
}

document.addEventListener( 'keydown', handlePaddleKeyDown );
document.addEventListener( 'keyup', handlePaddleKeyUp );

function resetPaddle() {
  Paddle.x = 340;
  Paddle.y = 560;
}

function updatePaddle() {
  if ( paddleKeys.left ) Paddle.x -= Paddle.speed;
  if ( paddleKeys.right ) Paddle.x += Paddle.speed;

  if ( Paddle.x < 0 ) Paddle.x = 0;
  if ( Paddle.x + Paddle.width > CANVAS_WIDTH ) Paddle.x = CANVAS_WIDTH - Paddle.width;
}

function drawPaddle( ctx ) {
  drawSprite( ctx, 'paddle', Paddle.x, Paddle.y, Paddle.width, Paddle.height );
}

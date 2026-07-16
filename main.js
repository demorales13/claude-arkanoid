const canvas = document.getElementById( 'game' );
const ctx = canvas.getContext( '2d' );

canvas.addEventListener( 'click', handleCanvasClick );

function loop() {
  update();
  draw( ctx );
  requestAnimationFrame( loop );
}

loadSpritesheet( () => {
  requestAnimationFrame( loop );
} );

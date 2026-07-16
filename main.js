const canvas = document.getElementById( 'game' );
const ctx = canvas.getContext( '2d' );

function loop() {
  update();
  draw( ctx );
  requestAnimationFrame( loop );
}

loadSpritesheet( () => {
  requestAnimationFrame( loop );
} );

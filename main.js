const canvas = document.getElementById( 'game' );
const ctx = canvas.getContext( '2d' );

canvas.addEventListener( 'click', handleCanvasClick );

function loop( timestamp ) {
  update( timestamp );
  draw( ctx, timestamp );
  requestAnimationFrame( loop );
}

loadSpritesheet( () => {
  requestAnimationFrame( loop );
} );

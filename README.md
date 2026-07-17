## Juego de Arkanoid!

Un juego de Arkanoid/Breakout construido con HTML, CSS y JavaScript puro, **sin dependencias**.

### Cómo jugar

Abre `index.html` en el navegador (o sirve la carpeta con cualquier servidor estático).

**Controles:**

- `←` / `→` — mover la paleta.
- `P` — pausar / reanudar.
- `S` — silenciar / activar sonido.
- Cualquier tecla — empezar la partida, avanzar de nivel o reiniciar tras game over / victoria.

### Funcionalidades implementadas

- Paleta controlada por teclado y física de la bola con rebote variable según el punto de impacto.
- 3 vidas, puntuación y pantallas de inicio, pausa, victoria y game over.
- Animación de destrucción de bloques (explosión de 4 frames).
- Efectos de sonido de rebote y rotura de bloques, con silencio mediante `S`.
- 3 niveles fijos con distintos patrones de huecos, indicador de nivel en el HUD, pantalla de transición entre niveles y velocidad de la bola que aumenta un 5% por nivel.

Consulta `specs/` para el historial detallado de cada funcionalidad y `CLAUDE.md` para la arquitectura del código.

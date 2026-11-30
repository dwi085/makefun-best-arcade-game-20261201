// Emberfall — input.js
// Keyboard + mouse, answered in the same frame the game reads them.

export class Input {
  constructor(canvas) {
    this.left = false;
    this.right = false;
    this.mouseX = null; // canvas pixels, null until the mouse moves over the game
    this.pressedStart = false; // Enter / Space edge
    this.pressedPause = false; // P edge
    this.pressedMute = false; // M edge
    this.pressedRestart = false; // R edge

    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      switch (e.code) {
        case 'ArrowLeft':
        case 'KeyA':
          this.left = true;
          e.preventDefault();
          break;
        case 'ArrowRight':
        case 'KeyD':
          this.right = true;
          e.preventDefault();
          break;
        case 'Enter':
        case 'Space':
          this.pressedStart = true;
          e.preventDefault();
          break;
        case 'KeyP':
          this.pressedPause = true;
          break;
        case 'KeyM':
          this.pressedMute = true;
          break;
        case 'KeyR':
          this.pressedRestart = true;
          break;
        default:
          break;
      }
    });

    window.addEventListener('keyup', (e) => {
      switch (e.code) {
        case 'ArrowLeft':
        case 'KeyA':
          this.left = false;
          break;
        case 'ArrowRight':
        case 'KeyD':
          this.right = false;
          break;
        default:
          break;
      }
    });

    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
      this.mouseX = Math.max(0, Math.min(canvas.width, x));
    });

    canvas.addEventListener('mousedown', () => {
      this.pressedStart = true;
    });

    // If the window loses focus, stop drifting.
    window.addEventListener('blur', () => {
      this.left = false;
      this.right = false;
    });
  }

  // The game calls this once per frame and clears the edges it consumed.
  consume() {
    const edges = {
      start: this.pressedStart,
      pause: this.pressedPause,
      mute: this.pressedMute,
      restart: this.pressedRestart,
    };
    this.pressedStart = false;
    this.pressedPause = false;
    this.pressedMute = false;
    this.pressedRestart = false;
    return edges;
  }

  // -1, 0 or +1 from the held keys; mouse overrides when it moved recently.
  axis() {
    return (this.right ? 1 : 0) - (this.left ? 1 : 0);
  }
}

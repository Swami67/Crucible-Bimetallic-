// js/input.js — Keyboard & Mouse input manager

export const input = {
  keys: new Set(),
  justPressed: new Set(),
  mouse: {
    x: 0,
    y: 0,
    isDown: false,
    justClicked: false,
  },
};

/**
 * Attaches keyboard and mouse listeners to the window and canvas.
 * Mouse coordinates are mapped into canvas pixel space (960x540) even if CSS scales the canvas.
 */
export function initInput(canvas) {
  window.addEventListener("keydown", (e) => {
    const code = e.code;

    // Prevent arrow keys and Space from scrolling the page
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code)) {
      e.preventDefault();
    }

    if (!input.keys.has(code)) {
      input.justPressed.add(code);
    }
    input.keys.add(code);
  });

  window.addEventListener("keyup", (e) => {
    input.keys.delete(e.code);
  });

  // Clear stuck keys if the browser window loses focus
  window.addEventListener("blur", () => {
    input.keys.clear();
    input.justPressed.clear();
    input.mouse.isDown = false;
  });

  const updateMousePos = (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    input.mouse.x = (e.clientX - rect.left) * scaleX;
    input.mouse.y = (e.clientY - rect.top) * scaleY;
  };

  canvas.addEventListener("mousemove", updateMousePos);

  canvas.addEventListener("mousedown", (e) => {
    if (e.button !== 0) return;
    updateMousePos(e);
    input.mouse.isDown = true;
    input.mouse.justClicked = true;
  });

  window.addEventListener("mouseup", (e) => {
    if (e.button !== 0) return;
    input.mouse.isDown = false;
  });
}

/**
 * Helpers for readable controls in player/game code
 */
export function isMovingLeft() {
  return input.keys.has("KeyA") || input.keys.has("ArrowLeft");
}

export function isMovingRight() {
  return input.keys.has("KeyD") || input.keys.has("ArrowRight");
}

export function isJumpPressed() {
  return (
    input.justPressed.has("KeyW") ||
    input.justPressed.has("ArrowUp") ||
    input.justPressed.has("Space")
  );
}

export function isInteractPressed() {
  return input.justPressed.has("KeyE") || input.mouse.justClicked;
}

/**
 * Must be called at the end of every update() frame so single-tap actions
 * only trigger once per key press or mouse click.
 */
export function clearFrameInputs() {
  input.justPressed.clear();
  input.mouse.justClicked = false;
}

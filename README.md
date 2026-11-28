# Canvas 2D Paint

Practical assignment for CS620: experimenting with the Canvas 2D Web API.
Author: Maksym Lysak

## How to run

Open `index.html` in a browser. No libraries or build step needed.

## Features

- Brush and eraser (free drawing with `beginPath`, `moveTo`, `lineTo`, `stroke`)
- Line, rectangle and circle tools with live preview while dragging
  (`getImageData` / `putImageData`)
- Color picker, brush size, filled or outlined shapes
- Undo (button or Ctrl+Z), clear canvas
- Save drawing as PNG (`canvas.toDataURL`)
- "Draw demo" button that shows more of the API: linear gradient, shadows,
  bezier curves, `save`/`restore`, `translate`/`rotate`, and text

## Files

- `index.html` – page layout and toolbar
- `style.css` – styles
- `script.js` – all drawing logic

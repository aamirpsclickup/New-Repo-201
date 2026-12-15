# Cut the Fruits — SCRUM-15

An original dependency-free 2D arcade game built with HTML5 Canvas, CSS, and vanilla JavaScript.

## Launch

Open `index.html` directly in a current desktop or mobile browser. No server, build step, sign-in, or installation is required.

## Controls

Press **Start Game**, then hold and swipe with a mouse, finger, or stylus. Slice fruit for 10 points. Slicing multiple fruits in one continuous swipe awards a combo bonus. Avoid bombs and do not miss three fruits. Use the speaker button to mute or unmute audio.

## Files

- `index.html` — game UI and canvas
- `styles.css` — responsive layout and touch-friendly styling
- `script.js` — game loop, physics, path slicing, scoring, effects, Web Audio, and persistence

No external assets are required; visuals are drawn on Canvas and sound effects are synthesized with Web Audio.

## Verification results

Static implementation review completed for SCRUM-15:

| Check | Result | Evidence |
| --- | --- | --- |
| Mouse/touch/stylus slicing | Pass (code review) | Pointer Events, pointer capture, `touch-action: none`, and segment-to-circle collision detection |
| Fast swipe detection | Pass (code review) | Every pointer movement tests the complete segment between consecutive samples |
| Score once per fruit | Pass (code review) | Objects are marked `sliced` and removed after scoring |
| Scoring and continuous-swipe combos | Pass (code review) | 10 points per fruit plus a multi-hit bonus at pointer release |
| Bomb game over | Pass (code review) | Bomb collision calls `endGame` immediately |
| Three-miss game over | Pass (code review) | Unsliced off-screen fruits increment misses; the third ends the round |
| Replay/reset | Pass (code review) | New rounds clear score, misses, objects, effects, trail, and timers |
| High-score persistence | Pass (code review) | High score is read from and written to `localStorage` |
| Fruit halves, juice, audio, mute | Pass (code review) | Animated effects and user-gesture-unlocked Web Audio are implemented |
| Responsive canvas/animation loop | Pass (code review) | DPR-aware resizing and `requestAnimationFrame` are used |
| Chrome, Edge, Firefox, Safari desktop | Not run in connector environment | Manual browser execution required |
| Android Chrome and mobile Safari | Not run in connector environment | Manual device execution required |
| Frame rate | Not measured | No performance instrumentation/device run was available |

The implementation uses broadly supported Canvas, Pointer Events, Web Audio, and Web Storage APIs. Browser compatibility and frame rate are not claimed beyond the code review because they were not measured in the connector environment.

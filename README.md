# Arcade Station (Main Project)

This is the main, production-ready version of the 3D Arcade Games Engine. It features full unified inputs, advanced interaction layers, and the largest collection of games.

## Key Features

* **Advanced Input Manager**: Unified control schema supporting:
  * **Pointer/Touch clicks** with 3D raycasting onto the grid.
  * **Keyboard navigation** (Arrows / `WASD` + Space/Enter) translating directly to cursor movement and actions.
  * **Swipe-to-Swap** gestures via raycast start/end tracking (ideal for Match-3 games).
* **Grid Highlight & Cursor Systems**:
  * Advanced `GridCursorInteraction` that handles selections, clearings, and automatic tile lightness highlighting.
  * `TileSwapInteraction` for sliding tiles.
* **Base Game Architectures**:
  * `SelectAndSwapGameModel` to easily implement board/grid swapping logic.
  * `GridGameModel` and others.
* **49 Built-in Games**: Includes advanced game versions like `Match3V3.ts`, `Orbito.ts`, `VectorZero.ts`, and full keyboard debug setups.

## Deployment Details
* **Repository Name**: `arcade-station`
* **Deployed Path**: [https://10xvick.github.io/games/arcade-station/](https://10xvick.github.io/games/arcade-station/)

## Main Entry points
* App container coordinator: [App.ts](file:///Users/vishalsingh/tmp/arcade-engine-basic/arcade-station/src/App.ts)
* Input orchestration: [InputManager.ts](file:///Users/vishalsingh/tmp/arcade-engine-basic/arcade-station/src/engine/core/InputManager.ts)
* Game definitions & loaders: [GameRegistry.ts](file:///Users/vishalsingh/tmp/arcade-engine-basic/arcade-station/src/GameRegistry.ts)

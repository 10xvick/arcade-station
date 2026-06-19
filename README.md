# Arcade Station

Arcade Station is a modular, web-based game engine and collection featuring a wide array of classic and puzzle games built with TypeScript and Vite.

## Project Overview

This repository contains a robust game engine designed to support various game types, including grid-based and interaction-heavy titles. The engine handles rendering, input management, sound, and scene entities.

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

## Development

* **Framework:** Built using Vite for fast development and bundling.
* **Language:** Written in TypeScript.
* **Styling:** Uses Tailwind CSS for UI components.
* **Configuration:** Includes `tsconfig.json` and dedicated Vite configuration files.

## File Structure Highlights

* `/src/engine/`: Core engine logic (core, debug, features, types, utils).
* `/src/games/`: Individual game implementations.
* `/src/components/`: Reusable UI elements, including virtual controls and debug interfaces.

## Deployment

* **Repository Name**: `arcade-station`
* **Deployed Path**: [https://10xvick.github.io/games/arcade-station/](https://10xvick.github.io/games/arcade-station/)

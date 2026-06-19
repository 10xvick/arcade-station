# Arcade Station

Arcade Station is a modular, web-based game engine and collection featuring a wide array of classic and puzzle games built with TypeScript and Vite.

## Project Overview

This repository contains a robust game engine designed to support various game types, including grid-based and interaction-heavy titles. The engine handles rendering, input management, sound, and scene entities.

### Key Features

* **Modular Architecture:** Centralized engine core managing game loops, collision detection, and rendering.


* **Extensive Game Library:** Includes implementations of numerous classic games such as:
* **Action/Arcade:** Pacman, Space Invaders, Arkanoid, Bomberman, LodeRunner.


* **Puzzle/Strategy:** 2048, Tetris, Sudoku, Minesweeper, Sokoban, Mahjong Solitaire, Connect4, Reversi, Ludo, and many others.




* **Engine Core Capabilities:**
* **Interaction Systems:** Includes systems for directional movement, grid cursors, and tile swapping.


* **Advanced Rendering:** Utilizes `GameRenderer`, `PostProcessor`, and `Menu3D` components.





## Development

* **Framework:** Built using Vite for fast development and bundling.


* **Language:** Written in TypeScript.


* **Styling:** Uses Tailwind CSS for UI components.


* **Configuration:** Includes `tsconfig.json` and dedicated Vite configuration files.



## File Structure Highlights

* `/src/engine/`: Core engine logic (core, debug, features, types, utils).


* `/src/games/`: Individual game implementations.


* `/src/components/`: Reusable UI elements, including virtual controls and debug interfaces.



---

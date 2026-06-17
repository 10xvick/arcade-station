import { GameModel } from './GameModel';
import type { GameItem, InputAction, SoundEmitter } from '../engine/types';
import * as THREE from 'three';
import { TileSwapInteraction } from '../engine/features/interactionSystems/TileSwapInteraction';

const NUM_COLORS = 5;

// Visual types
const TYPE_CURSOR = 100;
const TYPE_SELECTED_CURSOR = 101;

/**
 * A game designed to demonstrate various input handling techniques.
 * - Keyboard: Arrow keys move cursor. Space selects a tile.
 * - Touch: Tap a tile to move the cursor and select it.
 *
 * Once a tile is selected:
 * - Keyboard: Arrows swap the selected tile with its neighbor. Space on another tile swaps them.
 * - Touch: Swipe in a direction to swap with a neighbor. Tap another tile to swap.
 * - Tapping/Spacing the selected tile again changes its color.
 */
export default class InputTest extends GameModel {
    grid: (GameItem | null)[][] = [];
    interaction: TileSwapInteraction;
    public readonly supportsSwipeSwap = true;

    constructor(audio?: SoundEmitter) {
        super(4,4, 'inputtest', audio);
        this.interaction = new TileSwapInteraction({
            width: this.width,
            height: this.height,
            onSwap: (pos1, pos2) => {
                if (this.grid[pos1.x]?.[pos1.y] && this.grid[pos2.x]?.[pos2.y]) {
                    this.swapTiles(pos1, pos2);
                    this.audio.playMatch();
                } else {
                    this.audio.playTone(150, 'sawtooth', 0.1);
                }
                this.emit();
            },
            onColorChange: (pos) => {
                this.changeTileColor(pos.x, pos.y);
                this.audio.playSelect();
                this.emit();
            },
            onCursorMove: () => { this.audio.playMove(); this.emit(); },
            onSelect: () => { this.audio.playSelect(); this.emit(); },
            onDeselect: () => { this.audio.playTone(200, 'sine', 0.1); this.emit(); },
            onInvalidMove: () => this.audio.playTone(150, 'sawtooth', 0.1),
            tileExists: (x, y) => !!this.grid[x]?.[y],
        });
    }

    start() {
        this.level = 1;
        this.startLevel();
    }

    startLevel() {
        this.isGameOver = false;

        const newSize = 4 + this.level;
        this.resize(newSize, newSize);
        // The interaction system needs to know about the new grid dimensions for cursor bounds.
        this.interaction.updateConfig({ width: newSize, height: newSize });

        this.grid = Array(this.width).fill(null).map(() => Array(this.height).fill(null));
        this.interaction.cursor = { x: Math.floor(this.width / 2), y: Math.floor(this.height / 2) };

        // Fill grid with colored tiles
        for (let x = 0; x < this.width; x++) {
            for (let y = 0; y < this.height; y++) {
                this.grid[x][y] = {
                    id: this.uid(),
                    type: Math.floor(Math.random() * NUM_COLORS),
                    changeCount: 0, // Track how many times color has changed
                    x,
                    y,
                };
            }
        }

        this.status$.next('Use Arrows/Touch to Swap Tiles');
        this.emit();
    }

    handleInput(action: InputAction) {
        if (this.isGameOver) return;
        this.interaction.handleInput(action, this.isGameOver);
    }

    private changeTileColor(x: number, y: number) {
        const tile = this.grid[x][y] as any;
        if (tile) {
            tile.type = (tile.type + 1) % NUM_COLORS;
            tile.changeCount = (tile.changeCount || 0) + 1;

            if (tile.changeCount >= 5) {
                this.handleWin();
            }
        }
    }
    
    private handleWin() {
        if (this.isGameOver) return;
        this.isGameOver = true;
        this.status$.next('Level Up!');
        this.updateScore(100);
        this.audio.playMatch();
        this.effects$.next({ type: 'PARTICLE', x: this.interaction.cursor.x, y: this.interaction.cursor.y, color: 0x00ff00, style: 'CONFETTI' });
        
        setTimeout(() => {
            this.level++;
            this.startLevel();
        }, 1500);
    }

    private isValid(x: number, y: number): boolean {
        return x >= 0 && x < this.width && y >= 0 && y < this.height;
    }

    private swapTiles(pos1: { x: number, y: number }, pos2: { x: number, y: number }) {
        const tile1 = this.grid[pos1.x][pos1.y];
        const tile2 = this.grid[pos2.x][pos2.y];

        this.grid[pos1.x][pos1.y] = tile2;
        this.grid[pos2.x][pos2.y] = tile1;
    }

    emit() {
        const items: GameItem[] = [];
        for (let x = 0; x < this.width; x++) {
            for (let y = 0; y < this.height; y++) {
                const tile = this.grid[x][y];
                if (tile) {
                    // Ensure the tile's position is correct for rendering
                    items.push({ ...tile, x, y });
                }
            }
        }

        // Add cursor visual
        const isSelected = !!this.interaction.selected;
        items.push({
            id: 'cursor',
            x: this.interaction.cursor.x,
            y: this.interaction.cursor.y,
            type: isSelected ? TYPE_SELECTED_CURSOR : TYPE_CURSOR,
            z: 0.1 // Render on top
        } as any);

        this.state$.next(items);
    }

    getRenderConfig() {
        const colors: Record<number, number> = {
            [TYPE_CURSOR]: 0xFFFFFF,
            [TYPE_SELECTED_CURSOR]: 0xFFFF00,
        };
        const baseColors = [0xff595e, 0xffca3a, 0x8ac926, 0x1982c4, 0x6a4c93];
        for (let i = 0; i < NUM_COLORS; i++) {
            colors[i] = baseColors[i];
        }

        return {
            geometry: 'box' as const,
            colors,
            bgColor: 0x111111,
            customGeometry: (type: number) => {
                if (type === TYPE_CURSOR || type === TYPE_SELECTED_CURSOR) {
                    // A ring geometry for the cursor
                    const geo = new THREE.RingGeometry(0.4, 0.5, 32);
                    geo.rotateX(Math.PI / 2); // Orient it flat on the grid
                    return geo;
                }
                // All tiles are boxes
                return new THREE.BoxGeometry(0.8, 0.8, 0.8);
            }
        };
    }
}
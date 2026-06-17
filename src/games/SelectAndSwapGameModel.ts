import { GameModel } from './GameModel';
import { GridCursorInteraction } from '../engine/features/interactionSystems/GridCursorInteraction';
import type { InputAction, SoundEmitter, GameId, GameItem } from '../engine/types';
import { Grid } from '../engine/features/Grid';
import * as THREE from 'three';

/**
 * An abstract base class for games that use a "select-and-swap-neighbor" interaction model.
 * It centralizes cursor movement, selection state, and input handling, only notifying
 * the game when a valid swap between two adjacent tiles should occur.
 */
export abstract class SelectAndSwapGameModel extends GameModel {
    public readonly supportsSwipeSwap = true;
    public swapDistance = 1;
    public orthogonalOnly = true;
    interaction: GridCursorInteraction;
    abstract grid: Grid<GameItem | null>;

    constructor(width: number, height: number, gameId: GameId, audio?: SoundEmitter) {
        super(width, height, gameId, audio);

        this.interaction = new GridCursorInteraction({
            width,
            height,
            onAction: (x, y) => this.handleSelection(x, y),
            onStartLevel: () => this.start()
        });
    }

    startLevel(): void {
        this.isGameOver = false;
        this.interaction.clearSelection();
        this.interaction.cursor = { x: Math.floor(this.width / 2), y: Math.floor(this.height / 2) };
    }

    handleInput(action: InputAction): void {
        if (this.isInteractionBlocked()) {
            if (this.isGameOver && (action.type === 'SELECT' || action.type === 'CLICK' || action.type === 'SWIPE')) {
                this.start();
            }
            return;
        }

        // Intercept swipe actions before they go to the standard interaction handler.
        if (action.type === 'SWIPE' && action.data?.startGridPos && action.data?.endGridPos) {
            const { startGridPos, endGridPos } = action.data;
            // Ensure it's a meaningful swipe, not just a tap.
            if (startGridPos.x !== endGridPos.x || startGridPos.y !== endGridPos.y) {
                this.handleSwap(startGridPos, endGridPos);
            }
            return; // Consume the action
        }

        const changed = this.interaction.handleInput(action, this.isGameOver);
        if (changed) this.emit();
    }

    protected canSelect(x: number, y: number): boolean {
        return true;
    }

    private handleSelection(x: number, y: number): void {
        if (!this.interaction.hasSelection()) {
            if (this.canSelect(x, y)) {
                this.interaction.setSelection(x, y);
                this.audio.playSelect();
            } else {
                this.audio.playTone(150, 'sawtooth', 0.1);
            }
        } else {
            const sel = this.interaction.selected!;
            const dx = Math.abs(sel.x - x);
            const dy = Math.abs(sel.y - y);

            const isDistanceMatch = this.orthogonalOnly 
                ? ((dx === this.swapDistance && dy === 0) || (dy === this.swapDistance && dx === 0))
                : (dx + dy === this.swapDistance);

            if (isDistanceMatch) { // Is within allowed distance
                this.handleSwap(sel, { x, y });
                this.interaction.clearSelection();
            } else if (sel.x === x && sel.y === y) { // Is the same tile
                this.interaction.clearSelection();
            } else { // Is a different, non-neighbor tile
                if (this.canSelect(x, y)) {
                    this.interaction.setSelection(x, y);
                    this.audio.playSelect();
                } else {
                    this.interaction.clearSelection();
                    this.audio.playTone(150, 'sawtooth', 0.1);
                }
            }
        }
        this.emit();
    }

    protected abstract handleSwap(pos1: {x: number, y: number}, pos2: {x: number, y: number}): void;
    
    emit(): void {
        const items: GameItem[] = [];
        const colors = this.getRenderConfig().colors as Record<number, number>;
        const defaultColor = (this.getRenderConfig().colors as any).default || 0xffffff;

        this.grid.forEach((cell, x, y) => {
            if (cell) {
                const baseColor = colors[cell.type] || defaultColor;
                let finalColor = baseColor;
                let finalScale = 1.0;

                const isSelected = this.interaction.isSelected(x, y);
                const isHovered = this.interaction.isCursorAt(x, y, this.isGameOver);

                if (isSelected) {
                    const c = new THREE.Color(baseColor);
                    c.offsetHSL(0, 0.2, 0.2);
                    finalColor = c.getHex();
                    finalScale = 1.15;
                }

                if (isHovered && !isSelected) {
                    const c = new THREE.Color(finalColor);
                    c.offsetHSL(0, 0, 0.2);
                    finalColor = c.getHex();
                }
                
                items.push({ ...cell, x, y, color: finalColor, scale: finalScale });
            }
        });
        this.state$.next(items);
    }
    protected isInteractionBlocked(): boolean { return false; }
    
    resize(width: number, height: number) {
        super.resize(width, height);
        this.interaction.updateConfig({ width, height });
    }
}
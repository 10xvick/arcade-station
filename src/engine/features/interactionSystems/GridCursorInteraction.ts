import type { InputAction, GameItem } from '../../types';
import * as THREE from 'three';

export interface GridCursorConfig {
    width: number;
    height: number;
    onAction: (x: number, y: number) => void;
    onStartLevel: () => void;
}

export class GridCursorInteraction {
    cursor = { x: 0, y: 0 };
    public selected: { x: number, y: number } | null = null;

    constructor(private config: GridCursorConfig) {}

    updateConfig(config: Partial<GridCursorConfig>) {
        Object.assign(this.config, config);
    }

    public setSelection(x: number, y: number): void {
        this.selected = { x, y };
    }

    public clearSelection(): void {
        this.selected = null;
    }

    public hasSelection(): boolean {
        return this.selected !== null;
    }

    public isSelected(x: number, y: number): boolean {
        if (!this.selected) return false;
        return this.selected.x === x && this.selected.y === y;
    }

    handleInput(action: InputAction, isGameOver: boolean): boolean {
        if (isGameOver) {
            if (action.type === 'SELECT' || action.type === 'CLICK') {
                this.config.onStartLevel();
            }
            return false;
        }

        let changed = false;
        const { width, height } = this.config;

        // Navigation
        if (action.type === 'UP' && this.cursor.y < height - 1) { this.cursor.y++; changed = true; }
        if (action.type === 'DOWN' && this.cursor.y > 0) { this.cursor.y--; changed = true; }
        if (action.type === 'LEFT' && this.cursor.x > 0) { this.cursor.x--; changed = true; }
        if (action.type === 'RIGHT' && this.cursor.x < width - 1) { this.cursor.x++; changed = true; }

        // Mouse/Touch
        let inputX: number | undefined;
        let inputY: number | undefined;

        if (action.type === 'CLICK' || action.type === 'SELECT') {
            if (action.data && action.data.gridPos) {
                inputX = action.data.gridPos.x;
                inputY = action.data.gridPos.y;
            } else if (typeof (action as any).x === 'number' && typeof (action as any).y === 'number') {
                inputX = (action as any).x;
                inputY = (action as any).y;
            }
        }

        if (inputX !== undefined && inputY !== undefined && inputX >= 0 && inputX < width && inputY >= 0 && inputY < height) {
            this.cursor.x = inputX;
            this.cursor.y = inputY;
            this.config.onAction(inputX, inputY);
            changed = true;
        } else if (action.type === 'SELECT') {
            this.config.onAction(this.cursor.x, this.cursor.y);
            changed = true;
        }

        return changed;
    }

    /**
     * Checks if the cursor is currently at the specified coordinates.
     */
    isCursorAt(x: number, y: number, isGameOver: boolean = false): boolean {
        return !isGameOver && this.cursor.x === x && this.cursor.y === y;
    }

    /**
     * Helper to get a highlighted color for the floor tile if the cursor is on it.
     */
    getHighlightColor(x: number, y: number, isGameOver: boolean, baseColor: number, highlightColor: number): number {
        return this.isCursorAt(x, y, isGameOver) ? highlightColor : baseColor;
    }

    /**
     * Helper to instantly create a GameItem for a grid tile with built-in cursor highlighting logic.
     */
    createGridItem(x: number, y: number, isGameOver: boolean, type: number, baseColor: number, highlightColor: number, idPrefix: string = 'f'): GameItem {
        const isHighlighted = this.isCursorAt(x, y, isGameOver);
        return {
            id: `${idPrefix}_${x}_${y}`,
            x, y, type,
            color: isHighlighted ? highlightColor : baseColor
        };
    }

    /**
     * Applies a standard cursor highlight effect (HSL lightness offset) 
     * to a GameItem if it is currently under the cursor.
     */
    applyCursorHighlight(item: GameItem, isGameOver: boolean, baseColor: number, lightnessOffset: number = 0.2): GameItem {
        if (this.isCursorAt(item.x, item.y, isGameOver)) {
            const c = new THREE.Color(baseColor);
            c.offsetHSL(0, 0, lightnessOffset);
            item.color = c.getHex();
        } else {
            item.color = baseColor;
        }
        return item;
    }
}
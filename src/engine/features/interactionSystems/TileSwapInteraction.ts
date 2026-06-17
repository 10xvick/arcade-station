import type { InputAction, InputType } from '../../types';

/**
 * Configuration for the TileSwapInteraction system.
 * Defines callbacks for the game to execute actions and a function
 * for the system to query the game's state.
 */
interface TileSwapConfig {
    width: number;
    height: number;
    onSwap: (pos1: { x: number, y: number }, pos2: { x: number, y: number }) => void;
    onColorChange: (pos: { x: number, y: number }) => void;
    onCursorMove: () => void;
    onSelect: (pos: { x: number, y: number }) => void;
    onDeselect: () => void;
    onInvalidMove: () => void;
    tileExists: (x: number, y: number) => boolean;
}

/**
 * A reusable interaction system for games involving tile selection, swapping, and tapping.
 * It handles keyboard (cursor + select) and touch (tap + swipe) inputs.
 */
export class TileSwapInteraction {
    public cursor = { x: 0, y: 0 };
    public selected: { x: number, y: number } | null = null;
    private config: TileSwapConfig;

    constructor(config: TileSwapConfig) {
        this.config = config;
        this.cursor = { x: Math.floor(config.width / 2), y: Math.floor(config.height / 2) };
    }

    public updateConfig(config: Partial<TileSwapConfig>): void {
        Object.assign(this.config, config);
    }

    public handleInput(action: InputAction, isGameOver: boolean): void {
        if (isGameOver) return;

        if (action.type === 'SELECT' && action.data?.gridPos) {
            this.handleTap(action.data.gridPos.x, action.data.gridPos.y);
        } else if (action.type === 'SWIPE' && action.data?.startGridPos && action.data?.endGridPos) {
            this.handleSwipe(action.data.startGridPos, action.data.endGridPos);
        } else if (action.type === 'SELECT') {
            this.handleKeyboardSelect();
        } else {
            this.handleCursorMove(action.type);
        }
    }

    private handleTap(x: number, y: number) {
        if (this.config.tileExists(x, y)) {
            this.config.onColorChange({ x, y });
        } else {
            this.config.onInvalidMove();
        }
        this.selected = null;
    }

    private handleSwipe(startPos: { x: number, y: number }, endPos: { x: number, y: number }) {
        if (startPos.x === endPos.x && startPos.y === endPos.y) {
            this.handleTap(startPos.x, startPos.y);
            return;
        }
        this.config.onSwap(startPos, endPos);
        this.selected = null;
    }

    private handleKeyboardSelect() {
        const { x, y } = this.cursor;

        if (this.selected) {
            if (this.selected.x === x && this.selected.y === y) {
                this.selected = null;
                this.config.onDeselect();
            } else {
                this.config.onSwap(this.selected, { x, y });
                this.selected = null;
            }
        } else {
            if (this.config.tileExists(x, y)) {
                this.selected = { x, y };
                this.config.onSelect({ x, y });
            } else {
                this.config.onInvalidMove();
            }
        }
    }

    private handleCursorMove(type: InputType): void {
        const DIRS: Record<string, {x: number, y: number}> = {
            'UP': { x: 0, y: 1 }, 'DOWN': { x: 0, y: -1 },
            'LEFT': { x: -1, y: 0 }, 'RIGHT': { x: 1, y: 0 },
        };
        const dir = DIRS[type];
        if (!dir) return;

        const nx = this.cursor.x + dir.x;
        const ny = this.cursor.y + dir.y;
        if (nx >= 0 && nx < this.config.width && ny >= 0 && ny < this.config.height) {
            this.cursor.x = nx;
            this.cursor.y = ny;
            this.config.onCursorMove();
        }
    }
}
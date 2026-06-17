import { GameModel } from './GameModel';
import { GridCursorInteraction } from '../engine/features/interactionSystems/GridCursorInteraction';
import type { InputAction, SoundEmitter } from '../engine/types';

/**
 * A scalable base class for games that rely on a single-action grid cursor interface.
 * Automates interaction setup, input handling, state emission, and restart logic.
 */
export abstract class GridGameModel extends GameModel {
    interaction: GridCursorInteraction;

    constructor(width: number, height: number, gameId: string, audio?: SoundEmitter) {
        super(width, height, gameId, audio);
        this.interaction = new GridCursorInteraction({
            width,
            height,
            onAction: (x, y) => this.handleAction(x, y),
            onStartLevel: () => this.start()
        });
    }

    handleInput = (action: InputAction): void => {
        if (this.isInteractionBlocked()) {
            // Always allow restarting when the game is over, even if blocked
            if (this.isGameOver && (action.type === 'SELECT' || action.type === 'CLICK')) {
                this.start();
            }
            return;
        }
        const changed = this.interaction.handleInput(action, this.isGameOver);
        if (changed) this.emit();
    };

    /**
     * Override this hook to return true to block input (e.g., during AI turns or animations).
     */
    protected isInteractionBlocked(): boolean {
        return false;
    }
    
    abstract handleAction(x: number, y: number): void;
    abstract emit(): void;
}
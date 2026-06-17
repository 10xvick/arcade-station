
import { interval, filter } from 'rxjs';
import { GridGameModel } from './GridGameModel';
import type{ GameItem, InputAction, SoundEmitter } from '../engine/types';

export default class WhackAMole extends GridGameModel {
    grid: number[] = [];
    timer = 30;

    constructor(audio?: SoundEmitter) { 
        super(3, 3, 'whackamole', audio); 
    }

    start() {
        this.level = 1;
        this.startLevel();
    }
    
    startLevel() {
        this.isGameOver = false;
        const size = Math.min(5, 2 + Math.floor((this.level-1)/2));
        this.resize(size, size);
        this.interaction.updateConfig({ width: size, height: size });
        this.interaction.cursor = { x: Math.floor(size/2), y: Math.floor(size/2) };
        
        this.grid = Array(size*size).fill(0);
        this.timer = Math.max(10, 30 - this.level * 2);
        this.status$.next(`Lvl ${this.level}: Time ${this.timer}`);
        
        this.stop(); // Stop previous subs
        this.sub.add(interval(1000).pipe(filter(() => !this.isPaused && !this.isGameOver)).subscribe(() => {
            this.timer--;
            this.status$.next(`Time: ${this.timer}`);
            if (this.timer <= 0) {
                this.handleWin();
            }
        }));

        const spawnRate = Math.max(200, 800 - this.level * 50);
        this.sub.add(interval(spawnRate).pipe(filter(() => !this.isPaused && !this.isGameOver)).subscribe(() => {
            if (Math.random() > 0.3) {
                const idx = Math.floor(Math.random() * this.grid.length);
                if (this.grid[idx] === 0) {
                    this.grid[idx] = 1;
                    this.emit();
                    setTimeout(() => {
                        if (this.grid[idx] === 1) {
                            this.grid[idx] = 0;
                            this.emit();
                        }
                    }, spawnRate + 400);
                }
            }
        }));
        this.emit();
    }

    handleAction(x: number, y: number) {
        const idx = y * this.width + x;
        if (this.grid[idx] === 1) {
            this.grid[idx] = 0;
            this.updateScore(100);
            this.audio.playSelect();
            this.effects$.next({ type: 'PARTICLE', x, y, color: 0x8b4513, style: 'PUFF' });
            this.emit();
        }
    }
    
    handleWin() {
        this.status$.next('LEVEL CLEARED!');
        this.updateScore(500);
        this.audio.playMatch();
        setTimeout(() => {
            this.level++;
            this.startLevel();
        }, 1500);
    }

    emit() {
        const items: GameItem[] = [];
        for(let i=0; i<this.grid.length; i++) {
            const x = i % this.width;
            const y = Math.floor(i / this.width);
            const type = this.grid[i];
            items.push(this.interaction.applyCursorHighlight({ id: `wam_${i}`, x, y, type }, this.isGameOver, type === 1 ? 0x8b4513 : 0x228b22));
        }
        this.state$.next(items);
    }

    getRenderConfig() {
        return { 
            geometry: 'cylinder' as const, 
            colors: { 0: 0x228b22, 1: 0x8b4513 }, 
            bgColor: 0x87ceeb 
        };
    }
}

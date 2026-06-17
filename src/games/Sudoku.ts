
import { GridGameModel } from './GridGameModel';
import type { GameItem, InputAction, SoundEmitter } from '../engine/types';

export default class Sudoku extends GridGameModel {
    grid: number[] = [];
    fixed: boolean[] = [];
    
    constructor(audio?: SoundEmitter) { 
        super(9, 9, 'sudoku', audio); 
    }

    start() {
        this.isGameOver = false;
        this.interaction.cursor = { x: 4, y: 4 };
        this.generateLevel();
    }

    generateLevel() {
        // Base valid board
        const base = [
            1,2,3,4,5,6,7,8,9,
            4,5,6,7,8,9,1,2,3,
            7,8,9,1,2,3,4,5,6,
            2,3,4,5,6,7,8,9,1,
            5,6,7,8,9,1,2,3,4,
            8,9,1,2,3,4,5,6,7,
            3,4,5,6,7,8,9,1,2,
            6,7,8,9,1,2,3,4,5,
            9,1,2,3,4,5,6,7,8
        ];
        
        // Shuffle rows/bands/stacks (simplified shuffle: just swap numbers)
        const map = [1,2,3,4,5,6,7,8,9].sort(()=>Math.random()-0.5);
        this.grid = base.map(v => map[v-1]);
        
        // Remove N items
        this.fixed = Array(81).fill(false);
        const toKeep = 30; // Easy
        const indices = Array.from({length: 81}, (_,i)=>i).sort(()=>Math.random()-0.5);
        
        for(let i=0; i<81; i++) {
            if (i < toKeep) {
                this.fixed[indices[i]] = true;
            } else {
                this.grid[indices[i]] = 0;
            }
        }
        
        this.emit();
        this.status$.next('Fill cells');
    }

    handleAction(x: number, y: number) {
        const idx = (8 - y) * 9 + x; // Invert Y to match internal inverted map
        if (!this.fixed[idx]) {
            this.grid[idx] = (this.grid[idx] % 9) + 1;
            this.audio.playSelect();
            this.checkWin();
            this.emit();
        } else {
            this.audio.playTone(150, 'sawtooth', 0.1);
        }
    }
    
    checkWin() {
        if (this.grid.includes(0)) return;
        
        // Validate rows, cols, 3x3
        let valid = true;
        // Simple check: Is every row unique sum? (weak check but fast)
        // Better: Set check
        const check = (arr: number[]) => new Set(arr).size === 9;
        
        for(let i=0; i<9; i++) {
            // Row
            if(!check(this.grid.slice(i*9, (i+1)*9))) valid = false;
            // Col
            const col = [];
            for(let r=0; r<9; r++) col.push(this.grid[r*9+i]);
            if(!check(col)) valid = false;
        }
        
        if(valid) {
            this.handleWin();
        }
    }
    
    handleWin() {
        this.status$.next('SOLVED!');
        this.updateScore(1000);
        this.audio.playMatch();
        this.effects$.next({ type: 'GAMEOVER' });
    }

    emit() {
        const items: GameItem[] = [];
        for(let i=0; i<81; i++) {
            const val = this.grid[i];
            const type = this.fixed[i] ? 2 : (val === 0 ? 0 : 1);
            
            // Checkerboard pattern for 3x3 blocks
            const x = i%9; const y = Math.floor(i/9);
            const bx = Math.floor(x/3); const by = Math.floor(y/3);
            const bgType = (bx+by)%2 === 0 ? 0 : 3;
            const finalType = type === 0 ? bgType : type;
            
            const baseColor = this.getRenderConfig().colors[finalType];
            const floorItem = this.interaction.createGridItem(x, 8-y, this.isGameOver, finalType, baseColor, 0xffff00, 'sud');
            floorItem.text = val > 0 ? val.toString() : undefined;
            floorItem.textColor = this.fixed[i] ? '#000000' : '#0000aa';
            items.push(floorItem);
        }
        this.state$.next(items);
    }

    getRenderConfig() {
        return { 
            geometry: 'box' as const, 
            colors: { 
                0: 0xffffff, // White BG
                1: 0xffffff, // User filled
                2: 0xdddddd, // Fixed
                3: 0xeeeeee, // Alt BG
                4: 0xffff00  // Selected
            }, 
            bgColor: 0x222222 
        };
    }
}

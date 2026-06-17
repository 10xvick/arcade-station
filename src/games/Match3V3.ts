import { SelectAndSwapGameModel } from './SelectAndSwapGameModel';
import { Grid } from '../engine/features/Grid';
import type{ GameItem, SoundEmitter } from '../engine/types';
import { Subject, concatMap, timer, switchMap, of, EMPTY, expand, last, tap, delay, map } from 'rxjs';

export default class Match3V3 extends SelectAndSwapGameModel {
    colors = [0xff595e, 0xffca3a, 0x8ac926, 0x1982c4, 0x6a4c93];
    grid!: Grid<GameItem | null>;
    isLocked = false;

    private swapAction$ = new Subject<{x1: number, y1: number, x2: number, y2: number}>();

    constructor(audio?: SoundEmitter) {
        super(5,5, 'match3_v3', audio);
        this.grid = new Grid(5,5, null);

        this.sub.add(
            this.swapAction$.pipe(
                // Use concatMap to process one swap at a time, ensuring no race conditions.
                concatMap(({ x1, y1, x2, y2 }) => {
                    this.isLocked = true;
                    this.audio.playMove();
                    this.performSwap(x1, y1, x2, y2);

                    // Use RxJS timer for the delay, then check for matches.
                    return timer(300).pipe(
                        switchMap(() => {
                            const matches = this.findMatches();
                            if (matches.length > 0) {
                                return this.processMatches$(matches);
                            }
                            return this.swapBack$(x1, y1, x2, y2);
                        })
                    );
                })
            ).subscribe(() => {
                this.isLocked = false; // Unlock after the entire sequence is complete.
            })
        );
    }

    start() {
        this.startLevel();
    }

    startLevel() {
        super.startLevel();
        this.isLocked = false;

        this.grid = new Grid(this.width, this.height, (x, y) => {
            return { id: this.uid(), type: Math.floor(Math.random() * 5), x, y };
        });
        this.emit();
        this.status$.next('Pick a tile');
    }

    protected isInteractionBlocked(): boolean {
        return this.isLocked;
    }

    // The game only needs to know what to do when a swap is requested.
    protected handleSwap(pos1: {x: number, y: number}, pos2: {x: number, y: number}): void {
        if (this.isLocked) return;
        this.swapAction$.next({ x1: pos1.x, y1: pos1.y, x2: pos2.x, y2: pos2.y });
    }

    private performSwap(x1: number, y1: number, x2: number, y2: number) {
        this.grid.swap(x1, y1, x2, y2);
        const c1 = this.grid.get(x1, y1);
        const c2 = this.grid.get(x2, y2);
        if (c1) { c1.x = x1; c1.y = y1; }
        if (c2) { c2.x = x2; c2.y = y2; }
        this.emit();
    }

    private swapBack$(x1: number, y1: number, x2: number, y2: number) {
        this.performSwap(x1, y1, x2, y2); // Swap back visually
        return timer(300); // Return an observable that completes after the delay
    }

    findMatches() {
        const m = new Set<GameItem>();
        const check = (x: number, y: number, dx: number, dy: number) => {
            const c1 = this.grid.get(x, y);
            const c2 = this.grid.get(x + dx, y + dy);
            const c3 = this.grid.get(x + dx * 2, y + dy * 2);
            if (c1 && c2 && c3 && c1.type === c2.type && c1.type === c3.type) {
                m.add(c1); m.add(c2); m.add(c3);
            }
        };
        for (let y = 0; y < this.height; y++) for (let x = 0; x < this.width - 2; x++) check(x, y, 1, 0);
        for (let x = 0; x < this.width; x++) for (let y = 0; y < this.height - 2; y++) check(x, y, 0, 1);
        return Array.from(m);
    }

    private processMatches$(initialMatches: GameItem[]) {
        this.subStat++;
        this.subStat$.next(this.subStat);

        // Use `expand` to create a recursive stream for chain reactions.
        return of(initialMatches).pipe(
            expand(matches => {
                if (matches.length === 0) {
                    return EMPTY; // End the chain reaction.
                }

                this.updateScore(matches.length * 10);
                this.audio.playMatch();
                matches.forEach(p => this.effects$.next({ type: 'EXPLODE', x: p.x, y: p.y, color: this.colors[p.type], style: 'EXPLODE' }));
                matches.forEach(p => (p as any).destroyed = true);
                this.emit();

                return timer(300).pipe(
                    tap(() => {
                        // Gravity and refill logic
                        for (let x = 0; x < this.width; x++) {
                            const col = this.grid.getColumn(x).filter(p => p && !(p as any).destroyed);
                            while (col.length < this.height) {
                                col.unshift({ id: this.uid(), type: Math.floor(Math.random() * 5), x: x, y: 0, spawnStyle: 'drop' });
                            }
                            col.forEach((item, y) => { this.grid.set(x, y, item); if (item) { item.x = x; item.y = y; } });
                        }
                        this.emit();
                    }),
                    delay(400), // Wait for drop animation.
                    map(() => this.findMatches()) // Find new matches for the next iteration.
                );
            }),
            last() // We only care about the final result when the stream completes.
        );
    }

    getRenderConfig() {
        return { 
            geometry: 'cylinder' as const, 
            colors: { 
                0: 0xff595e, 1: 0xffca3a, 2: 0x8ac926, 3: 0x1982c4, 4: 0x6a4c93,
            }, 
            bgColor: 0x222222,
        };
    }
}
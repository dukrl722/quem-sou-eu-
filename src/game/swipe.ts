import type { Tilt } from './tilt';

export type Drag = { dx: number; dy: number; vy: number };

const DISTANCE: number = 70;
const FLICK_DISTANCE: number = 30;
const FLICK_SPEED: number = 0.5;
const TAP_MOVE: number = 10;
const TAP_MS: number = 400;

export function isVerticalDrag({ dx, dy }: Pick<Drag, 'dx' | 'dy'>): boolean {
    return Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx) * 1.5;
}

export function swipeAnswer({ dx, dy, vy }: Drag): Tilt | null {
    if (!isVerticalDrag({ dx, dy })) return null;
    const flick: boolean = Math.abs(dy) >= FLICK_DISTANCE && Math.abs(vy) >= FLICK_SPEED && vy * dy > 0;
    if (Math.abs(dy) < DISTANCE && !flick) return null;
    return dy < 0 ? 'up' : 'down';
}

export function isTap({ dx, dy }: Pick<Drag, 'dx' | 'dy'>, durationMs: number): boolean {
    return Math.hypot(dx, dy) < TAP_MOVE && durationMs < TAP_MS;
}

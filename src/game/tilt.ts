export type Tilt = 'up' | 'down';
export type Vector = { x: number; y: number; z: number };

export const TRIGGER: number = 0.64;
export const NEUTRAL: number = 0.34;

export function faceUp(withGravity: Vector, motion: Vector | null): number | null {
    const x: number = withGravity.x - (motion?.x ?? 0);
    const y: number = withGravity.y - (motion?.y ?? 0);
    const z: number = withGravity.z - (motion?.z ?? 0);
    const length: number = Math.hypot(x, y, z);
    return length < 1 ? null : -z / length;
}

export type TiltDetector = (value: number) => Tilt | null;

export function createTiltDetector(): TiltDetector {
    let armed: boolean = false;
    return (value: number): Tilt | null => {
        if (Math.abs(value) < NEUTRAL) armed = true;
        if (!armed || Math.abs(value) < TRIGGER) return null;
        armed = false;
        return value > 0 ? 'up' : 'down';
    };
}

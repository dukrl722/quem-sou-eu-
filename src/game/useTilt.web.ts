import { useEffect, useRef } from 'react';
import { faceUp } from './tilt';

type MotionPermissionApi = { requestPermission?: () => Promise<string> };

const isApple: boolean = /iPhone|iPad|Macintosh/.test(globalThis.navigator?.userAgent ?? '');
const sign: number = isApple ? 1 : -1;

function read(event: DeviceMotionEvent): number | null {
    const total: DeviceMotionEventAcceleration | null = event.accelerationIncludingGravity;
    if (total?.x == null || total.y == null || total.z == null) return null;
    const motion: DeviceMotionEventAcceleration | null = event.acceleration;
    const value: number | null = faceUp(
        { x: total.x, y: total.y, z: total.z },
        { x: motion?.x ?? 0, y: motion?.y ?? 0, z: motion?.z ?? 0 },
    );
    return value === null ? null : value * sign;
}

export async function prepareMotion(): Promise<boolean> {
    if (typeof DeviceMotionEvent === 'undefined') return false;
    try {
        const api: MotionPermissionApi = DeviceMotionEvent as unknown as MotionPermissionApi;
        if (api.requestPermission && (await api.requestPermission()) !== 'granted') return false;
    } catch {
        return false;
    }
    return new Promise<boolean>((resolve: (available: boolean) => void) => {
        const done = (available: boolean): void => {
            clearTimeout(timer);
            window.removeEventListener('devicemotion', onMotion);
            resolve(available);
        };
        const onMotion = (event: DeviceMotionEvent): void => {
            if (read(event) !== null) done(true);
        };
        const timer: ReturnType<typeof setTimeout> = setTimeout(() => done(false), 500);
        window.addEventListener('devicemotion', onMotion);
    });
}

export function useTilt(enabled: boolean, onChange: (value: number) => void): void {
    const callback = useRef<(value: number) => void>(onChange);
    useEffect(() => {
        callback.current = onChange;
    });
    useEffect(() => {
        if (!enabled) return;
        const onMotion = (event: DeviceMotionEvent): void => {
            const value: number | null = read(event);
            if (value !== null) callback.current(value);
        };
        window.addEventListener('devicemotion', onMotion);
        return () => window.removeEventListener('devicemotion', onMotion);
    }, [enabled]);
}

import { DeviceMotion, type DeviceMotionMeasurement } from 'expo-sensors';
import { useEffect, useRef } from 'react';
import { faceUp } from './tilt';

type Subscription = ReturnType<typeof DeviceMotion.addListener>;

function read({ accelerationIncludingGravity, acceleration }: DeviceMotionMeasurement): number | null {
    return accelerationIncludingGravity ? faceUp(accelerationIncludingGravity, acceleration) : null;
}

export async function prepareMotion(): Promise<boolean> {
    try {
        if (!(await DeviceMotion.isAvailableAsync())) return false;
    } catch {
        return false;
    }
    return new Promise<boolean>((resolve: (available: boolean) => void) => {
        const done = (available: boolean): void => {
            clearTimeout(timer);
            subscription.remove();
            resolve(available);
        };
        const timer: ReturnType<typeof setTimeout> = setTimeout(() => done(false), 1500);
        const subscription: Subscription = DeviceMotion.addListener((reading: DeviceMotionMeasurement) => {
            if (read(reading) !== null) done(true);
        });
    });
}

export function useTilt(enabled: boolean, onChange: (value: number) => void): void {
    const callback = useRef<(value: number) => void>(onChange);
    useEffect(() => {
        callback.current = onChange;
    });
    useEffect(() => {
        if (!enabled) return;
        DeviceMotion.setUpdateInterval(50);
        const subscription: Subscription = DeviceMotion.addListener((reading: DeviceMotionMeasurement) => {
            const value: number | null = read(reading);
            if (value !== null) callback.current(value);
        });
        return () => subscription.remove();
    }, [enabled]);
}

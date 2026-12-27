import * as Haptics from 'expo-haptics';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect, useRef, useState, type ReactElement } from 'react';
import {
    Animated,
    PanResponder,
    Platform,
    StyleSheet,
    Text,
    View,
    useWindowDimensions,
    type GestureResponderEvent,
    type PanResponderGestureState,
    type PanResponderInstance,
    type ScaledSize,
    type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets, type EdgeInsets } from 'react-native-safe-area-context';
import { Button } from '../components/Button';
import { LINE, fitText } from '../game/fitText';
import { isTap, isVerticalDrag, swipeAnswer } from '../game/swipe';
import type { Theme } from '../game/themes';
import { createTiltDetector, type Tilt, type TiltDetector } from '../game/tilt';
import { useTilt } from '../game/useTilt';
import { colors, fonts } from '../style';

export type Answer = { word: string; correct: boolean };

type Phase = 'ready' | 'countdown' | 'playing';

type Props = {
    theme: Theme;
    deck: string[];
    duration: number;
    hasMotion: boolean;
    onFinish: (answers: Answer[]) => void;
    onExit: () => void;
};

const NO_MOTION: string =
    Platform.OS === 'web'
        ? 'O navegador não liberou o sensor de movimento. Toque na tela ou arraste para cima se acertou. Arraste para baixo para pular.'
        : 'O sensor de movimento não respondeu. Toque na tela ou arraste para cima se acertou. Arraste para baixo para pular.';
const FEEDBACK_MS: number = 800;
const COUNTDOWN_MOTION: number = 10;
const COUNTDOWN_BUTTONS: number = 3;

function vibrate(correct: boolean): void {
    if (Platform.OS === 'web') return;
    const { Success, Warning }: typeof Haptics.NotificationFeedbackType = Haptics.NotificationFeedbackType;
    Haptics.notificationAsync(correct ? Success : Warning).catch(() => {});
}

export function Round({ theme, deck, duration, hasMotion, onFinish, onExit }: Props): ReactElement {
    const [phase, setPhase] = useState<Phase>(hasMotion ? 'countdown' : 'ready');
    const [count, setCount] = useState<number>(hasMotion ? COUNTDOWN_MOTION : COUNTDOWN_BUTTONS);
    const [timeLeft, setTimeLeft] = useState<number>(duration);
    const [index, setIndex] = useState<number>(0);
    const [feedback, setFeedback] = useState<Tilt | null>(null);

    const answers = useRef<Answer[]>([]);
    const busy = useRef<boolean>(false);
    const [detect] = useState<TiltDetector>(createTiltDetector);
    const finish = useRef<() => void>(() => {});
    useEffect(() => {
        finish.current = () => onFinish(answers.current);
    });

    useEffect(() => {
        const awake: Promise<void> = activateKeepAwakeAsync('round').catch(() => {});
        return () => {
            awake.then(() => deactivateKeepAwake('round')).catch(() => {});
        };
    }, []);

    function answer(tilt: Tilt): void {
        if (phase !== 'playing' || busy.current) return;
        busy.current = true;
        answers.current.push({ word: deck[index], correct: tilt === 'up' });
        vibrate(tilt === 'up');
        setFeedback(tilt);
    }

    const [drag] = useState<Animated.Value>(() => new Animated.Value(0));
    const answerNow = useRef<(tilt: Tilt) => void>(answer);
    useEffect(() => {
        answerNow.current = answer;
    });
    const [pan] = useState<PanResponderInstance>(() => {
        const settle = (): void => Animated.spring(drag, { toValue: 0, useNativeDriver: false }).start();
        let touchedAt: number = 0;
        return PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: (_: GestureResponderEvent, gesture: PanResponderGestureState) =>
                isVerticalDrag(gesture),
            onPanResponderGrant: () => {
                touchedAt = Date.now();
            },
            onPanResponderMove: (_: GestureResponderEvent, gesture: PanResponderGestureState) =>
                drag.setValue(gesture.dy),
            onPanResponderRelease: (_: GestureResponderEvent, gesture: PanResponderGestureState) => {
                const reply: Tilt | null = isTap(gesture, Date.now() - touchedAt)
                    ? 'up'
                    : swipeAnswer(gesture);
                if (!reply) return settle();
                drag.setValue(0);
                answerNow.current(reply);
            },
            onPanResponderTerminate: settle,
        });
    });

    useTilt(hasMotion, (value: number) => {
        if (phase !== 'playing') return;
        const tilt: Tilt | null = detect(value);
        if (tilt) answer(tilt);
    });

    useEffect(() => {
        if (phase !== 'countdown') return;
        const timer: ReturnType<typeof setTimeout> = setTimeout(
            () => (count > 1 ? setCount(count - 1) : setPhase('playing')),
            1000,
        );
        return () => clearTimeout(timer);
    }, [phase, count]);

    useEffect(() => {
        if (phase !== 'playing') return;
        const endsAt: number = Date.now() + duration * 1000;
        const timer: ReturnType<typeof setInterval> = setInterval(() => {
            const left: number = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
            setTimeLeft(left);
            if (left === 0) {
                clearInterval(timer);
                finish.current();
            }
        }, 200);
        return () => clearInterval(timer);
    }, [phase, duration]);

    useEffect(() => {
        if (!feedback) return;
        const timer: ReturnType<typeof setTimeout> = setTimeout(() => {
            if (index + 1 >= deck.length) return finish.current();
            busy.current = false;
            setIndex(index + 1);
            setFeedback(null);
        }, FEEDBACK_MS);
        return () => clearTimeout(timer);
    }, [feedback, index, deck.length]);

    const { width, height }: ScaledSize = useWindowDimensions();
    const insets: EdgeInsets = useSafeAreaInsets();
    const padding: ViewStyle = {
        paddingTop: insets.top + 16,
        paddingBottom: insets.bottom + 16,
        paddingLeft: insets.left + 24,
        paddingRight: insets.right + 24,
    };

    if (phase === 'ready') {
        return (
            <View style={[styles.screen, padding, { backgroundColor: theme.paper }]}>
                <View style={styles.center}>
                    <BigText text={theme.name} max={64} />
                    <Text style={styles.help}>{NO_MOTION}</Text>
                </View>
                <View style={styles.actions}>
                    <Button label="Voltar" onPress={onExit} color="transparent" textColor={colors.ink} />
                    <Button label="Começar" onPress={() => setPhase('countdown')} />
                </View>
            </View>
        );
    }

    if (phase === 'countdown') {
        return (
            <View style={[styles.screen, padding, { backgroundColor: theme.paper }]}>
                {hasMotion ? (
                    <>
                        <View style={[styles.center, width > height && styles.sideBySide]}>
                            <View style={styles.counter} accessible accessibilityLabel={`Começa em ${count}`}>
                                <BigText text={String(count)} max={120} />
                            </View>
                            <View style={styles.instructions}>
                                <BigText text="Celular na testa" max={34} />
                                <Text style={styles.help}>Deitado, com a tela virada para os amigos.</Text>
                                <Text style={styles.help}>
                                    Acertou: toque, incline ou arraste para cima.{'\n'}Quer pular: incline ou
                                    arraste para baixo.
                                </Text>
                            </View>
                        </View>
                        <View style={styles.actions}>
                            <Button
                                label="Voltar"
                                onPress={onExit}
                                color="transparent"
                                textColor={colors.ink}
                            />
                        </View>
                    </>
                ) : (
                    <View style={styles.center}>
                        <BigText text={String(count)} max={200} />
                    </View>
                )}
            </View>
        );
    }

    if (feedback) {
        const correct: boolean = feedback === 'up';
        return (
            <View
                style={[styles.screen, padding, { backgroundColor: correct ? colors.correct : colors.board }]}
            >
                <View style={styles.center} accessibilityLiveRegion="assertive">
                    <BigText
                        text={correct ? 'Acertou!' : 'Pulou'}
                        color={correct ? colors.ink : colors.white}
                    />
                </View>
            </View>
        );
    }

    return (
        <View
            {...pan.panHandlers}
            style={[styles.screen, styles.draggable, padding, { backgroundColor: theme.paper }]}
        >
            <View style={styles.topBar}>
                <Button
                    label="Sair"
                    onPress={onExit}
                    color="transparent"
                    textColor={colors.ink}
                    style={styles.exit}
                />
                <Text
                    accessibilityLabel={`${timeLeft} segundos restantes`}
                    style={[styles.time, timeLeft <= 5 && styles.timeLow]}
                >
                    {timeLeft}
                </Text>
            </View>
            <Animated.View style={[styles.center, { transform: [{ translateY: drag }] }]}>
                <BigText text={deck[index]} />
            </Animated.View>
            {!hasMotion && (
                <View style={styles.actions}>
                    <Button
                        label="Pular"
                        onPress={() => answer('down')}
                        color={colors.board}
                        style={styles.answer}
                    />
                    <Button label="Acertei" onPress={() => answer('up')} style={styles.answer} />
                </View>
            )}
        </View>
    );
}

type BigTextProps = { text: string; max?: number; color?: string };

function BigText({ text, max = 150, color = colors.ink }: BigTextProps): ReactElement {
    const { width, height }: ScaledSize = useWindowDimensions();
    const insets: EdgeInsets = useSafeAreaInsets();
    const size: number = fitText(text, width - insets.left - insets.right - 48, height * 0.6, max);
    return (
        <Text
            allowFontScaling={false}
            style={{
                fontFamily: fonts.display,
                fontSize: size,
                lineHeight: size * LINE,
                color,
                textAlign: 'center',
            }}
        >
            {text}
        </Text>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1 },
    draggable: Platform.OS === 'web' ? ({ touchAction: 'none', userSelect: 'none' } as ViewStyle) : {},
    center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    sideBySide: { flexDirection: 'row', gap: 32 },
    counter: { width: 210, alignItems: 'center' },
    instructions: { flexShrink: 1, alignItems: 'center' },
    help: {
        fontFamily: fonts.body,
        fontSize: 18,
        lineHeight: 25,
        color: colors.ink,
        textAlign: 'center',
        marginTop: 12,
        maxWidth: 520,
    },
    topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    exit: { paddingHorizontal: 0 },
    time: {
        fontFamily: fonts.display,
        fontSize: 32,
        color: colors.ink,
        paddingHorizontal: 14,
        borderRadius: 28,
    },
    timeLow: { backgroundColor: colors.ink, color: colors.white },
    actions: { flexDirection: 'row', justifyContent: 'center', gap: 16 },
    answer: { flex: 1, maxWidth: 240 },
});

import { BowlbyOne_400Regular } from '@expo-google-fonts/bowlby-one/400Regular';
import { Figtree_500Medium } from '@expo-google-fonts/figtree/500Medium';
import { Figtree_700Bold } from '@expo-google-fonts/figtree/700Bold';
import { useFonts } from 'expo-font';
import * as ScreenOrientation from 'expo-screen-orientation';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState, type ReactElement } from 'react';
import { BackHandler, Platform, View, type NativeEventSubscription } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { buildDeck } from './src/game/deck';
import type { Theme } from './src/game/themes';
import { prepareMotion } from './src/game/useTilt';
import { Home } from './src/screens/Home';
import { Result } from './src/screens/Result';
import { Round, type Answer } from './src/screens/Round';
import { colors } from './src/style';

type Screen =
    | { name: 'home' }
    | { name: 'round'; id: number; theme: Theme; deck: string[]; hasMotion: boolean }
    | { name: 'result'; theme: Theme; answers: Answer[] };

export default function App(): ReactElement {
    const [fontsLoaded, fontError]: [boolean, Error | null] = useFonts({
        BowlbyOne_400Regular,
        Figtree_500Medium,
        Figtree_700Bold,
    });
    const [screen, setScreen] = useState<Screen>({ name: 'home' });
    const [duration, setDuration] = useState<number>(60);
    const seen = useRef<Set<string>>(new Set<string>());
    const starting = useRef<boolean>(false);
    const inRound: boolean = screen.name === 'round';

    useEffect(() => {
        if (Platform.OS === 'web') return;
        const { LANDSCAPE, PORTRAIT_UP }: typeof ScreenOrientation.OrientationLock =
            ScreenOrientation.OrientationLock;
        ScreenOrientation.lockAsync(inRound ? LANDSCAPE : PORTRAIT_UP).catch(() => {});
    }, [inRound]);

    const goHome = (): void => setScreen({ name: 'home' });

    useEffect(() => {
        if (Platform.OS === 'web' || screen.name === 'home') return;
        const subscription: NativeEventSubscription = BackHandler.addEventListener(
            'hardwareBackPress',
            () => {
                goHome();
                return true;
            },
        );
        return () => subscription.remove();
    }, [screen.name]);

    async function start(theme: Theme): Promise<void> {
        if (starting.current) return;
        starting.current = true;
        const hasMotion: boolean = await prepareMotion();
        starting.current = false;
        setScreen({
            name: 'round',
            id: Date.now(),
            theme,
            deck: buildDeck(theme.words, seen.current),
            hasMotion,
        });
    }

    function finish(theme: Theme, answers: Answer[]): void {
        answers.forEach(({ word }: Answer) => seen.current.add(word));
        setScreen({ name: 'result', theme, answers });
    }

    if (!fontsLoaded && !fontError) return <View style={{ flex: 1, backgroundColor: colors.board }} />;

    return (
        <SafeAreaProvider style={{ backgroundColor: colors.board }}>
            <StatusBar style={inRound ? 'dark' : 'light'} hidden={inRound} />
            {screen.name === 'home' && <Home duration={duration} onDuration={setDuration} onPick={start} />}
            {screen.name === 'round' && (
                <Round
                    key={screen.id}
                    theme={screen.theme}
                    deck={screen.deck}
                    duration={duration}
                    hasMotion={screen.hasMotion}
                    onFinish={(answers: Answer[]) => finish(screen.theme, answers)}
                    onExit={goHome}
                />
            )}
            {screen.name === 'result' && (
                <Result
                    theme={screen.theme}
                    answers={screen.answers}
                    onReplay={() => start(screen.theme)}
                    onHome={goHome}
                />
            )}
        </SafeAreaProvider>
    );
}

import type { ReactElement } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type PressableStateCallbackType } from 'react-native';
import { useSafeAreaInsets, type EdgeInsets } from 'react-native-safe-area-context';
import { Note } from '../components/Note';
import { LINE } from '../game/fitText';
import { themes, type Theme } from '../game/themes';
import { colors, fonts } from '../style';

export const DURATIONS: number[] = [30, 60, 90, 120, 180];

const formatDuration = (seconds: number): string => (seconds < 120 ? `${seconds} s` : `${seconds / 60} min`);

type Props = { duration: number; onDuration: (seconds: number) => void; onPick: (theme: Theme) => void };

export function Home({ duration, onDuration, onPick }: Props): ReactElement {
    const insets: EdgeInsets = useSafeAreaInsets();
    return (
        <ScrollView
            style={styles.screen}
            contentContainerStyle={[
                styles.content,
                { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 32 },
            ]}
        >
            <Note color={colors.yellow} fold={40} style={styles.hero}>
                <Text accessibilityRole="header" style={styles.title}>
                    Quem{'\n'}sou eu?
                </Text>
                <Text style={styles.intro}>
                    Ponha o celular na testa e adivinhe a palavra com as dicas dos seus amigos.
                </Text>
            </Note>

            <Text style={styles.heading}>Tempo da rodada</Text>
            <View style={styles.durations} accessibilityRole="radiogroup">
                {DURATIONS.map((seconds: number) => {
                    const selected: boolean = seconds === duration;
                    return (
                        <Pressable
                            key={seconds}
                            accessibilityRole="radio"
                            accessibilityState={{ checked: selected }}
                            aria-checked={selected}
                            onPress={() => onDuration(seconds)}
                            style={[styles.duration, selected && styles.durationSelected]}
                        >
                            <Text style={[styles.durationText, selected && { color: colors.ink }]}>
                                {formatDuration(seconds)}
                            </Text>
                        </Pressable>
                    );
                })}
            </View>

            <Text style={styles.heading}>Escolha um tema para começar</Text>
            <View style={styles.grid}>
                {themes.map((theme: Theme, index: number) => (
                    <Pressable
                        key={theme.id}
                        accessibilityRole="button"
                        accessibilityLabel={theme.name}
                        onPress={() => onPick(theme)}
                        style={({ pressed }: PressableStateCallbackType) => [
                            theme.id === 'tudo' ? styles.wide : styles.half,
                            {
                                transform: [
                                    { rotate: `${[-1.2, 1, 0.8, -0.9][index % 4]}deg` },
                                    { scale: pressed ? 0.96 : 1 },
                                ],
                            },
                        ]}
                    >
                        <Note color={theme.paper} style={styles.theme}>
                            <Text style={styles.emoji}>{theme.emoji}</Text>
                            <Text style={styles.themeName}>{theme.name}</Text>
                        </Note>
                    </Pressable>
                ))}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.board },
    content: { paddingHorizontal: 20, width: '100%', maxWidth: 560, alignSelf: 'center' },
    hero: { padding: 24, paddingBottom: 40, transform: [{ rotate: '-2deg' }] },
    title: {
        fontFamily: fonts.display,
        fontSize: 50,
        lineHeight: 50 * LINE,
        marginVertical: -8,
        color: colors.ink,
    },
    intro: {
        fontFamily: fonts.body,
        fontSize: 17,
        lineHeight: 24,
        color: colors.ink,
        marginTop: 12,
        maxWidth: 300,
    },
    heading: { fontFamily: fonts.bold, fontSize: 18, color: colors.white, marginTop: 32, marginBottom: 12 },
    durations: { flexDirection: 'row', backgroundColor: colors.boardDark, borderRadius: 26, padding: 4 },
    duration: { flex: 1, minHeight: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
    durationSelected: { backgroundColor: colors.white },
    durationText: { fontFamily: fonts.bold, fontSize: 17, color: colors.white },
    grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 16 },
    half: { width: '48%' },
    wide: { width: '100%' },
    theme: { padding: 16, minHeight: 124, justifyContent: 'space-between' },
    emoji: { fontSize: 38, lineHeight: 48 },
    themeName: { fontFamily: fonts.bold, fontSize: 19, color: colors.ink },
});

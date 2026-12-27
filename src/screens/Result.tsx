import type { ReactElement } from 'react';
import { FlatList, StyleSheet, Text, View, type ListRenderItemInfo } from 'react-native';
import { useSafeAreaInsets, type EdgeInsets } from 'react-native-safe-area-context';
import { Button } from '../components/Button';
import { Note } from '../components/Note';
import { LINE } from '../game/fitText';
import type { Theme } from '../game/themes';
import { colors, fonts } from '../style';
import type { Answer } from './Round';

type Props = { theme: Theme; answers: Answer[]; onReplay: () => void; onHome: () => void };

export function Result({ theme, answers, onReplay, onHome }: Props): ReactElement {
    const insets: EdgeInsets = useSafeAreaInsets();
    const correct: number = answers.filter((a: Answer) => a.correct).length;
    return (
        <View style={[styles.screen, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 16 }]}>
            <Note color={theme.paper} fold={36} style={styles.score}>
                <Text style={styles.number}>{correct}</Text>
                <Text style={styles.caption}>
                    {correct === 1 ? 'palavra certa' : 'palavras certas'} em {theme.name}
                </Text>
            </Note>
            <FlatList
                style={styles.list}
                data={answers}
                keyExtractor={(_: Answer, i: number) => String(i)}
                ListEmptyComponent={
                    <Text style={styles.empty}>Nenhuma palavra respondida. Tente uma rodada mais longa.</Text>
                }
                renderItem={({ item }: ListRenderItemInfo<Answer>) => (
                    <View style={styles.row}>
                        <Text style={styles.word}>{item.word}</Text>
                        <Text style={[styles.status, item.correct && { color: colors.correct }]}>
                            {item.correct ? 'Acertou' : 'Pulou'}
                        </Text>
                    </View>
                )}
            />
            <Button label="Jogar de novo" onPress={onReplay} color={colors.yellow} textColor={colors.ink} />
            <Button label="Trocar tema" onPress={onHome} color="transparent" />
        </View>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: colors.board,
        paddingHorizontal: 20,
        width: '100%',
        maxWidth: 560,
        alignSelf: 'center',
    },
    score: { padding: 24, transform: [{ rotate: '-1.5deg' }] },
    number: {
        fontFamily: fonts.display,
        fontSize: 88,
        lineHeight: 88 * LINE,
        marginVertical: -16,
        color: colors.ink,
    },
    caption: { fontFamily: fonts.bold, fontSize: 19, color: colors.ink, paddingRight: 24 },
    list: { flex: 1, marginVertical: 20 },
    row: { flexDirection: 'row', justifyContent: 'space-between', gap: 16, paddingVertical: 10 },
    word: { flex: 1, fontFamily: fonts.bold, fontSize: 18, color: colors.white },
    status: { fontFamily: fonts.body, fontSize: 17, color: '#C9CCFF' },
    empty: { fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.white },
});

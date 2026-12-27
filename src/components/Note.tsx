import type { ReactElement, ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors } from '../style';

type Props = { color: string; fold?: number; style?: StyleProp<ViewStyle>; children: ReactNode };

export function Note({ color, fold = 22, style, children }: Props): ReactElement {
    return (
        <View style={[{ backgroundColor: color }, style]}>
            {children}
            <View style={[styles.fold, { borderTopWidth: fold, borderRightWidth: fold }]} />
        </View>
    );
}

const styles = StyleSheet.create({
    fold: {
        pointerEvents: 'none',
        position: 'absolute',
        right: -1,
        bottom: -1,
        width: 0,
        height: 0,
        borderTopColor: 'rgba(22, 24, 74, 0.28)',
        borderRightColor: colors.board,
    },
});

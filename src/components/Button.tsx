import type { ReactElement } from 'react';
import {
    Pressable,
    StyleSheet,
    Text,
    type PressableStateCallbackType,
    type StyleProp,
    type ViewStyle,
} from 'react-native';
import { colors, fonts } from '../style';

type Props = {
    label: string;
    onPress: () => void;
    color?: string;
    textColor?: string;
    style?: StyleProp<ViewStyle>;
};

export function Button({
    label,
    onPress,
    color = colors.ink,
    textColor = colors.white,
    style,
}: Props): ReactElement {
    return (
        <Pressable
            accessibilityRole="button"
            onPress={onPress}
            style={({ pressed }: PressableStateCallbackType) => [
                styles.button,
                { backgroundColor: color, opacity: pressed ? 0.75 : 1 },
                style,
            ]}
        >
            <Text style={[styles.label, { color: textColor }]}>{label}</Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    button: {
        minHeight: 52,
        paddingHorizontal: 24,
        borderRadius: 26,
        alignItems: 'center',
        justifyContent: 'center',
    },
    label: { fontFamily: fonts.bold, fontSize: 18 },
});

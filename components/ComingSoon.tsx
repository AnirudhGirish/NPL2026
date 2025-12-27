import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
    Easing,
    FadeIn,
    FadeInDown,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withTiming,
} from 'react-native-reanimated';

import { Colors } from '@/constants/Colors';

export default function ComingSoon() {
    const pulseOpacity = useSharedValue(1);

    useEffect(() => {
        pulseOpacity.value = withRepeat(
            withSequence(
                withTiming(0.5, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
                withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.ease) })
            ),
            -1,
            true
        );
    }, []);

    const pulseStyle = useAnimatedStyle(() => ({
        opacity: pulseOpacity.value,
    }));

    return (
        <View style={styles.container}>
            <Animated.View
                entering={FadeInDown.delay(100).duration(600)}
                style={styles.iconContainer}
            >
                <Animated.View style={[styles.iconGlow, pulseStyle]} />
                <View style={styles.iconBackground}>
                    <Ionicons name="cloud-outline" size={48} color={Colors.primary} />
                </View>
            </Animated.View>

            <Animated.Text
                entering={FadeInDown.delay(200).duration(600)}
                style={styles.title}
            >
                API Verification
            </Animated.Text>

            <Animated.Text
                entering={FadeInDown.delay(300).duration(600)}
                style={styles.subtitle}
            >
                Coming Soon
            </Animated.Text>

            <Animated.View
                entering={FadeIn.delay(500).duration(600)}
                style={styles.featureList}
            >
                <FeatureItem
                    icon="keypad-outline"
                    text="Enter Aadhaar number manually"
                />
                <FeatureItem
                    icon="shield-checkmark-outline"
                    text="Real-time UIDAI verification"
                />
                <FeatureItem
                    icon="flash-outline"
                    text="Instant identity validation"
                />
            </Animated.View>

            <Animated.View
                entering={FadeIn.delay(600).duration(600)}
                style={styles.footer}
            >
                <Ionicons name="construct-outline" size={16} color={Colors.textDark} />
                <Text style={styles.footerText}>
                    This feature is under development
                </Text>
            </Animated.View>
        </View>
    );
}

function FeatureItem({ icon, text }: { icon: string; text: string }) {
    return (
        <View style={styles.featureItem}>
            <View style={styles.featureIcon}>
                <Ionicons name={icon as any} size={18} color={Colors.primary} />
            </View>
            <Text style={styles.featureText}>{text}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 32,
    },
    iconContainer: {
        position: 'relative',
        marginBottom: 24,
    },
    iconGlow: {
        position: 'absolute',
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: Colors.primary,
        opacity: 0.1,
        top: -20,
        left: -20,
    },
    iconBackground: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: Colors.primary + '15',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: Colors.primary + '30',
    },
    title: {
        fontFamily: 'Inter_700Bold',
        fontSize: 24,
        color: Colors.text,
        marginBottom: 8,
    },
    subtitle: {
        fontFamily: 'Inter_500Medium',
        fontSize: 16,
        color: Colors.primary,
        marginBottom: 40,
        letterSpacing: 2,
        textTransform: 'uppercase',
    },
    featureList: {
        width: '100%',
        gap: 16,
    },
    featureItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        paddingVertical: 16,
        paddingHorizontal: 20,
        borderRadius: 12,
        gap: 14,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    featureIcon: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: Colors.primary + '20',
        justifyContent: 'center',
        alignItems: 'center',
    },
    featureText: {
        fontFamily: 'Inter_500Medium',
        fontSize: 14,
        color: Colors.text,
        flex: 1,
    },
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 40,
    },
    footerText: {
        fontFamily: 'Inter_400Regular',
        fontSize: 12,
        color: Colors.textDark,
    },
});

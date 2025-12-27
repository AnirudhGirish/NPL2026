import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
    Easing,
    FadeInDown,
    FadeInUp,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withSpring,
    withTiming,
} from 'react-native-reanimated';

import { Colors } from '@/constants/Colors';

const { width, height } = Dimensions.get('window');

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function HomeScreen() {
    const router = useRouter();
    const buttonScale = useSharedValue(1);
    const glowOpacity = useSharedValue(0.3);

    useEffect(() => {
        // Pulsing glow animation
        glowOpacity.value = withRepeat(
            withSequence(
                withTiming(0.6, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
                withTiming(0.3, { duration: 1500, easing: Easing.inOut(Easing.ease) })
            ),
            -1,
            true
        );
    }, []);

    const buttonAnimatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: buttonScale.value }],
    }));

    const glowAnimatedStyle = useAnimatedStyle(() => ({
        opacity: glowOpacity.value,
    }));

    const handlePressIn = () => {
        buttonScale.value = withSpring(0.95);
    };

    const handlePressOut = () => {
        buttonScale.value = withSpring(1);
    };

    const handleVerifyPress = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        router.push('/verify');
    };

    return (
        <View style={styles.container}>
            {/* Background gradient */}
            <LinearGradient
                colors={[Colors.background, '#0F1628', Colors.background]}
                style={StyleSheet.absoluteFill}
            />

            {/* Decorative elements */}
            <Animated.View
                entering={FadeInUp.delay(200).duration(1000)}
                style={styles.decorativeCircle1}
            />
            <Animated.View
                entering={FadeInUp.delay(400).duration(1000)}
                style={styles.decorativeCircle2}
            />

            {/* Main content */}
            <View style={styles.content}>
                {/* NPL26 Badge */}
                <Animated.View
                    entering={FadeInDown.delay(100).duration(800)}
                    style={styles.badge}
                >
                    <Text style={styles.badgeText}>NPL26 EDITION</Text>
                </Animated.View>

                {/* Main Title */}
                <Animated.View entering={FadeInDown.delay(200).duration(800)}>
                    <Text style={styles.title}>Nutan</Text>
                    <Text style={styles.titleAccent}>Premier League</Text>
                </Animated.View>

                {/* Year */}
                <Animated.Text
                    entering={FadeInDown.delay(300).duration(800)}
                    style={styles.year}
                >
                    2026
                </Animated.Text>

                {/* Divider */}
                <Animated.View
                    entering={FadeInDown.delay(400).duration(800)}
                    style={styles.divider}
                />

                {/* Society name */}
                <Animated.Text
                    entering={FadeInDown.delay(500).duration(800)}
                    style={styles.society}
                >
                    By NVPSA
                </Animated.Text>
                <Animated.Text
                    entering={FadeInDown.delay(600).duration(800)}
                    style={styles.school}
                >
                    Nutan Vidyalaya
                </Animated.Text>

                {/* Spacer */}
                <View style={styles.spacer} />

                {/* Verify Button */}
                <Animated.View
                    entering={FadeInUp.delay(800).duration(800)}
                    style={styles.buttonContainer}
                >
                    {/* Glow effect */}
                    <Animated.View style={[styles.buttonGlow, glowAnimatedStyle]} />

                    <AnimatedPressable
                        style={[styles.button, buttonAnimatedStyle]}
                        onPressIn={handlePressIn}
                        onPressOut={handlePressOut}
                        onPress={handleVerifyPress}
                    >
                        <LinearGradient
                            colors={[Colors.primary, Colors.primaryLight, Colors.primary]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={styles.buttonGradient}
                        >
                            <Text style={styles.buttonText}>Verify Aadhaar</Text>
                        </LinearGradient>
                    </AnimatedPressable>
                </Animated.View>

                {/* Footer */}
                <Animated.Text
                    entering={FadeInUp.delay(1000).duration(800)}
                    style={styles.footer}
                >
                    Zero Knowledge • Zero Data • Secure
                </Animated.Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    decorativeCircle1: {
        position: 'absolute',
        top: -150,
        right: -150,
        width: 300,
        height: 300,
        borderRadius: 150,
        backgroundColor: Colors.primary,
        opacity: 0.8,
        zIndex: -1,
    },
    decorativeCircle2: {
        position: 'absolute',
        bottom: -200,
        left: -150,
        width: 400,
        height: 400,
        borderRadius: 200,
        backgroundColor: Colors.primary,
        opacity: 0.8,
        zIndex: -1,
    },
    content: {
        flex: 1,
        paddingHorizontal: 32,
        paddingTop: height * 0.15,
        alignItems: 'center',
    },
    badge: {
        backgroundColor: Colors.primary + '20',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: Colors.primary + '40',
        marginBottom: 24,
    },
    badgeText: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 12,
        color: Colors.primary,
        letterSpacing: 2,
    },
    title: {
        fontFamily: 'Inter_700Bold',
        fontSize: 48,
        color: Colors.text,
        textAlign: 'center',
        letterSpacing: -1,
    },
    titleAccent: {
        fontFamily: 'Inter_700Bold',
        fontSize: 48,
        color: Colors.primary,
        textAlign: 'center',
        letterSpacing: -1,
        marginTop: -8,
    },
    year: {
        fontFamily: 'Inter_400Regular',
        fontSize: 80,
        color: Colors.primary + '30',
        marginTop: -10,
        letterSpacing: 10,
    },
    divider: {
        width: 60,
        height: 3,
        backgroundColor: Colors.primary,
        borderRadius: 2,
        marginVertical: 24,
    },
    society: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 18,
        color: Colors.textMuted,
        letterSpacing: 3,
    },
    school: {
        fontFamily: 'Inter_400Regular',
        fontSize: 16,
        color: Colors.textDark,
        marginTop: 4,
    },
    spacer: {
        flex: 1,
        minHeight: 40,
    },
    buttonContainer: {
        width: '100%',
        alignItems: 'center',
        marginBottom: 24,
    },
    buttonGlow: {
        position: 'absolute',
        width: 280,
        height: 80,
        backgroundColor: Colors.primary,
        borderRadius: 40,
        top: -10,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.5,
        shadowRadius: 30,
        elevation: 20,
    },
    button: {
        width: 260,
        height: 60,
        borderRadius: 30,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 8,
    },
    buttonGradient: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonText: {
        fontFamily: 'Inter_700Bold',
        fontSize: 18,
        color: Colors.background,
        letterSpacing: 1,
    },
    footer: {
        fontFamily: 'Inter_400Regular',
        fontSize: 12,
        color: Colors.textDark,
        marginBottom: 40,
        letterSpacing: 1,
    },
});

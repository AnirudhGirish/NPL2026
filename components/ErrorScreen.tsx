import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { Colors } from '@/constants/Colors';

interface ErrorScreenProps {
    title?: string;
    message?: string;
    onRetry?: () => void;
    showHomeButton?: boolean;
}

export default function ErrorScreen({
    title = 'Something went wrong',
    message = 'An unexpected error occurred. Please try again.',
    onRetry,
    showHomeButton = true,
}: ErrorScreenProps) {
    const router = useRouter();

    return (
        <View style={styles.container}>
            <Animated.View entering={FadeIn.duration(500)} style={styles.iconContainer}>
                <View style={styles.iconBackground}>
                    <Ionicons name="alert-circle-outline" size={64} color={Colors.error} />
                </View>
            </Animated.View>

            <Animated.Text entering={FadeInDown.delay(100).duration(500)} style={styles.title}>
                {title}
            </Animated.Text>

            <Animated.Text entering={FadeInDown.delay(200).duration(500)} style={styles.message}>
                {message}
            </Animated.Text>

            <Animated.View entering={FadeInDown.delay(300).duration(500)} style={styles.buttonContainer}>
                {onRetry && (
                    <Pressable style={styles.retryButton} onPress={onRetry}>
                        <Ionicons name="refresh" size={20} color={Colors.text} />
                        <Text style={styles.retryButtonText}>Try Again</Text>
                    </Pressable>
                )}

                {showHomeButton && (
                    <Pressable style={styles.homeButton} onPress={() => router.replace('/')}>
                        <Ionicons name="home-outline" size={20} color={Colors.primary} />
                        <Text style={styles.homeButtonText}>Go Home</Text>
                    </Pressable>
                )}
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 32,
    },
    iconContainer: {
        marginBottom: 24,
    },
    iconBackground: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: Colors.error + '15',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: Colors.error + '30',
    },
    title: {
        fontFamily: 'Inter_700Bold',
        fontSize: 24,
        color: Colors.text,
        textAlign: 'center',
        marginBottom: 12,
    },
    message: {
        fontFamily: 'Inter_400Regular',
        fontSize: 16,
        color: Colors.textMuted,
        textAlign: 'center',
        maxWidth: 300,
        lineHeight: 24,
        marginBottom: 32,
    },
    buttonContainer: {
        flexDirection: 'column',
        gap: 16,
        width: '100%',
    },
    retryButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.surface,
        paddingVertical: 16,
        paddingHorizontal: 32,
        borderRadius: 12,
        gap: 10,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    retryButtonText: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 16,
        color: Colors.text,
    },
    homeButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'transparent',
        paddingVertical: 16,
        paddingHorizontal: 32,
        borderRadius: 12,
        gap: 10,
        borderWidth: 1,
        borderColor: Colors.primary + '50',
    },
    homeButtonText: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 16,
        color: Colors.primary,
    },
});

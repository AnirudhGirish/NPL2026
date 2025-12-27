import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { Colors } from '@/constants/Colors';

interface CameraErrorProps {
    type: 'permission_denied' | 'camera_unavailable' | 'scan_error';
    onRetry?: () => void;
    onRequestPermission?: () => void;
}

const errorInfo = {
    permission_denied: {
        icon: 'eye-off-outline',
        title: 'Camera Access Denied',
        message: 'Please enable camera access in your device settings to scan Aadhaar QR codes.',
        buttonText: 'Request Permission',
    },
    camera_unavailable: {
        icon: 'camera-outline',
        title: 'Camera Unavailable',
        message: 'The camera is currently unavailable. Please make sure no other app is using it.',
        buttonText: 'Try Again',
    },
    scan_error: {
        icon: 'qr-code-outline',
        title: 'Scan Error',
        message: 'Could not read the QR code. Please ensure the code is clearly visible and try again.',
        buttonText: 'Retry Scan',
    },
};

export default function CameraError({ type, onRetry, onRequestPermission }: CameraErrorProps) {
    const info = errorInfo[type];
    const handlePress = type === 'permission_denied' ? onRequestPermission : onRetry;

    return (
        <View style={styles.container}>
            <Animated.View entering={FadeIn.duration(500)} style={styles.iconContainer}>
                <View style={styles.iconBackground}>
                    <Ionicons name={info.icon as any} size={48} color={Colors.warning} />
                </View>
            </Animated.View>

            <Animated.Text entering={FadeInDown.delay(100).duration(500)} style={styles.title}>
                {info.title}
            </Animated.Text>

            <Animated.Text entering={FadeInDown.delay(200).duration(500)} style={styles.message}>
                {info.message}
            </Animated.Text>

            {handlePress && (
                <Animated.View entering={FadeInDown.delay(300).duration(500)}>
                    <Pressable style={styles.button} onPress={handlePress}>
                        <Ionicons name="refresh" size={18} color={Colors.background} />
                        <Text style={styles.buttonText}>{info.buttonText}</Text>
                    </Pressable>
                </Animated.View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 32,
        borderRadius: 24,
    },
    iconContainer: {
        marginBottom: 24,
    },
    iconBackground: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: Colors.warning + '15',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: Colors.warning + '30',
    },
    title: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 20,
        color: Colors.text,
        textAlign: 'center',
        marginBottom: 12,
    },
    message: {
        fontFamily: 'Inter_400Regular',
        fontSize: 14,
        color: Colors.textMuted,
        textAlign: 'center',
        maxWidth: 280,
        lineHeight: 22,
        marginBottom: 24,
    },
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.primary,
        paddingVertical: 14,
        paddingHorizontal: 28,
        borderRadius: 12,
        gap: 8,
    },
    buttonText: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 15,
        color: Colors.background,
    },
});

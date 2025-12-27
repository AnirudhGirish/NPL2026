import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import {
    ActivityIndicator,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import Animated, {
    FadeIn,
    FadeInDown,
    FadeOut,
    SlideInRight,
} from 'react-native-reanimated';

import { Colors } from '@/constants/Colors';
import { generateOTP, VerificationResponse, verifyOTP } from '@/utils/aadhaarApi';

type Step = 'input' | 'otp' | 'loading' | 'success' | 'error';

export default function APIVerification() {
    const [step, setStep] = useState<Step>('input');
    const [aadhaarNumber, setAadhaarNumber] = useState('');
    const [otp, setOtp] = useState('');
    const [requestId, setRequestId] = useState('');
    const [result, setResult] = useState<VerificationResponse['data'] | null>(null);
    const [error, setError] = useState('');

    const formatAadhaar = (text: string) => {
        const digits = text.replace(/\D/g, '').slice(0, 12);
        const parts = [];
        for (let i = 0; i < digits.length; i += 4) {
            parts.push(digits.slice(i, i + 4));
        }
        return parts.join(' ');
    };

    const handleAadhaarChange = (text: string) => {
        const formatted = formatAadhaar(text);
        setAadhaarNumber(formatted);
    };

    const getRawAadhaar = () => aadhaarNumber.replace(/\s/g, '');

    const handleGenerateOTP = async () => {
        Keyboard.dismiss();
        const raw = getRawAadhaar();

        if (raw.length !== 12) {
            setError('Please enter a valid 12-digit Aadhaar number');
            return;
        }

        setStep('loading');
        setError('');

        try {
            const response = await generateOTP(raw);

            if (response.success) {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                setRequestId(response.requestId || '');
                setStep('otp');
            } else {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
                setError(response.error || 'Failed to send OTP');
                setStep('error');
            }
        } catch (e) {
            setError('Network error. Please try again.');
            setStep('error');
        }
    };

    const handleVerifyOTP = async () => {
        Keyboard.dismiss();

        if (otp.length !== 6) {
            setError('Please enter a valid 6-digit OTP');
            return;
        }

        setStep('loading');
        setError('');

        try {
            const response = await verifyOTP(getRawAadhaar(), otp, requestId);

            if (response.success && response.data) {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                setResult(response.data);
                setStep('success');
            } else {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
                setError(response.error || 'Verification failed');
                setStep('error');
            }
        } catch (e) {
            setError('Network error. Please try again.');
            setStep('error');
        }
    };

    const handleReset = () => {
        setStep('input');
        setAadhaarNumber('');
        setOtp('');
        setRequestId('');
        setResult(null);
        setError('');
    };

    const handleRetry = () => {
        setError('');
        if (step === 'error' && requestId) {
            setStep('otp');
        } else {
            setStep('input');
        }
    };

    // Input Step - Enter Aadhaar Number
    if (step === 'input') {
        return (
            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <Animated.View entering={FadeInDown.duration(500)} style={styles.content}>
                    <View style={styles.iconContainer}>
                        <View style={styles.iconBackground}>
                            <Ionicons name="keypad-outline" size={40} color={Colors.primary} />
                        </View>
                    </View>

                    <Text style={styles.title}>Enter Aadhaar Number</Text>
                    <Text style={styles.subtitle}>
                        We'll send an OTP to your registered mobile
                    </Text>

                    <View style={styles.inputContainer}>
                        <TextInput
                            style={styles.input}
                            placeholder="XXXX XXXX XXXX"
                            placeholderTextColor={Colors.textDark}
                            value={aadhaarNumber}
                            onChangeText={handleAadhaarChange}
                            keyboardType="number-pad"
                            maxLength={14} // 12 digits + 2 spaces
                        />
                    </View>

                    <Pressable style={styles.button} onPress={handleGenerateOTP}>
                        <Text style={styles.buttonText}>Send OTP</Text>
                        <Ionicons name="arrow-forward" size={20} color={Colors.background} />
                    </Pressable>

                    <View style={styles.demoNote}>
                        <Ionicons name="information-circle-outline" size={16} color={Colors.textMuted} />
                        <Text style={styles.demoNoteText}>
                            Demo mode: Any 12-digit number works. OTP: 123456
                        </Text>
                    </View>
                </Animated.View>
            </KeyboardAvoidingView>
        );
    }

    // OTP Step
    if (step === 'otp') {
        return (
            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <Animated.View entering={SlideInRight.duration(400)} style={styles.content}>
                    <View style={styles.iconContainer}>
                        <View style={styles.iconBackground}>
                            <Ionicons name="lock-closed-outline" size={40} color={Colors.primary} />
                        </View>
                    </View>

                    <Text style={styles.title}>Enter OTP</Text>
                    <Text style={styles.subtitle}>
                        OTP sent to registered mobile number
                    </Text>

                    <View style={styles.inputContainer}>
                        <TextInput
                            style={styles.input}
                            placeholder="6-digit OTP"
                            placeholderTextColor={Colors.textDark}
                            value={otp}
                            onChangeText={(text) => setOtp(text.replace(/\D/g, '').slice(0, 6))}
                            keyboardType="number-pad"
                            maxLength={6}
                        />
                    </View>

                    {error ? (
                        <Animated.Text entering={FadeIn} style={styles.errorText}>
                            {error}
                        </Animated.Text>
                    ) : null}

                    <Pressable style={styles.button} onPress={handleVerifyOTP}>
                        <Text style={styles.buttonText}>Verify</Text>
                        <Ionicons name="checkmark" size={20} color={Colors.background} />
                    </Pressable>

                    <Pressable style={styles.linkButton} onPress={handleReset}>
                        <Ionicons name="arrow-back" size={18} color={Colors.textMuted} />
                        <Text style={styles.linkButtonText}>Change Aadhaar Number</Text>
                    </Pressable>
                </Animated.View>
            </KeyboardAvoidingView>
        );
    }

    // Loading Step
    if (step === 'loading') {
        return (
            <View style={styles.container}>
                <Animated.View entering={FadeIn} exiting={FadeOut} style={styles.loadingContent}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                    <Text style={styles.loadingText}>Verifying...</Text>
                </Animated.View>
            </View>
        );
    }

    // Success Step
    if (step === 'success' && result) {
        return (
            <View style={styles.container}>
                <Animated.View entering={FadeInDown.duration(500)} style={styles.content}>
                    <View style={styles.successIcon}>
                        <View style={styles.successIconInner}>
                            <Ionicons name="checkmark" size={48} color={Colors.text} />
                        </View>
                    </View>

                    <Text style={styles.successTitle}>Verified</Text>

                    <View style={styles.resultCard}>
                        <View style={styles.resultHeader}>
                            <View style={styles.avatar}>
                                <Text style={styles.avatarText}>
                                    {result.name?.charAt(0).toUpperCase() || '?'}
                                </Text>
                            </View>
                            <View>
                                <Text style={styles.resultName}>{result.name}</Text>
                                <Text style={styles.resultAadhaar}>{result.maskedAadhaar}</Text>
                            </View>
                        </View>

                        <View style={styles.resultDivider} />

                        <View style={styles.resultRow}>
                            <View style={styles.resultItem}>
                                <Ionicons name="calendar-outline" size={18} color={Colors.primary} />
                                <View>
                                    <Text style={styles.resultLabel}>Date of Birth</Text>
                                    <Text style={styles.resultValue}>{result.dateOfBirth}</Text>
                                </View>
                            </View>
                            <View style={styles.resultItem}>
                                <Ionicons name="person-outline" size={18} color={Colors.primary} />
                                <View>
                                    <Text style={styles.resultLabel}>Gender</Text>
                                    <Text style={styles.resultValue}>{result.gender}</Text>
                                </View>
                            </View>
                        </View>

                        {result.address && (
                            <View style={styles.addressBox}>
                                <Ionicons name="location-outline" size={18} color={Colors.primary} />
                                <Text style={styles.addressText}>{result.address}</Text>
                            </View>
                        )}
                    </View>

                    <Pressable style={styles.clearButton} onPress={handleReset}>
                        <Ionicons name="refresh" size={20} color={Colors.text} />
                        <Text style={styles.clearButtonText}>Verify Another</Text>
                    </Pressable>
                </Animated.View>
            </View>
        );
    }

    // Error Step
    return (
        <View style={styles.container}>
            <Animated.View entering={FadeInDown.duration(500)} style={styles.content}>
                <View style={styles.errorIcon}>
                    <View style={styles.errorIconInner}>
                        <Ionicons name="close" size={48} color={Colors.text} />
                    </View>
                </View>

                <Text style={styles.errorTitle}>Verification Failed</Text>
                <Text style={styles.errorMessage}>{error}</Text>

                <Pressable style={styles.button} onPress={handleRetry}>
                    <Ionicons name="refresh" size={20} color={Colors.background} />
                    <Text style={styles.buttonText}>Try Again</Text>
                </Pressable>

                <Pressable style={styles.linkButton} onPress={handleReset}>
                    <Ionicons name="arrow-back" size={18} color={Colors.textMuted} />
                    <Text style={styles.linkButtonText}>Start Over</Text>
                </Pressable>
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    loadingContent: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 16,
    },
    loadingText: {
        fontFamily: 'Inter_500Medium',
        fontSize: 16,
        color: Colors.textMuted,
    },
    iconContainer: {
        marginBottom: 24,
    },
    iconBackground: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: Colors.primary + '20',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: Colors.primary + '40',
    },
    title: {
        fontFamily: 'Inter_700Bold',
        fontSize: 24,
        color: Colors.text,
        marginBottom: 8,
    },
    subtitle: {
        fontFamily: 'Inter_400Regular',
        fontSize: 14,
        color: Colors.textMuted,
        textAlign: 'center',
        marginBottom: 32,
    },
    inputContainer: {
        width: '100%',
        marginBottom: 24,
    },
    input: {
        backgroundColor: Colors.surface,
        borderRadius: 16,
        paddingHorizontal: 20,
        paddingVertical: 18,
        fontSize: 24,
        fontFamily: 'Inter_600SemiBold',
        color: Colors.text,
        textAlign: 'center',
        letterSpacing: 2,
        borderWidth: 2,
        borderColor: Colors.border,
    },
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.primary,
        paddingVertical: 16,
        paddingHorizontal: 32,
        borderRadius: 14,
        gap: 10,
        width: '100%',
    },
    buttonText: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 17,
        color: Colors.background,
    },
    linkButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 20,
        padding: 10,
    },
    linkButtonText: {
        fontFamily: 'Inter_500Medium',
        fontSize: 14,
        color: Colors.textMuted,
    },
    demoNote: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 24,
        padding: 12,
        backgroundColor: Colors.surface,
        borderRadius: 10,
    },
    demoNoteText: {
        fontFamily: 'Inter_400Regular',
        fontSize: 12,
        color: Colors.textMuted,
        flex: 1,
    },
    errorText: {
        fontFamily: 'Inter_500Medium',
        fontSize: 14,
        color: Colors.error,
        marginBottom: 16,
    },
    successIcon: {
        marginBottom: 24,
    },
    successIconInner: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: Colors.success,
        justifyContent: 'center',
        alignItems: 'center',
    },
    successTitle: {
        fontFamily: 'Inter_700Bold',
        fontSize: 24,
        color: Colors.success,
        marginBottom: 24,
    },
    resultCard: {
        width: '100%',
        backgroundColor: Colors.surface,
        borderRadius: 20,
        padding: 20,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    resultHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    avatar: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontFamily: 'Inter_700Bold',
        fontSize: 24,
        color: Colors.background,
    },
    resultName: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 18,
        color: Colors.text,
    },
    resultAadhaar: {
        fontFamily: 'Inter_400Regular',
        fontSize: 13,
        color: Colors.textMuted,
        marginTop: 2,
    },
    resultDivider: {
        height: 1,
        backgroundColor: Colors.border,
        marginVertical: 16,
    },
    resultRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    resultItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        flex: 1,
    },
    resultLabel: {
        fontFamily: 'Inter_400Regular',
        fontSize: 11,
        color: Colors.textMuted,
        textTransform: 'uppercase',
    },
    resultValue: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 15,
        color: Colors.text,
    },
    addressBox: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 10,
        marginTop: 16,
        padding: 14,
        backgroundColor: Colors.surfaceLight,
        borderRadius: 12,
    },
    addressText: {
        fontFamily: 'Inter_400Regular',
        fontSize: 14,
        color: Colors.text,
        flex: 1,
        lineHeight: 20,
    },
    clearButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.surface,
        paddingVertical: 16,
        paddingHorizontal: 32,
        borderRadius: 14,
        gap: 10,
        width: '100%',
        marginTop: 20,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    clearButtonText: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 16,
        color: Colors.text,
    },
    errorIcon: {
        marginBottom: 24,
    },
    errorIconInner: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: Colors.error,
        justifyContent: 'center',
        alignItems: 'center',
    },
    errorTitle: {
        fontFamily: 'Inter_700Bold',
        fontSize: 24,
        color: Colors.error,
        marginBottom: 12,
    },
    errorMessage: {
        fontFamily: 'Inter_400Regular',
        fontSize: 14,
        color: Colors.textMuted,
        textAlign: 'center',
        marginBottom: 32,
    },
});

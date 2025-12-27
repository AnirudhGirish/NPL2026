import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
    FadeIn,
    FadeInDown,
    useAnimatedStyle,
    useSharedValue,
    withSequence,
    withSpring,
    withTiming,
} from 'react-native-reanimated';

import { Colors } from '@/constants/Colors';
import { AadhaarData, formatDOB, getLast4Digits } from '@/utils/aadhaarParser';

interface PlayerCardProps {
    data: AadhaarData;
    onClear: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function PlayerCard({ data, onClear }: PlayerCardProps) {
    const buttonScale = useSharedValue(1);
    const checkmarkScale = useSharedValue(0);

    useEffect(() => {
        // Animate checkmark on mount
        checkmarkScale.value = withSequence(
            withTiming(0, { duration: 0 }),
            withSpring(1.2),
            withSpring(1)
        );
    }, []);

    const buttonAnimatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: buttonScale.value }],
    }));

    const checkmarkAnimatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: checkmarkScale.value }],
    }));

    const handlePressIn = () => {
        buttonScale.value = withSpring(0.95);
    };

    const handlePressOut = () => {
        buttonScale.value = withSpring(1);
    };

    return (
        <ScrollView
            style={styles.container}
            contentContainerStyle={styles.contentContainer}
            showsVerticalScrollIndicator={false}
        >
            {/* Status Badge */}
            <Animated.View
                entering={FadeInDown.delay(100).duration(500)}
                style={styles.statusContainer}
            >
                <Animated.View style={[styles.checkmarkContainer, checkmarkAnimatedStyle]}>
                    <LinearGradient
                        colors={data.isValid ? [...Colors.gradientSuccess] : [Colors.error, Colors.error]}
                        style={styles.checkmarkGradient}
                    >
                        <Ionicons
                            name={data.isValid ? "checkmark" : "close"}
                            size={32}
                            color={Colors.text}
                        />
                    </LinearGradient>
                </Animated.View>
                <Text style={styles.statusText}>
                    {data.isValid ? 'Identity Verified' : 'Verification Failed'}
                </Text>
            </Animated.View>

            {/* Player Card */}
            <Animated.View
                entering={FadeInDown.delay(200).duration(500)}
                style={styles.card}
            >
                {/* Card Header */}
                <View style={styles.cardHeader}>
                    <View style={styles.avatarContainer}>
                        <LinearGradient
                            colors={[Colors.primary, Colors.primaryLight]}
                            style={styles.avatar}
                        >
                            <Text style={styles.avatarText}>
                                {data.name?.charAt(0)?.toUpperCase() || '?'}
                            </Text>
                        </LinearGradient>
                    </View>
                    <View style={styles.headerInfo}>
                        <Text style={styles.playerName}>{data.name || 'Unknown'}</Text>
                        <View style={styles.aadhaarBadge}>
                            <Ionicons name="shield-checkmark" size={14} color={Colors.primary} />
                            <Text style={styles.aadhaarNumber}>
                                XXXX XXXX {getLast4Digits(data.referenceId)}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Divider */}
                <View style={styles.divider} />

                {/* Info Grid - DOB and Gender */}
                <View style={styles.infoGrid}>
                    <View style={styles.infoItem}>
                        <View style={styles.infoIcon}>
                            <Ionicons name="calendar-outline" size={18} color={Colors.primary} />
                        </View>
                        <View style={styles.infoTextContainer}>
                            <Text style={styles.infoLabel}>DATE OF BIRTH</Text>
                            <Text style={styles.infoValue}>{formatDOB(data.dateOfBirth)}</Text>
                        </View>
                    </View>
                    <View style={styles.infoItem}>
                        <View style={styles.infoIcon}>
                            <Ionicons name="person-outline" size={18} color={Colors.primary} />
                        </View>
                        <View style={styles.infoTextContainer}>
                            <Text style={styles.infoLabel}>GENDER</Text>
                            <Text style={styles.infoValue}>{data.gender || 'N/A'}</Text>
                        </View>
                    </View>
                </View>

                {/* Address */}
                {data.rawAddress && (
                    <View style={styles.addressContainer}>
                        <View style={styles.addressHeader}>
                            <Ionicons name="location-outline" size={18} color={Colors.textMuted} />
                            <Text style={styles.addressLabel}>Address</Text>
                        </View>
                        <Text style={styles.addressText}>{data.rawAddress}</Text>
                    </View>
                )}

                {/* Verification Details */}
                <View style={styles.verificationDetails}>
                    <View style={styles.verificationItem}>
                        <Ionicons
                            name={data.hasMobile ? "checkmark-circle" : "ellipse-outline"}
                            size={18}
                            color={data.hasMobile ? Colors.success : Colors.textDark}
                        />
                        <Text style={[
                            styles.verificationText,
                            !data.hasMobile && styles.verificationTextInactive
                        ]}>
                            Mobile Linked
                        </Text>
                    </View>
                    <View style={styles.verificationItem}>
                        <Ionicons
                            name={data.hasEmail ? "checkmark-circle" : "ellipse-outline"}
                            size={18}
                            color={data.hasEmail ? Colors.success : Colors.textDark}
                        />
                        <Text style={[
                            styles.verificationText,
                            !data.hasEmail && styles.verificationTextInactive
                        ]}>
                            Email Linked
                        </Text>
                    </View>
                </View>
            </Animated.View>

            {/* Clear Button */}
            <Animated.View
                entering={FadeInDown.delay(400).duration(500)}
                style={styles.buttonContainer}
            >
                <AnimatedPressable
                    style={[styles.clearButton, buttonAnimatedStyle]}
                    onPressIn={handlePressIn}
                    onPressOut={handlePressOut}
                    onPress={onClear}
                >
                    <Ionicons name="refresh" size={22} color={Colors.text} />
                    <Text style={styles.clearButtonText}>Clear & Scan Next</Text>
                </AnimatedPressable>
            </Animated.View>

            {/* Footer note */}
            <Animated.View
                entering={FadeIn.delay(600).duration(500)}
                style={styles.footer}
            >
                <Ionicons name="shield-checkmark-outline" size={16} color={Colors.textDark} />
                <Text style={styles.footerText}>
                    No data stored. Zero knowledge verification.
                </Text>
            </Animated.View>
        </ScrollView>
    );
}

function InfoItem({ icon, label, value }: { icon: string; label: string; value: string }) {
    return (
        <View style={styles.infoItem}>
            <View style={styles.infoIcon}>
                <Ionicons name={icon as any} size={18} color={Colors.primary} />
            </View>
            <View>
                <Text style={styles.infoLabel}>{label}</Text>
                <Text style={styles.infoValue}>{value}</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    contentContainer: {
        paddingBottom: 32,
    },
    statusContainer: {
        alignItems: 'center',
        marginBottom: 24,
        marginTop: 16,
    },
    checkmarkContainer: {
        marginBottom: 12,
    },
    checkmarkGradient: {
        width: 64,
        height: 64,
        borderRadius: 32,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: Colors.success,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 16,
        elevation: 8,
    },
    statusText: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 18,
        color: Colors.text,
    },
    card: {
        backgroundColor: Colors.surface,
        borderRadius: 20,
        padding: 24,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    avatarContainer: {
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    avatar: {
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        fontFamily: 'Inter_700Bold',
        fontSize: 24,
        color: Colors.background,
    },
    headerInfo: {
        flex: 1,
    },
    playerName: {
        fontFamily: 'Inter_700Bold',
        fontSize: 20,
        color: Colors.text,
        marginBottom: 4,
    },
    aadhaarBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    aadhaarNumber: {
        fontFamily: 'Inter_500Medium',
        fontSize: 13,
        color: Colors.textMuted,
        letterSpacing: 1,
    },
    divider: {
        height: 1,
        backgroundColor: Colors.border,
        marginVertical: 20,
    },
    infoGrid: {
        flexDirection: 'row',
        gap: 16,
    },
    infoItem: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        backgroundColor: Colors.surfaceLight,
        padding: 12,
        borderRadius: 12,
        overflow: 'hidden',
    },
    infoIcon: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: Colors.primary + '20',
        justifyContent: 'center',
        alignItems: 'center',
    },
    infoTextContainer: {
        flex: 1,
    },
    infoLabel: {
        fontFamily: 'Inter_400Regular',
        fontSize: 10,
        color: Colors.textMuted,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    infoValue: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 14,
        color: Colors.text,
        marginTop: 2,
    },
    addressContainer: {
        marginTop: 16,
        backgroundColor: Colors.surfaceLight,
        padding: 16,
        borderRadius: 12,
    },
    addressHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 8,
    },
    addressLabel: {
        fontFamily: 'Inter_500Medium',
        fontSize: 12,
        color: Colors.textMuted,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    addressText: {
        fontFamily: 'Inter_400Regular',
        fontSize: 14,
        color: Colors.text,
        lineHeight: 22,
    },
    verificationDetails: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 24,
        marginTop: 20,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
    },
    verificationItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    verificationText: {
        fontFamily: 'Inter_500Medium',
        fontSize: 13,
        color: Colors.success,
    },
    verificationTextInactive: {
        color: Colors.textDark,
    },
    buttonContainer: {
        marginTop: 24,
    },
    clearButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.surface,
        paddingVertical: 18,
        borderRadius: 16,
        gap: 10,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    clearButtonText: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 16,
        color: Colors.text,
    },
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        marginTop: 24,
    },
    footerText: {
        fontFamily: 'Inter_400Regular',
        fontSize: 12,
        color: Colors.textDark,
    },
});

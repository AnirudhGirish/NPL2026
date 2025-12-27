import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
    FadeIn,
    FadeOut,
    SlideInRight,
    SlideOutLeft,
    useAnimatedStyle,
    useSharedValue,
    withSpring
} from 'react-native-reanimated';

import APIVerification from '@/components/APIVerification';
import PlayerCard from '@/components/PlayerCard';
import QRScanner from '@/components/QRScanner';
import { Colors } from '@/constants/Colors';
import { AadhaarData, isValidAadhaarData, parseAadhaarQR } from '@/utils/aadhaarParser';

const { width } = Dimensions.get('window');

type TabType = 'qr' | 'api';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function VerifyScreen() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<TabType>('qr');
    const [scannedData, setScannedData] = useState<AadhaarData | null>(null);
    const [isScanning, setIsScanning] = useState(true);
    const tabIndicatorPosition = useSharedValue(0);

    const handleTabPress = (tab: TabType) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        setActiveTab(tab);
        tabIndicatorPosition.value = withSpring(tab === 'qr' ? 0 : 1);
    };

    const handleBarcodeScanned = (data: string) => {
        // Prevent multiple scans
        if (!isScanning) return;

        setIsScanning(false);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

        // Try to parse the Aadhaar QR data
        const parsedData = parseAadhaarQR(data);

        if (parsedData && isValidAadhaarData(parsedData)) {
            setScannedData(parsedData);
        } else {
            // If parsing fails, create a mock display for demo
            // In production, show error message
            setScannedData({
                referenceId: 'XXXX',
                name: 'Scan Error',
                dateOfBirth: 'N/A',
                gender: 'N/A',
                rawAddress: 'Could not parse Aadhaar data. Please try a valid Secure QR code.',
                hasEmail: false,
                hasMobile: false,
                isValid: false,
            });
        }
    };

    const handleClear = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        setScannedData(null);
        setIsScanning(true);
    };

    const handleBack = () => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        router.back();
    };

    const tabIndicatorStyle = useAnimatedStyle(() => {
        const tabWidth = (width - 32 - 8) / 2; // Full width minus padding, divided by 2
        return {
            transform: [{ translateX: tabIndicatorPosition.value * tabWidth }],
        };
    });

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <Pressable onPress={handleBack} style={styles.backButton}>
                    <Ionicons name="chevron-back" size={28} color={Colors.text} />
                </Pressable>
                <Text style={styles.headerTitle}>Verify Player</Text>
                <View style={styles.headerSpacer} />
            </View>

            {/* Tab Bar */}
            <View style={styles.tabBar}>
                <View style={styles.tabContainer}>
                    <Animated.View style={[styles.tabIndicator, tabIndicatorStyle]} />

                    <Pressable
                        style={styles.tab}
                        onPress={() => handleTabPress('qr')}
                    >
                        <Ionicons
                            name="qr-code-outline"
                            size={20}
                            color={activeTab === 'qr' ? Colors.background : Colors.textMuted}
                        />
                        <Text style={[
                            styles.tabText,
                            activeTab === 'qr' && styles.tabTextActive
                        ]}>
                            QR Scan
                        </Text>
                    </Pressable>

                    <Pressable
                        style={styles.tab}
                        onPress={() => handleTabPress('api')}
                    >
                        <Ionicons
                            name="cloud-outline"
                            size={20}
                            color={activeTab === 'api' ? Colors.background : Colors.textMuted}
                        />
                        <Text style={[
                            styles.tabText,
                            activeTab === 'api' && styles.tabTextActive
                        ]}>
                            API
                        </Text>
                    </Pressable>
                </View>
            </View>

            {/* Content */}
            <View style={styles.content}>
                {activeTab === 'qr' ? (
                    scannedData ? (
                        <Animated.View
                            entering={SlideInRight.duration(300)}
                            exiting={SlideOutLeft.duration(300)}
                            style={styles.resultContainer}
                        >
                            <PlayerCard
                                data={scannedData}
                                onClear={handleClear}
                            />
                        </Animated.View>
                    ) : (
                        <Animated.View
                            entering={FadeIn.duration(300)}
                            exiting={FadeOut.duration(300)}
                            style={styles.scannerContainer}
                        >
                            <QRScanner
                                onBarcodeScanned={handleBarcodeScanned}
                                isScanning={isScanning}
                            />
                        </Animated.View>
                    )
                ) : (
                    <APIVerification />
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 60,
        paddingHorizontal: 16,
        paddingBottom: 16,
    },
    backButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: Colors.surface,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 18,
        color: Colors.text,
    },
    headerSpacer: {
        width: 44,
    },
    tabBar: {
        paddingHorizontal: 16,
        marginBottom: 16,
    },
    tabContainer: {
        flexDirection: 'row',
        backgroundColor: Colors.surface,
        borderRadius: 16,
        padding: 4,
        position: 'relative',
    },
    tabIndicator: {
        position: 'absolute',
        width: '50%',
        height: '100%',
        backgroundColor: Colors.primary,
        borderRadius: 12,
        left: 0,
        top: 0,
    },
    tab: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
        gap: 8,
        zIndex: 1,
    },
    tabText: {
        fontFamily: 'Inter_500Medium',
        fontSize: 14,
        color: Colors.textMuted,
    },
    tabTextActive: {
        color: Colors.background,
        fontFamily: 'Inter_600SemiBold',
    },
    content: {
        flex: 1,
        paddingHorizontal: 16,
    },
    scannerContainer: {
        flex: 1,
        borderRadius: 24,
        overflow: 'hidden',
    },
    resultContainer: {
        flex: 1,
    },
});

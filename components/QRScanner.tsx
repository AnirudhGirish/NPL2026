import { Ionicons } from '@expo/vector-icons';
import { BarcodeScanningResult, CameraView, useCameraPermissions } from 'expo-camera';
import { useEffect } from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withTiming,
} from 'react-native-reanimated';

import { Colors } from '@/constants/Colors';

const { width } = Dimensions.get('window');
const SCANNER_SIZE = width - 80;

interface QRScannerProps {
    onBarcodeScanned: (data: string) => void;
    isScanning: boolean;
}

export default function QRScanner({ onBarcodeScanned, isScanning }: QRScannerProps) {
    const [permission, requestPermission] = useCameraPermissions();
    const scanLinePosition = useSharedValue(0);

    useEffect(() => {
        if (isScanning) {
            // Animate scan line
            scanLinePosition.value = withRepeat(
                withSequence(
                    withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
                    withTiming(0, { duration: 2000, easing: Easing.inOut(Easing.ease) })
                ),
                -1,
                false
            );
        }
    }, [isScanning]);

    const scanLineStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: scanLinePosition.value * (SCANNER_SIZE - 4) }],
    }));

    const handleBarCodeScanned = (result: BarcodeScanningResult) => {
        if (isScanning && result.data) {
            onBarcodeScanned(result.data);
        }
    };

    if (!permission) {
        return (
            <View style={styles.centered}>
                <Text style={styles.permissionText}>Loading camera...</Text>
            </View>
        );
    }

    if (!permission.granted) {
        return (
            <View style={styles.centered}>
                <Ionicons name="camera-outline" size={64} color={Colors.textMuted} />
                <Text style={styles.permissionText}>Camera access required</Text>
                <Text style={styles.permissionSubtext}>
                    We need camera access to scan Aadhaar QR codes
                </Text>
                <View style={styles.permissionButton}>
                    <Text
                        style={styles.permissionButtonText}
                        onPress={requestPermission}
                    >
                        Grant Permission
                    </Text>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <CameraView
                style={StyleSheet.absoluteFill}
                facing="back"
                barcodeScannerSettings={{
                    barcodeTypes: ['qr'],
                }}
                onBarcodeScanned={handleBarCodeScanned}
            />

            {/* Overlay */}
            <View style={styles.overlay}>
                {/* Top overlay */}
                <View style={styles.overlaySection} />

                {/* Middle section with scanner window */}
                <View style={styles.middleSection}>
                    <View style={styles.overlaySection} />

                    {/* Scanner frame */}
                    <View style={styles.scannerFrame}>
                        {/* Corner brackets */}
                        <View style={[styles.corner, styles.cornerTL]} />
                        <View style={[styles.corner, styles.cornerTR]} />
                        <View style={[styles.corner, styles.cornerBL]} />
                        <View style={[styles.corner, styles.cornerBR]} />

                        {/* Scan line */}
                        {isScanning && (
                            <Animated.View style={[styles.scanLine, scanLineStyle]} />
                        )}
                    </View>

                    <View style={styles.overlaySection} />
                </View>

                {/* Bottom overlay with instructions */}
                <View style={styles.bottomOverlay}>
                    <View style={styles.instructionContainer}>
                        <Ionicons name="qr-code" size={24} color={Colors.primary} />
                        <Text style={styles.instructionText}>
                            Position the Aadhaar QR code within the frame
                        </Text>
                    </View>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        padding: 32,
        gap: 16,
    },
    permissionText: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 18,
        color: Colors.text,
        textAlign: 'center',
    },
    permissionSubtext: {
        fontFamily: 'Inter_400Regular',
        fontSize: 14,
        color: Colors.textMuted,
        textAlign: 'center',
        maxWidth: 250,
    },
    permissionButton: {
        backgroundColor: Colors.primary,
        paddingHorizontal: 24,
        paddingVertical: 14,
        borderRadius: 12,
        marginTop: 8,
    },
    permissionButtonText: {
        fontFamily: 'Inter_600SemiBold',
        fontSize: 16,
        color: Colors.background,
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
    },
    overlaySection: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
    },
    middleSection: {
        flexDirection: 'row',
        height: SCANNER_SIZE,
    },
    scannerFrame: {
        width: SCANNER_SIZE,
        height: SCANNER_SIZE,
        position: 'relative',
    },
    corner: {
        position: 'absolute',
        width: 30,
        height: 30,
        borderColor: Colors.primary,
        borderWidth: 4,
    },
    cornerTL: {
        top: 0,
        left: 0,
        borderRightWidth: 0,
        borderBottomWidth: 0,
        borderTopLeftRadius: 8,
    },
    cornerTR: {
        top: 0,
        right: 0,
        borderLeftWidth: 0,
        borderBottomWidth: 0,
        borderTopRightRadius: 8,
    },
    cornerBL: {
        bottom: 0,
        left: 0,
        borderRightWidth: 0,
        borderTopWidth: 0,
        borderBottomLeftRadius: 8,
    },
    cornerBR: {
        bottom: 0,
        right: 0,
        borderLeftWidth: 0,
        borderTopWidth: 0,
        borderBottomRightRadius: 8,
    },
    scanLine: {
        position: 'absolute',
        left: 10,
        right: 10,
        height: 2,
        backgroundColor: Colors.primary,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 8,
    },
    bottomOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        justifyContent: 'flex-start',
        alignItems: 'center',
        paddingTop: 32,
    },
    instructionContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 12,
        gap: 12,
    },
    instructionText: {
        fontFamily: 'Inter_500Medium',
        fontSize: 14,
        color: Colors.text,
        maxWidth: 200,
    },
});

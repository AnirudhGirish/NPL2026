<div align="center">

# NPL26 Verify

**Official Player Identity Verification Application**  
**Nutan Premier League 2026**

[![Platform](https://img.shields.io/badge/Platform-Android-3DDC84?style=flat-square&logo=android&logoColor=white)](https://developer.android.com)
[![Built with Expo](https://img.shields.io/badge/Built%20with-Expo-000020?style=flat-square&logo=expo&logoColor=white)](https://expo.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://typescriptlang.org)
[![React Native](https://img.shields.io/badge/React%20Native-0.76-61DAFB?style=flat-square&logo=react&logoColor=black)](https://reactnative.dev)
[![License](https://img.shields.io/badge/License-Proprietary-red?style=flat-square)](LICENSE)

---

[**Download APK**](#download) · [**Documentation**](#documentation) · [**Technical Specifications**](#technical-specifications)

</div>

---

## Overview

NPL26 Verify is a mobile application designed for the Nutan Premier League 2026 cricket tournament. It enables tournament officials to verify player identities using Aadhaar-based authentication methods, ensuring compliance with age and identity requirements for fair play.

The application supports two verification methods:
- **QR Code Scanning**: Instant verification by scanning Aadhaar Secure QR codes
- **API-Based Verification**: OTP-based verification using Aadhaar number

---

## Download

### Latest Release: v1.0.0

| Platform | Download | Requirements |
|----------|----------|--------------|
| Android | [**Download APK**](https://expo.dev/accounts/anirudhgirish/projects/npl26-verify/builds/61cdc30c-2844-4faa-a3cb-0b7b9e5f8392) | Android 6.0+ (API 23) |

> **Installation Note**: Enable "Install from unknown sources" in device settings before installation.

---

## Screenshots

<div align="center">
<table>
  <tr>
    <td><img src="./screenshots/landing.png" width="180" alt="Landing Screen"/></td>
    <td><img src="./screenshots/qr-scan.png" width="180" alt="QR Scanner"/></td>
    <td><img src="./screenshots/verified.png" width="180" alt="Verification Result"/></td>
    <td><img src="./screenshots/api.png" width="180" alt="API Verification"/></td>
  </tr>
  <tr>
    <td align="center"><sub>Landing Screen</sub></td>
    <td align="center"><sub>QR Scanner</sub></td>
    <td align="center"><sub>Verification Result</sub></td>
    <td align="center"><sub>API Verification</sub></td>
  </tr>
</table>
</div>

---

## Features

### QR Code Verification

| Feature | Description |
|---------|-------------|
| **Multi-Format Support** | Parses Aadhaar Secure QR (compressed), XML-based QR, and legacy formats |
| **Offline Processing** | All QR parsing is performed locally without network dependency |
| **Real-Time Scanning** | Uses device camera with live viewfinder overlay |
| **Data Extraction** | Retrieves name, date of birth, gender, address, and verification status |

### API Verification

| Feature | Description |
|---------|-------------|
| **OTP-Based Authentication** | Two-step verification: generate OTP, then verify |
| **Demo Mode** | Built-in testing mode with simulated responses |
| **Production Ready** | Configurable endpoints for live API integration |
| **Error Handling** | Comprehensive error states with retry mechanisms |

### User Experience

| Feature | Description |
|---------|-------------|
| **Dark Theme** | Professional navy and gold color scheme optimized for outdoor use |
| **Haptic Feedback** | Tactile responses for user interactions |
| **Animated Transitions** | Smooth, performant animations using Reanimated 3 |
| **Accessibility** | High contrast text and touch targets |

---

## Documentation

### User Guide

#### QR Code Verification
1. Launch the application and select **"Verify Aadhaar"**
2. Grant camera permission when prompted
3. Position the Aadhaar Secure QR code within the scanner frame
4. View the verified player information on the result card

#### API Verification
1. Navigate to the **API** tab
2. Enter the 12-digit Aadhaar number
3. Tap **Send OTP** — OTP will be sent to the registered mobile number
4. Enter the 6-digit OTP received
5. View the verified player information

#### Demo Mode (For Testing)
- API verification includes a demo mode for testing purposes
- Use any valid 12-digit number as input
- Enter OTP: **123456** for successful verification

---

## Technical Specifications

### System Requirements

| Requirement | Specification |
|-------------|---------------|
| **Operating System** | Android 6.0 (Marshmallow) or higher |
| **Minimum API Level** | 23 |
| **Target API Level** | 35 (Android 15) |
| **Architecture** | ARM64-v8a, armeabi-v7a, x86_64 |
| **Storage** | ~50 MB |
| **Permissions** | Camera |

### Technology Stack

| Layer | Technology | Version |
|-------|------------|---------|
| **Framework** | React Native | 0.76.6 |
| **Platform** | Expo SDK | 52 |
| **Language** | TypeScript | 5.3 |
| **Navigation** | Expo Router | 4.0 |
| **Camera** | expo-camera | 16.0 |
| **Animations** | react-native-reanimated | 3.16 |
| **Compression** | pako | 2.1 |

### Build Configuration

| Profile | Purpose | Output |
|---------|---------|--------|
| `development` | Local development with Expo Go | Debug build |
| `preview` | Internal testing and distribution | APK |
| `production` | Play Store submission | AAB (App Bundle) |

---

## Project Structure

```
npl26-verify/
│
├── app/                          # Application screens (Expo Router)
│   ├── _layout.tsx               # Root layout with theme configuration
│   ├── index.tsx                 # Landing screen with branding
│   ├── verify.tsx                # Main verification screen with tabs
│   └── +not-found.tsx            # 404 error screen
│
├── components/                   # Reusable UI components
│   ├── QRScanner.tsx             # Camera-based QR code scanner
│   ├── PlayerCard.tsx            # Verified player information card
│   ├── APIVerification.tsx       # OTP-based verification flow
│   ├── ComingSoon.tsx            # Feature placeholder component
│   ├── ErrorScreen.tsx           # Generic error display
│   └── CameraError.tsx           # Camera-specific error handling
│
├── utils/                        # Utility functions and services
│   ├── aadhaarParser.ts          # Aadhaar QR code parsing logic
│   └── aadhaarApi.ts             # API service (demo/production)
│
├── constants/                    # Application constants
│   └── Colors.ts                 # Theme color definitions
│
├── assets/                       # Static assets
│   └── images/                   # App icons and splash screens
│
├── app.json                      # Expo configuration
├── eas.json                      # EAS Build configuration
├── tsconfig.json                 # TypeScript configuration
└── package.json                  # Dependencies and scripts
```

---

## Configuration

### API Configuration

The API service can be configured in `utils/aadhaarApi.ts`:

```typescript
const API_CONFIG = {
  demoMode: true,           // Set to false for production
  baseUrl: 'https://api.example.com/v1',
  apiKey: 'YOUR_API_KEY',
};
```

### Supported API Providers

| Provider | Documentation |
|----------|---------------|
| AadhaarKYC.io | [https://aadhaarkyc.io/docs](https://aadhaarkyc.io) |
| Surepass | [https://surepass.io/docs](https://surepass.io) |
| Sandbox.co.in | [https://docs.sandbox.co.in](https://sandbox.co.in) |

---

## Development

### Prerequisites

- Node.js 18.0 or higher
- npm 9.0 or higher
- Expo Go app (for development testing)
- EAS CLI (for building)

### Local Development

```bash
# Install dependencies
npm install

# Start development server
npx expo start

# Run on Android device/emulator
npx expo start --android
```

### Building

```bash
# Build preview APK
npx eas-cli build -p android --profile preview

# Build production bundle
npx eas-cli build -p android --profile production
```

---

## Privacy and Security

### Data Handling

| Data Type | Handling |
|-----------|----------|
| **QR Code Data** | Processed locally on device; never transmitted |
| **Camera Feed** | Used only for QR scanning; not recorded or stored |
| **Aadhaar Number** | Displayed as masked (XXXX XXXX 1234); full number not stored |
| **Verification Results** | Displayed in-app only; not persisted |

### Permissions

| Permission | Purpose | Required |
|------------|---------|----------|
| `CAMERA` | QR code scanning | Yes |

### Compliance

This application is designed to comply with UIDAI guidelines for Aadhaar usage:
- Obtains consent before verification
- Does not store Aadhaar numbers
- Displays only masked Aadhaar identifiers

---

## Support

For technical support or inquiries regarding the NPL26 Verify application:

| Contact | Details |
|---------|---------|
| **Developer** | Anirudh Girish |
| **Email** | [anirudhgirish08@gmail.com](mailto:anirudhgirish08@gmail.com) |
| **Organization** | Nutan Vidyalaya Premier Sports Association (NVPSA) |
| **Event** | Nutan Premier League 2026 |

---

## License

Copyright © 2024-2026 Nutan Vidyalaya Premier Sports Association (NVPSA).  
All rights reserved.

This software is proprietary and confidential. Unauthorized copying, distribution, or modification is strictly prohibited.

---

<div align="center">

**NPL26 Verify**  
Developed for Nutan Premier League 2026

---

Built by **Anirudh Girish**  
[anirudhgirish08@gmail.com](mailto:anirudhgirish08@gmail.com)

</div>

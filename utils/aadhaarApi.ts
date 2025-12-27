/**
 * Aadhaar API Service
 * Handles OTP-based Aadhaar verification
 * 
 * Demo mode: Uses mock responses for testing
 * Live mode: Connect to real API (AadhaarKYC.io, Surepass, etc.)
 */

// Configuration
const API_CONFIG = {
    // Set to true to use mock responses
    demoMode: true,

    // API endpoints (configure when you have real credentials)
    baseUrl: 'https://kyc-api.aadhaarkyc.io/api/v1',
    apiKey: '', // Add your API key here
};

export interface OTPResponse {
    success: boolean;
    message: string;
    requestId?: string;
    error?: string;
}

export interface VerificationResponse {
    success: boolean;
    data?: {
        name: string;
        dateOfBirth: string;
        gender: string;
        address?: string;
        maskedAadhaar?: string;
    };
    error?: string;
}

// Demo data for testing
const DEMO_PROFILES: Record<string, { name: string; dob: string; gender: string; address: string }> = {
    '123456789012': {
        name: 'Demo User',
        dob: '15-08-1995',
        gender: 'Male',
        address: 'Mumbai, Maharashtra',
    },
    '987654321098': {
        name: 'Test Player',
        dob: '01-01-2000',
        gender: 'Female',
        address: 'Delhi, India',
    },
};

/**
 * Generate OTP for Aadhaar verification
 * In demo mode: Always succeeds
 * In live mode: Calls actual API
 */
export async function generateOTP(aadhaarNumber: string): Promise<OTPResponse> {
    // Validate Aadhaar format
    if (!/^\d{12}$/.test(aadhaarNumber)) {
        return {
            success: false,
            message: 'Invalid Aadhaar format',
            error: 'Aadhaar number must be 12 digits',
        };
    }

    // Demo mode
    if (API_CONFIG.demoMode) {
        // Simulate network delay
        await delay(1500);

        return {
            success: true,
            message: 'OTP sent to registered mobile number',
            requestId: 'demo_' + Date.now(),
        };
    }

    // Live mode - API call
    try {
        const response = await fetch(`${API_CONFIG.baseUrl}/aadhaar-v2/generate-otp`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${API_CONFIG.apiKey}`,
            },
            body: JSON.stringify({
                id_number: aadhaarNumber,
            }),
        });

        const data = await response.json();

        if (response.ok && data.success) {
            return {
                success: true,
                message: 'OTP sent to registered mobile number',
                requestId: data.data?.client_id || data.request_id,
            };
        } else {
            return {
                success: false,
                message: data.message || 'Failed to generate OTP',
                error: data.error || 'API Error',
            };
        }
    } catch (error) {
        return {
            success: false,
            message: 'Network error. Please try again.',
            error: String(error),
        };
    }
}

/**
 * Verify OTP and get Aadhaar details
 * In demo mode: Returns mock data
 * In live mode: Calls actual API
 */
export async function verifyOTP(
    aadhaarNumber: string,
    otp: string,
    requestId: string
): Promise<VerificationResponse> {
    // Validate OTP format
    if (!/^\d{6}$/.test(otp)) {
        return {
            success: false,
            error: 'OTP must be 6 digits',
        };
    }

    // Demo mode
    if (API_CONFIG.demoMode) {
        await delay(2000);

        // Demo OTP: 123456 always works
        if (otp !== '123456') {
            return {
                success: false,
                error: 'Invalid OTP. Demo mode: Use 123456',
            };
        }

        // Return demo profile or generate random
        const profile = DEMO_PROFILES[aadhaarNumber] || {
            name: 'Verified User',
            dob: '01-01-1990',
            gender: 'Male',
            address: 'India',
        };

        return {
            success: true,
            data: {
                name: profile.name,
                dateOfBirth: profile.dob,
                gender: profile.gender,
                address: profile.address,
                maskedAadhaar: `XXXX XXXX ${aadhaarNumber.slice(-4)}`,
            },
        };
    }

    // Live mode - API call
    try {
        const response = await fetch(`${API_CONFIG.baseUrl}/aadhaar-v2/submit-otp`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${API_CONFIG.apiKey}`,
            },
            body: JSON.stringify({
                client_id: requestId,
                otp: otp,
            }),
        });

        const data = await response.json();

        if (response.ok && data.success) {
            return {
                success: true,
                data: {
                    name: data.data?.full_name || data.data?.name,
                    dateOfBirth: data.data?.dob,
                    gender: data.data?.gender,
                    address: formatAddress(data.data),
                    maskedAadhaar: `XXXX XXXX ${aadhaarNumber.slice(-4)}`,
                },
            };
        } else {
            return {
                success: false,
                error: data.message || 'Verification failed',
            };
        }
    } catch (error) {
        return {
            success: false,
            error: 'Network error. Please try again.',
        };
    }
}

// Helper functions
function delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function formatAddress(data: any): string {
    if (!data) return '';
    const parts = [
        data.house,
        data.street,
        data.landmark,
        data.locality,
        data.vtc,
        data.district,
        data.state,
        data.pincode,
    ].filter(Boolean);
    return parts.join(', ');
}

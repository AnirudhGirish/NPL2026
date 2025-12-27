import pako from 'pako';

export interface AadhaarData {
    referenceId: string;
    name: string;
    dateOfBirth: string;
    gender: string;
    careOf?: string;
    district?: string;
    landmark?: string;
    house?: string;
    location?: string;
    pinCode?: string;
    postOffice?: string;
    state?: string;
    street?: string;
    subDistrict?: string;
    vtc?: string;
    hasEmail: boolean;
    hasMobile: boolean;
    photo?: Uint8Array;
    isValid: boolean;
    rawAddress?: string;
}

const DELIMITER = 255;

/**
 * Parse Aadhaar Secure QR Code data
 */
export function parseAadhaarQR(qrData: string): AadhaarData | null {
    try {
        // Check if it's XML format (old Aadhaar QR)
        if (qrData.trim().startsWith('<')) {
            return parseXMLAadhaar(qrData);
        }

        // Check if it looks like Base10 (only digits, typically very long)
        if (/^\d+$/.test(qrData.trim()) && qrData.length > 100) {
            return parseSecureQR(qrData);
        }

        // Try to parse as plain text or other format
        return parseGenericQR(qrData);
    } catch (error) {
        console.error('Error parsing Aadhaar QR:', error);
        return null;
    }
}

/**
 * Parse Secure QR (Base10 encoded, compressed)
 */
function parseSecureQR(qrData: string): AadhaarData | null {
    try {
        const bigInt = BigInt(qrData.trim());

        let hex = bigInt.toString(16);
        if (hex.length % 2 !== 0) {
            hex = '0' + hex;
        }

        const byteArray = new Uint8Array(hex.length / 2);
        for (let i = 0; i < hex.length; i += 2) {
            byteArray[i / 2] = parseInt(hex.substr(i, 2), 16);
        }

        const decompressed = pako.inflate(byteArray);
        return parseDecompressedData(decompressed);
    } catch (error) {
        console.error('Error parsing Secure QR:', error);
        return null;
    }
}

/**
 * Parse XML-based Aadhaar QR (older format)
 */
function parseXMLAadhaar(xmlData: string): AadhaarData | null {
    try {
        const getAttr = (name: string): string => {
            const match = xmlData.match(new RegExp(`${name}="([^"]*)"`, 'i'));
            return match ? match[1] : '';
        };

        const uid = getAttr('uid');
        const name = getAttr('name');
        const gender = getAttr('gender');
        const dob = getAttr('dob') || getAttr('yob');
        const co = getAttr('co');
        const house = getAttr('house');
        const street = getAttr('street');
        const lm = getAttr('lm');
        const loc = getAttr('loc');
        const vtc = getAttr('vtc');
        const dist = getAttr('dist');
        const state = getAttr('state');
        const pc = getAttr('pc');

        const addressParts = [house, street, lm, loc, vtc, dist, state, pc]
            .filter(p => p && p.trim().length > 0);

        return {
            referenceId: uid ? uid.slice(-4) : '****',
            name: name || 'Unknown',
            dateOfBirth: dob || 'N/A',
            gender: formatGender(gender),
            careOf: co,
            house,
            street,
            landmark: lm,
            location: loc,
            vtc,
            district: dist,
            state,
            pinCode: pc,
            rawAddress: addressParts.join(', '),
            hasEmail: false,
            hasMobile: false,
            isValid: !!name,
        };
    } catch (error) {
        console.error('Error parsing XML Aadhaar:', error);
        return null;
    }
}

/**
 * Parse generic QR code
 */
function parseGenericQR(qrData: string): AadhaarData | null {
    try {
        if (qrData.trim().startsWith('{')) {
            const json = JSON.parse(qrData);
            const uid = json.uid || '';
            return {
                referenceId: uid ? uid.slice(-4) : '****',
                name: json.name || 'Unknown',
                dateOfBirth: json.dob || json.dateOfBirth || 'N/A',
                gender: formatGender(json.gender || ''),
                rawAddress: json.address || '',
                hasEmail: !!json.email,
                hasMobile: !!json.mobile,
                isValid: !!json.name,
            };
        }

        const parts = qrData.split(/[|,]/);
        if (parts.length >= 3) {
            return {
                referenceId: '****',
                name: parts[0]?.trim() || 'Unknown',
                dateOfBirth: parts[1]?.trim() || 'N/A',
                gender: formatGender(parts[2]?.trim() || ''),
                rawAddress: parts.slice(3).join(', '),
                hasEmail: false,
                hasMobile: false,
                isValid: true,
            };
        }

        return {
            referenceId: '****',
            name: 'QR Scanned',
            dateOfBirth: 'N/A',
            gender: 'N/A',
            rawAddress: qrData.substring(0, 200),
            hasEmail: false,
            hasMobile: false,
            isValid: false,
        };
    } catch (error) {
        console.error('Error parsing generic QR:', error);
        return null;
    }
}

/**
 * Parse decompressed Secure QR data
 * Format: [presence_indicator][referenceId][name][dob][gender][...address fields...][photo][email_hash?][mobile_hash?][signature]
 */
function parseDecompressedData(data: Uint8Array): AadhaarData {
    const textDecoder = new TextDecoder('utf-8');
    let position = 0;

    // First byte: email/mobile presence indicator
    const presenceIndicator = data[position++];
    const hasEmail = presenceIndicator === 1 || presenceIndicator === 3;
    const hasMobile = presenceIndicator === 2 || presenceIndicator === 3;

    // Collect all text fields separated by delimiter 255
    const fields: string[] = [];

    const readUntilDelimiter = (): string => {
        const start = position;
        while (position < data.length && data[position] !== DELIMITER) {
            position++;
        }
        const bytes = data.slice(start, position);
        position++; // Skip delimiter

        // Try to decode as text
        try {
            return textDecoder.decode(bytes);
        } catch {
            return '';
        }
    };

    // Read all text fields until we hit binary data (photo starts)
    // Usually there are about 15 text fields before the photo
    for (let i = 0; i < 20 && position < data.length; i++) {
        const field = readUntilDelimiter();
        // If field looks like binary garbage, we've hit the photo section
        if (field && field.length > 0 && isPrintableText(field)) {
            fields.push(field);
        } else if (fields.length > 5) {
            // We have enough fields, stop
            break;
        }
    }

    // Based on UIDAI spec, the order after presence indicator is:
    // referenceId (last4 + timestamp), name, dob, gender, then address fields
    // But in actual QR codes, the structure can vary. Let's detect by content.

    let referenceId = '';
    let name = '';
    let dateOfBirth = '';
    let gender = '';
    let addressFields: string[] = [];

    for (let i = 0; i < fields.length; i++) {
        const field = fields[i];

        // Reference ID: typically starts with 4 digits followed by timestamp
        if (i === 0 && /^\d{4,}/.test(field)) {
            referenceId = field.substring(0, 4); // Get last 4 digits of Aadhaar
            continue;
        }

        // Name: typically contains only letters and spaces
        if (!name && /^[A-Za-z\s]+$/.test(field) && field.length > 2) {
            name = field;
            continue;
        }

        // DOB: matches date patterns like DD-MM-YYYY, DD/MM/YYYY, or DDMMYYYY
        if (!dateOfBirth && /^\d{2}[-\/]?\d{2}[-\/]?\d{4}$/.test(field)) {
            dateOfBirth = field;
            continue;
        }

        // Gender: single letter M, F, T or full word
        if (!gender && /^[MFT]$/i.test(field)) {
            gender = field;
            continue;
        }
        if (!gender && /^(male|female|transgender)$/i.test(field)) {
            gender = field;
            continue;
        }

        // Everything else is likely address
        if (name && dateOfBirth) {
            addressFields.push(field);
        }
    }

    // Fallback if smart detection failed - use positional
    if (!name && fields.length > 1) {
        name = fields[1] || 'Unknown';
    }
    if (!dateOfBirth && fields.length > 2) {
        dateOfBirth = fields[2] || 'N/A';
    }
    if (!gender && fields.length > 3) {
        gender = fields[3] || 'N/A';
    }
    if (addressFields.length === 0 && fields.length > 4) {
        addressFields = fields.slice(4).filter(f => f && f.length > 0);
    }

    const rawAddress = addressFields.filter(f => f && f.trim().length > 0).join(', ');

    return {
        referenceId: referenceId || '****',
        name: name || 'Unknown',
        dateOfBirth: dateOfBirth || 'N/A',
        gender: formatGender(gender),
        hasEmail,
        hasMobile,
        rawAddress,
        isValid: !!name && name !== 'Unknown',
    };
}

/**
 * Check if string is printable text (not binary)
 */
function isPrintableText(str: string): boolean {
    // Most printable characters including extended ASCII
    // Reject if too many non-printable characters
    let nonPrintable = 0;
    for (let i = 0; i < str.length; i++) {
        const code = str.charCodeAt(i);
        if (code < 32 && code !== 9 && code !== 10 && code !== 13) {
            nonPrintable++;
        }
    }
    return nonPrintable < str.length * 0.3;
}

function formatGender(gender: string): string {
    if (!gender) return 'N/A';
    const g = gender.toUpperCase().trim();
    if (g === 'M' || g === 'MALE') return 'Male';
    if (g === 'F' || g === 'FEMALE') return 'Female';
    if (g === 'T' || g === 'TRANSGENDER') return 'Transgender';
    return gender;
}

export function getLast4Digits(referenceId: string): string {
    if (!referenceId || referenceId === '****' || referenceId.length < 4) {
        return '****';
    }
    // Return first 4 characters (which are the last 4 digits of Aadhaar)
    return referenceId.substring(0, 4);
}

export function formatDOB(dob: string): string {
    if (!dob) return 'N/A';
    // Try to format nicely if it's in DDMMYYYY format
    if (/^\d{8}$/.test(dob)) {
        return `${dob.slice(0, 2)}-${dob.slice(2, 4)}-${dob.slice(4, 8)}`;
    }
    return dob;
}

export function isValidAadhaarData(data: AadhaarData | null): boolean {
    if (!data) return false;
    return !!(data.name && data.name !== 'Unknown' && data.name !== 'QR Scanned');
}

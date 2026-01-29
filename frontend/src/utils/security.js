/**
 * SECURITY UTILS
 * Implementation of techniques to protect anonymity and integrity.
 */

/**
 * Encodes an identifier to Base64 to provide a basic layer of 
 * visual anonymity/obfuscation in URLs or state.
 * SECURITY: This is NOT encryption. Used only for anonymous mapping.
 */
export const anonymizeId = (id) => {
    return btoa(id);
};

export const deanonymizeId = (encoded) => {
    return atob(encoded);
};

/**
 * Generates a random nonce for request integrity and to prevent 
 * replay attacks during submission.
 */
export const generateNonce = (length = 16) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
};

/**
 * Prepares a submission payload with security metadata.
 */
export const securePayload = (data) => {
    return {
        ...data,
        timestamp: new Date().toISOString(),
        nonce: generateNonce(),
        // In a real app, we might sign this data with a client-side private key (Web Crypto API)
    };
};

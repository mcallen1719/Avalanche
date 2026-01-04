/**
 * AVALANCHE ENGINE
 * Reversible creative cryptography
 */

const BASE_ALPHABET = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const SYMBOLS = ["Δ", "λ", "ø", "ω", "ʀ", "▲", "ld", "∆", "×", "‡", "∞", "§"];

// 1. Generate a deterministic cipher map based on user key
function generateCipher(key) {
    let charset = BASE_ALPHABET.split('');
    let seed = Array.from(key).reduce((acc, char) => acc + char.charCodeAt(0), 0);
    
    // Simple Fisher-Yates shuffle seeded by key
    for (let i = charset.length - 1; i > 0; i--) {
        const j = (seed * (i + 1)) % charset.length;
        [charset[i], charset[j]] = [charset[j], charset[i]];
    }
    
    const map = {};
    const reverseMap = {};
    
    BASE_ALPHABET.split('').forEach((char, index) => {
        map[char] = charset[index];
        reverseMap[charset[index]] = char;
    });
    
    return { map, reverseMap };
}

// 2. The Encoding Logic
function encodeText(text, key, intensity) {
    const { map } = generateCipher(key);
    let words = text.split(' ');
    
    let result = words.map((word, wordIndex) => {
        let encodedWord = word.split('').map(char => map[char] || char).join('');
        
        // Avalanche Effect: Insert symbols based on word position and intensity
        if (intensity > 1) {
            let symbolSet = SYMBOLS[wordIndex % SYMBOLS.length];
            if (intensity === 2) encodedWord += symbolSet;
            if (intensity === 3) encodedWord = symbolSet + encodedWord + symbolSet;
        }
        return encodedWord;
    });

    return result.join(' ');
}

// 3. The Decoding Logic (Reverses the Avalanche)
function decodeText(text, key, intensity) {
    const { reverseMap } = generateCipher(key);
    let words = text.split(' ');

    let result = words.map((word, wordIndex) => {
        let cleanWord = word;
        
        // Strip Avalanche symbols
        if (intensity > 1) {
            let symbolSet = SYMBOLS[wordIndex % SYMBOLS.length];
            const regex = new RegExp(symbolSet, 'g');
            cleanWord = cleanWord.replace(regex, '');
        }

        return cleanWord.split('').map(char => reverseMap[char] || char).join('');
    });

    return result.join(' ');
}

// UI HANDLERS
const plainInput = document.getElementById('plainInput');
const secretOutput = document.getElementById('secretOutput');
const keyInput = document.getElementById('secretKey');
const intensityInput = document.getElementById('intensity');

document.getElementById('encodeBtn').addEventListener('click', () => {
    const key = keyInput.value || "default";
    const level = parseInt(intensityInput.value);
    secretOutput.value = encodeText(plainInput.value, key, level);
    
    // Simple visual feedback
    secretOutput.style.borderColor = 'var(--accent)';
    setTimeout(() => secretOutput.style.borderColor = '', 500);
});

document.getElementById('decodeBtn').addEventListener('click', () => {
    const key = keyInput.value || "default";
    const level = parseInt(intensityInput.value);
    plainInput.value = decodeText(secretOutput.value, key, level);
});

document.getElementById('copyBtn').addEventListener('click', () => {
    navigator.clipboard.writeText(secretOutput.value);
    alert("Copied to clipboard!");
});
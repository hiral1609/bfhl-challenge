/**
 * Helper to check if a string represents a valid integer and is a prime number.
 * @param {string} val 
 * @returns {boolean}
 */
function isPrimeString(val) {
  // Try to parse the string into an integer.
  // Ensure it's a clean representation of a positive integer (no decimals, no extra characters).
  if (!/^\d+$/.test(val)) return false;
  const num = parseInt(val, 10);
  if (isNaN(num)) return false;
  
  if (num <= 1) return false;
  if (num <= 3) return true;
  if (num % 2 === 0 || num % 3 === 0) return false;
  
  for (let i = 5; i * i <= num; i += 6) {
    if (num % i === 0 || num % (i + 2) === 0) return false;
  }
  return true;
}

/**
 * Inspect magic bytes of a buffer to determine the MIME type.
 * @param {Buffer} buffer 
 * @returns {string} MIME type
 */
function getMimeTypeFromBuffer(buffer) {
  if (!buffer || buffer.length < 3) return 'application/octet-stream';

  // Check PNG: 89 50 4E 47
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47) {
    return 'image/png';
  }
  // Check JPEG: FF D8 FF
  if (buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF) {
    return 'image/jpeg';
  }
  // Check PDF: 25 50 44 46 (%PDF)
  if (buffer[0] === 0x25 && buffer[1] === 0x50 && buffer[2] === 0x44 && buffer[3] === 0x46) {
    return 'application/pdf';
  }
  // Check GIF: 47 49 46 38 (GIF8)
  if (buffer[0] === 0x47 && buffer[1] === 0x49 && buffer[2] === 0x46 && buffer[3] === 0x38) {
    return 'image/gif';
  }
  // Check ZIP: 50 4B 03 04 (PK..)
  if (buffer[0] === 0x50 && buffer[1] === 0x4B && buffer[2] === 0x03 && buffer[3] === 0x04) {
    return 'application/zip';
  }

  return 'application/octet-stream';
}

/**
 * Validates a base64 string, determines MIME type, and calculates size in KB.
 * Handles both Data URL format (data:image/png;base64,...) and raw base64 string.
 * @param {string} base64Str 
 * @returns {object} { file_valid: boolean, file_mime_type: string|null, file_size_kb: number|null }
 */
function validateBase64File(base64Str) {
  if (!base64Str || typeof base64Str !== 'string') {
    return {
      file_valid: false,
      file_mime_type: null,
      file_size_kb: null
    };
  }

  try {
    let mimeType = null;
    let base64Data = base64Str;

    // Check if it's a data URL format
    const dataUrlRegex = /^data:([a-zA-Z0-9.+\/-]+);base64,(.*)$/;
    const matches = base64Str.match(dataUrlRegex);

    if (matches) {
      mimeType = matches[1];
      base64Data = matches[2];
    }

    // Attempt to create Buffer from base64 data
    const buffer = Buffer.from(base64Data, 'base64');
    
    // Check if buffer is valid and has contents
    // A simple base64 validation: re-encode and check if length is comparable or decoding succeeded.
    // If base64Data contains invalid characters, it might still parse parts of it, 
    // but if it's completely gibberish, buffer.length might be 0 or it might fail.
    if (!buffer || buffer.length === 0) {
      return {
        file_valid: false,
        file_mime_type: null,
        file_size_kb: null
      };
    }

    // If MIME type wasn't extracted from the data URI, attempt to detect from buffer magic numbers
    if (!mimeType) {
      mimeType = getMimeTypeFromBuffer(buffer);
    }

    const fileSizeKb = parseFloat((buffer.length / 1024).toFixed(2));

    return {
      file_valid: true,
      file_mime_type: mimeType,
      file_size_kb: fileSizeKb
    };
  } catch (error) {
    return {
      file_valid: false,
      file_mime_type: null,
      file_size_kb: null
    };
  }
}

module.exports = {
  isPrimeString,
  validateBase64File
};

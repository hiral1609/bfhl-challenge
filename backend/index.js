const express = require('express');
const cors = require('cors');
const { isPrimeString, validateBase64File } = require('./utils');

const app = express();
const PORT = process.env.PORT || 4000;

// Configuration Details for Bajaj Challenge response
const CONFIG = {
  USER_ID: 'hiral_shah_16092005',
  EMAIL: 'hiralshah230823@acropolis.in',
  ROLL_NUMBER: '0827IT231056'
};

// Enable CORS so the frontend can communicate with the backend
app.use(cors());

// Parse JSON request bodies with a larger limit to handle base64 files
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

/**
 * @route GET /bfhl
 * @desc Get operation code
 * @access Public
 */
app.get('/bfhl', (req, res) => {
  try {
    return res.status(200).json({
      operation_code: 1
    });
  } catch (error) {
    return res.status(500).json({
      is_success: false,
      message: 'Internal server error: ' + error.message
    });
  }
});

/**
 * @route POST /bfhl
 * @desc Process input data and base64 file details
 * @access Public
 */
app.post('/bfhl', (req, res) => {
  try {
    const { data, file_b64 } = req.body;

    // Input Validation: Check if 'data' is provided and is an array
    if (!data) {
      return res.status(400).json({
        is_success: false,
        message: "Missing 'data' field in request body."
      });
    }

    if (!Array.isArray(data)) {
      return res.status(400).json({
        is_success: false,
        message: "The 'data' field must be a valid JSON array."
      });
    }

    const numbers = [];
    const alphabets = [];

    // Separate numbers and alphabets
    data.forEach(item => {
      // Convert item to string for uniform matching
      const strVal = String(item).trim();
      
      // Check if it's a number (allowing integer strings)
      if (/^\d+$/.test(strVal)) {
        numbers.push(strVal);
      } 
      // Check if it's a single alphabetic character
      else if (/^[a-zA-Z]$/.test(strVal)) {
        alphabets.push(strVal);
      }
    });

    // Detect highest lowercase alphabet
    const lowercaseAlphabets = alphabets.filter(char => char >= 'a' && char <= 'z');
    const highestLowercaseAlphabet = lowercaseAlphabets.length > 0 
      ? [lowercaseAlphabets.reduce((max, char) => char > max ? char : max, 'a')] 
      : [];

    // Detect if any prime number exists
    const isPrimeFound = numbers.some(numStr => isPrimeString(numStr));

    // Handle base64 file details (if file_b64 is provided)
    let fileDetails = {
      file_valid: false,
      file_mime_type: null,
      file_size_kb: null
    };

    if (file_b64) {
      fileDetails = validateBase64File(file_b64);
    }

    // Prepare response object according to SPEC rules:
    // 1. file_valid is always returned.
    // 2. file_mime_type and file_size_kb are ONLY returned when file_valid is true.
    // 3. file_size_kb must be returned as a string representation of the integer value.
    const response = {
      is_success: true,
      user_id: CONFIG.USER_ID,
      email: CONFIG.EMAIL,
      roll_number: CONFIG.ROLL_NUMBER,
      numbers,
      alphabets,
      highest_lowercase_alphabet: highestLowercaseAlphabet,
      is_prime_found: isPrimeFound,
      file_valid: fileDetails.file_valid
    };

    if (fileDetails.file_valid) {
      response.file_mime_type = fileDetails.file_mime_type;
      response.file_size_kb = String(Math.round(fileDetails.file_size_kb));
    }

    return res.status(200).json(response);

  } catch (error) {
    return res.status(500).json({
      is_success: false,
      message: 'Internal server error: ' + error.message
    });
  }
});

// Handle 404 Route Not Found
app.use((req, res) => {
  res.status(404).json({
    is_success: false,
    message: 'Route not found. Valid routes are GET /bfhl and POST /bfhl.'
  });
});

// Start the server
app.listen(PORT, () => {
  console.log(`BFHL Server is running on port ${PORT}`);
});

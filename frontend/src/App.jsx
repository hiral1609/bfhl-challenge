import React, { useState, useEffect, useRef } from 'react';
import './App.css';

// Configure the backend URL. Fallbacks to localhost on port 4000
const BACKEND_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/bfhl';

function App() {
  // --- State Variables ---
  const [jsonInput, setJsonInput] = useState(
    JSON.stringify(
      {
        data: ["M", "1", "334", "4", "B", "Z", "a", "7"]
      },
      null,
      2
    )
  );
  
  const [isValidJson, setIsValidJson] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [apiResponse, setApiResponse] = useState(null);
  
  // File uploading helper state
  const [uploadedFile, setUploadedFile] = useState(null);
  const fileInputRef = useRef(null);

  // Dropdown states
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const filterOptions = [
    { key: 'Alphabets', label: 'Alphabets' },
    { key: 'Numbers', label: 'Numbers' },
    { key: 'Highest lowercase alphabet', label: 'Highest lowercase alphabet' }
  ];
  const [selectedFilters, setSelectedFilters] = useState([
    'Alphabets',
    'Numbers',
    'Highest lowercase alphabet'
  ]);

  // Collapsible raw JSON response state
  const [showRawOutput, setShowRawOutput] = useState(false);

  // --- Real-time JSON validation ---
  useEffect(() => {
    try {
      if (jsonInput.trim() === '') {
        setIsValidJson(false);
        setErrorMessage('JSON input cannot be empty.');
        return;
      }
      const parsed = JSON.parse(jsonInput);
      if (!parsed.data) {
        setIsValidJson(false);
        setErrorMessage("JSON must contain a 'data' array. Example: { \"data\": [\"A\", \"1\"] }");
      } else if (!Array.isArray(parsed.data)) {
        setIsValidJson(false);
        setErrorMessage("The 'data' field must be an array.");
      } else {
        setIsValidJson(true);
        setErrorMessage('');
      }
    } catch (e) {
      setIsValidJson(false);
      setErrorMessage(`Invalid JSON syntax: ${e.message}`);
    }
  }, [jsonInput]);

  // --- Close dropdown if clicking outside ---
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // --- File Upload Handler (Converts file to base64 & updates JSON input) ---
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const fileSizeKb = parseFloat((file.size / 1024).toFixed(2));
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const base64String = event.target.result;
      
      // Store locally for file status badge
      setUploadedFile({
        name: file.name,
        sizeKb: fileSizeKb,
        mimeType: file.type,
        base64: base64String
      });

      // Inject the base64 string directly into the JSON input object
      try {
        let currentObj = {};
        try {
          currentObj = JSON.parse(jsonInput);
        } catch {
          // If current JSON is invalid, create a default structure
          currentObj = { data: ["M", "1", "334", "4", "B", "Z", "a", "7"] };
        }
        
        currentObj.file_b64 = base64String;
        setJsonInput(JSON.stringify(currentObj, null, 2));
      } catch (err) {
        setErrorMessage('Failed to inject base64 file data into JSON: ' + err.message);
      }
    };

    reader.onerror = () => {
      setErrorMessage('Failed to read file.');
    };

    reader.readAsDataURL(file);
  };

  // --- Clear Uploaded File ---
  const handleClearFile = () => {
    setUploadedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

    // Remove file_b64 key from JSON input if present
    try {
      const currentObj = JSON.parse(jsonInput);
      if (currentObj.file_b64) {
        delete currentObj.file_b64;
        setJsonInput(JSON.stringify(currentObj, null, 2));
      }
    } catch {
      // If parsing fails, do nothing
    }
  };

  // --- Submit Payload to Backend ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValidJson) return;

    setIsLoading(true);
    setApiResponse(null);
    setErrorMessage('');

    try {
      const payload = JSON.parse(jsonInput);

      const response = await fetch(BACKEND_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `Server responded with status ${response.status}`);
      }

      setApiResponse(data);
    } catch (err) {
      setErrorMessage(err.message || 'Network error occurred. Make sure backend is running.');
    } finally {
      setIsLoading(false);
    }
  };

  // --- Filter Dropdown Toggle/Select Helper ---
  const toggleFilter = (filterKey) => {
    if (selectedFilters.includes(filterKey)) {
      setSelectedFilters(selectedFilters.filter(item => item !== filterKey));
    } else {
      setSelectedFilters([...selectedFilters, filterKey]);
    }
  };

  // --- Format JSON Placeholder helper ---
  const loadExamplePayload = () => {
    setJsonInput(JSON.stringify({
      data: ["M", "1", "334", "4", "B", "Z", "a", "7"]
    }, null, 2));
    handleClearFile();
  };

  return (
    <div className="app-container">
      {/* Page Header */}
      <header className="app-header">
        <span className="roll-number-badge">Roll No: 0827IT231056</span>
        <h1>BFHL Dev Challenge</h1>
        <p className="subtitle">Bajaj Finserv Health Qualifier 1 - Process Data &amp; Base64 Files</p>
      </header>

      {/* Main Panel Card */}
      <main className="glass-card">
        <div className="card-title">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
            <line x1="10" y1="9" x2="8" y2="9" />
          </svg>
          Input JSON &amp; Files
        </div>

        <form onSubmit={handleSubmit}>
          {/* File Upload Helper Zone */}
          <div className="file-helper">
            <div className="file-helper-header">
              <span className="file-helper-title">Attach File (Converts to Base64 automatically)</span>
              {uploadedFile && (
                <button type="button" onClick={handleClearFile} className="file-clear" title="Remove File">
                  &times;
                </button>
              )}
            </div>

            {!uploadedFile ? (
              <div className="file-input-wrapper">
                <button type="button" className="file-input-button">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="17 8 12 3 7 8" />
                    <line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                  Choose any file to encode
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileUpload} 
                  className="file-input-actual"
                />
              </div>
            ) : (
              <div className="file-status-badge">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', overflow: 'hidden' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                  <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                    {uploadedFile.name} ({uploadedFile.sizeKb} KB)
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* JSON Textarea Input */}
          <div className="form-group">
            <div className="label-row">
              <label htmlFor="json-input">JSON Payload Data</label>
              <span className="format-tip" onClick={loadExamplePayload} title="Reset to standard example">
                [ Load Example ]
              </span>
            </div>
            <textarea
              id="json-input"
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              className={`json-textarea ${isValidJson ? 'valid' : 'invalid'}`}
              placeholder='{ "data": ["A", "B", "1"] }'
            />
          </div>

          {/* Real-time Validation Error Banner */}
          {errorMessage && (
            <div className="error-banner">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Submit Button */}
          <button 
            type="submit" 
            className="submit-btn" 
            disabled={!isValidJson || isLoading}
          >
            {isLoading ? (
              <>
                <div className="spinner"></div>
                Processing Payload...
              </>
            ) : (
              <>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
                Submit Data
              </>
            )}
          </button>
        </form>
      </main>

      {/* Response Panel Card */}
      {apiResponse && (
        <section className="glass-card animation-slide-up">
          <div className="card-title">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 14 14" />
            </svg>
            Server Response Results
          </div>

          {/* Filter Multi-select Dropdown */}
          <div className="custom-multiselect" ref={dropdownRef}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
              Filter Response Content
            </label>
            <button
              type="button"
              className={`multiselect-trigger ${isDropdownOpen ? 'active' : ''}`}
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            >
              <span>
                {selectedFilters.length === 0 
                  ? 'No options selected' 
                  : `Showing ${selectedFilters.length} filter${selectedFilters.length > 1 ? 's' : ''}`
                }
                {selectedFilters.length > 0 && (
                  <span className="selected-count-badge">{selectedFilters.length}</span>
                )}
              </span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ transform: isDropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            {isDropdownOpen && (
              <div className="multiselect-options">
                {filterOptions.map((opt) => {
                  const isSelected = selectedFilters.includes(opt.key);
                  return (
                    <div
                      key={opt.key}
                      className={`multiselect-option ${isSelected ? 'selected' : ''}`}
                      onClick={() => toggleFilter(opt.key)}
                    >
                      <div className="checkbox-custom">
                        {isSelected && (
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        )}
                      </div>
                      {opt.label}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Selected Option Tags */}
          <div className="selected-tags-container">
            {selectedFilters.map(filterKey => (
              <span key={filterKey} className="tag-pill tag-primary">
                {filterKey}
                <button type="button" className="tag-pill-remove" onClick={() => toggleFilter(filterKey)}>
                  &times;
                </button>
              </span>
            ))}
          </div>

          {/* Screen Content Grid */}
          <div className="response-grid">
            {/* Meta Stats Panel */}
            <div className="meta-stats">
              <div className="stat-item">
                <div className="stat-label">User Identity ID</div>
                <div className="stat-value">{apiResponse.user_id}</div>
              </div>
              <div className="stat-item">
                <div className="stat-label">Email &amp; Roll Number</div>
                <div className="stat-value" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  <span style={{ color: '#fff', fontWeight: 600 }}>{apiResponse.roll_number}</span>
                  <br />
                  {apiResponse.email}
                </div>
              </div>
              <div className="stat-item">
                <div className="stat-label">Prime Numbers Found?</div>
                <div className={`stat-value ${apiResponse.is_prime_found ? 'prime-found' : 'no-prime'}`}>
                  {apiResponse.is_prime_found ? 'Yes (Detected Prime)' : 'No Prime Detected'}
                </div>
              </div>
            </div>

            {/* Filtered Lists Outputs */}
            <div className="filtered-results-card">
              {selectedFilters.length === 0 ? (
                <div className="empty-message">No filters active. Choose items in the dropdown filter above to render list content.</div>
              ) : (
                <>
                  {selectedFilters.includes('Numbers') && (
                    <div className="result-section">
                      <div className="result-title">Numbers List</div>
                      {apiResponse.numbers && apiResponse.numbers.length > 0 ? (
                        <div className="result-badges">
                          {apiResponse.numbers.map((num, i) => (
                            <span key={i} className="badge badge-number">{num}</span>
                          ))}
                        </div>
                      ) : (
                        <span className="empty-message">No numbers found in payload</span>
                      )}
                    </div>
                  )}

                  {selectedFilters.includes('Alphabets') && (
                    <div className="result-section">
                      <div className="result-title">Alphabets List</div>
                      {apiResponse.alphabets && apiResponse.alphabets.length > 0 ? (
                        <div className="result-badges">
                          {apiResponse.alphabets.map((alpha, i) => (
                            <span key={i} className="badge badge-alphabet">{alpha}</span>
                          ))}
                        </div>
                      ) : (
                        <span className="empty-message">No alphabets found in payload</span>
                      )}
                    </div>
                  )}

                  {selectedFilters.includes('Highest lowercase alphabet') && (
                    <div className="result-section">
                      <div className="result-title">Highest Lowercase Alphabet</div>
                      {apiResponse.highest_lowercase_alphabet && apiResponse.highest_lowercase_alphabet.length > 0 ? (
                        <div className="result-badges">
                          {apiResponse.highest_lowercase_alphabet.map((char, i) => (
                            <span key={i} className="badge badge-highest">{char}</span>
                          ))}
                        </div>
                      ) : (
                        <span className="empty-message">No lowercase alphabets found in payload</span>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* File Info Output (rendered if file was uploaded/validated) */}
            <div className="file-meta-card">
              <div className="stat-label" style={{ marginBottom: '0.5rem' }}>Attached File Status</div>
              {apiResponse.file_valid ? (
                <div className="file-meta-grid">
                  <div className="file-meta-cell">
                    <span className="stat-label">File Validity</span>
                    <span className="stat-value" style={{ color: 'var(--success)' }}>Valid Base64 File</span>
                  </div>
                  <div className="file-meta-cell">
                    <span className="stat-label">MIME Content Type</span>
                    <span className="stat-value">{apiResponse.file_mime_type}</span>
                  </div>
                  <div className="file-meta-cell">
                    <span className="stat-label">File Size</span>
                    <span className="stat-value">{apiResponse.file_size_kb} KB</span>
                  </div>
                </div>
              ) : (
                <div className="stat-value" style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontStyle: 'italic' }}>
                  No valid base64 file attached or decoded by server.
                </div>
              )}
            </div>

            {/* Raw Response Collapsible toggle */}
            <div className="raw-output-container">
              <div 
                className="raw-output-header" 
                onClick={() => setShowRawOutput(!showRawOutput)}
              >
                <span>Raw API Response (JSON)</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ transform: showRawOutput ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
              {showRawOutput && (
                <pre className="raw-output-pre">
                  {JSON.stringify(apiResponse, null, 2)}
                </pre>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default App;

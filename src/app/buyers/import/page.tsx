"use client";

import { useState } from 'react';

interface ImportError {
  row: number;
  message: string;
}

interface ImportResult {
  success: number;
  errors: ImportError[];
}

export default function ImportPage() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setResult(null); // Clear previous results
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setResult(null);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/buyers/import', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      
      if (response.ok) {
        setResult(data);
        setFile(null);
        // Reset file input
        const fileInput = document.getElementById('csvFile') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
      } else {
        setResult({
          success: 0,
          errors: [{ row: 0, message: data.message }]
        });
      }
    } catch (error) {
      setResult({
        success: 0,
        errors: [{ row: 0, message: 'Network error during import' }]
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="page-title">Import Buyers</h1>
        <p className="page-subtitle">Upload a CSV file to import buyer data</p>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label required" htmlFor="csvFile">CSV File</label>
            <input
              id="csvFile"
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="form-input"
              required
            />
            <p className="text-sm text-gray-600 mt-1">
              Maximum 200 rows, 5MB file size. CSV should include headers: fullName, email, phone, city, propertyType, bhk, purpose, budgetMin, budgetMax, timeline, source, notes, tags, status
            </p>
          </div>

          <div className="text-center mt-4">
            <button
              type="submit"
              className="form-button"
              disabled={!file || loading}
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Importing...
                </>
              ) : (
                'Import Buyers'
              )}
            </button>
          </div>
        </form>
      </div>

      {result && (
        <div className="card mt-6">
          <h3 className="card-title">Import Results</h3>
          
          {result.success > 0 && (
            <div className="success mb-4">
              <strong>Success:</strong> {result.success} buyers imported successfully
            </div>
          )}

          {result.errors.length > 0 && (
            <div className="error">
              <strong>Errors ({result.errors.length}):</strong>
              <div className="mt-2 max-h-64 overflow-y-auto">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Row</th>
                      <th>Error</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.errors.map((error, index) => (
                      <tr key={index}>
                        <td>{error.row}</td>
                        <td className="text-red-600">{error.message}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

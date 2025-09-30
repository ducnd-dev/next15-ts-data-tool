'use client';

import React, { useState } from 'react';

interface SearchResult {
  column_a: string;
  column_b: string;
  column_c: string;
}

export default function HomePage() {
  const [file, setFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState<string>('');
  const [searchValues, setSearchValues] = useState<string>('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchStats, setSearchStats] = useState<{ totalFound: number; searchedFor: number } | null>(null);

  const handleFileUpload = async (event: React.FormEvent) => {
    event.preventDefault();
    
    if (!file) {
      setUploadStatus('Vui lòng chọn file CSV');
      return;
    }

    setIsLoading(true);
    setUploadStatus('Đang upload...');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });

      const result = await response.json();

      if (response.ok) {
        setUploadStatus(`Upload thành công! Đã thêm ${result.rowsInserted} dòng dữ liệu.`);
        setFile(null);
        // Reset file input
        const fileInput = document.getElementById('file-input') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
      } else {
        setUploadStatus(`Lỗi: ${result.error}`);
      }
    } catch (error) {
      setUploadStatus('Lỗi khi upload file');
      console.error('Upload error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async (event: React.FormEvent) => {
    event.preventDefault();
    
    if (!searchValues.trim()) {
      alert('Vui lòng nhập giá trị cần tra cứu');
      return;
    }

    setIsLoading(true);
    setSearchResults([]);
    setSearchStats(null);

    // Parse search values (split by lines and commas)
    const values = searchValues
      .split(/[\n,]/)
      .map(v => v.trim())
      .filter(v => v !== '');

    try {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ values })
      });

      const result = await response.json();

      if (response.ok) {
        setSearchResults(result.results);
        setSearchStats({ 
          totalFound: result.totalFound, 
          searchedFor: result.searchedFor 
        });
      } else {
        alert(`Lỗi tra cứu: ${result.error}`);
      }
    } catch (error) {
      alert('Lỗi khi tra cứu dữ liệu');
      console.error('Search error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = async (format: 'csv' | 'excel') => {
    if (searchResults.length === 0) {
      alert('Không có dữ liệu để xuất');
      return;
    }

    try {
      const response = await fetch('/api/export', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          data: searchResults, 
          format 
        })
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = format === 'excel' ? 'ket-qua-tra-cuu.xlsx' : 'ket-qua-tra-cuu.csv';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        alert('Lỗi khi xuất file');
      }
    } catch (error) {
      alert('Lỗi khi xuất file');
      console.error('Export error:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Tool Tra Cứu Dữ Liệu
          </h1>
          <p className="text-gray-600">
            Upload file CSV và tra cứu dữ liệu một cách nhanh chóng
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Upload Section */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              1. Upload File CSV
            </h2>
            <form onSubmit={handleFileUpload} className="space-y-4">
              <div>
                <label htmlFor="file-input" className="block text-sm font-medium text-gray-700 mb-2">
                  Chọn file CSV (3 cột: A, B, C)
                </label>
                <input
                  id="file-input"
                  type="file"
                  accept=".csv"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>
              <button
                type="submit"
                disabled={isLoading || !file}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Đang upload...' : 'Upload File'}
              </button>
            </form>
            {uploadStatus && (
              <div className={`mt-4 p-3 rounded-md ${
                uploadStatus.includes('thành công') 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}>
                {uploadStatus}
              </div>
            )}
          </div>

          {/* Search Section */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              2. Tra Cứu Dữ Liệu
            </h2>
            <form onSubmit={handleSearch} className="space-y-4">
              <div>
                <label htmlFor="search-input" className="block text-sm font-medium text-gray-700 mb-2">
                  Nhập giá trị cần tra cứu (mỗi dòng một giá trị hoặc phân cách bằng dấu phẩy)
                </label>
                <textarea
                  id="search-input"
                  value={searchValues}
                  onChange={(e) => setSearchValues(e.target.value)}
                  placeholder="Ví dụ:&#10;ABC123&#10;DEF456&#10;hoặc ABC123, DEF456"
                  rows={6}
                  className="w-full border border-gray-300 rounded-md text-black px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Đang tra cứu...' : 'Tra Cứu'}
              </button>
            </form>
          </div>
        </div>

        {/* Results Section */}
        {searchStats && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-800">Kết Quả Tra Cứu</h3>
                <p className="text-sm text-gray-600">
                  Tìm thấy {searchStats.totalFound} kết quả trong số {searchStats.searchedFor} giá trị tra cứu
                </p>
              </div>
              {searchResults.length > 0 && (
                <div className="space-x-2">
                  <button
                    onClick={() => handleExport('csv')}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 text-sm"
                  >
                    Xuất CSV
                  </button>
                  <button
                    onClick={() => handleExport('excel')}
                    className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 text-sm"
                  >
                    Xuất Excel
                  </button>
                </div>
              )}
            </div>

            {searchResults.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full table-auto">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Cột A</th>
                      <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Cột B</th>
                      <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Cột C</th>
                    </tr>
                  </thead>
                  <tbody>
                    {searchResults.map((result, index) => (
                      <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                        <td className="px-4 py-2 text-sm text-gray-900">{result.column_a}</td>
                        <td className="px-4 py-2 text-sm text-gray-900">{result.column_b}</td>
                        <td className="px-4 py-2 text-sm text-gray-900">{result.column_c}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : searchStats && (
              <div className="text-center py-8 text-gray-500">
                Không tìm thấy kết quả nào
              </div>
            )}
          </div>
        )}

        {/* Instructions */}
        <div className="bg-blue-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-800 mb-3">Hướng Dẫn Sử Dụng</h3>
          <ul className="space-y-2 text-sm text-blue-700">
            <li>• <strong>Bước 1:</strong> Upload file CSV có 3 cột (A, B, C) - dòng đầu tiên sẽ bị bỏ qua nếu là header</li>
            <li>• <strong>Bước 2:</strong> Nhập các giá trị cần tra cứu (theo cột A) - có thể nhập nhiều dòng hoặc phân cách bằng dấu phẩy</li>
            <li>• <strong>Bước 3:</strong> Xem kết quả và xuất file CSV hoặc Excel nếu cần</li>
            <li>• <strong>Lưu ý:</strong> Mỗi lần upload file mới sẽ thay thế dữ liệu cũ</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
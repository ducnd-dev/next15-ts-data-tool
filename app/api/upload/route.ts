import { database } from '@/lib/database';
import { NextRequest, NextResponse } from 'next/server';
import Papa from 'papaparse';

export async function POST(request: NextRequest) {
  try {
    console.log('Upload API called');
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      console.log('No file uploaded');
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    console.log('File received:', file.name, 'Size:', file.size);
    const text = await file.text();
    console.log('File content length:', text.length);
    
    const results = Papa.parse(text, {
      header: false,
      skipEmptyLines: true,
      delimiter: ','
    });

    if (results.errors.length > 0) {
      console.log('CSV parsing errors:', results.errors);
      return NextResponse.json({ 
        error: 'CSV parsing error: ' + results.errors[0].message 
      }, { status: 400 });
    }

    const data = results.data as string[][];
    console.log('Parsed CSV rows:', data.length);
    
    // Skip header row if exists and detect if first row looks like header
    let dataRows = data;
    if (data.length > 0 && data[0].length >= 3) {
      const firstRow = data[0];
      // Simple header detection: if first row contains non-alphanumeric patterns
      const isHeader = firstRow.some(cell => 
        cell && (cell.toLowerCase().includes('col') || cell.toLowerCase().includes('cột'))
      );
      
      if (isHeader) {
        dataRows = data.slice(1);
        console.log('Header row detected and skipped');
      }
    }
    
    const formattedData = dataRows.map(row => ({
      column_a: (row[0] || '').toString().trim(),
      column_b: (row[1] || '').toString().trim(),
      column_c: (row[2] || '').toString().trim()
    })).filter(row => row.column_a !== '');

    console.log('Formatted data rows:', formattedData.length);

    if (formattedData.length === 0) {
      return NextResponse.json({ 
        error: 'No valid data found in CSV file' 
      }, { status: 400 });
    }

    // Clear existing data
    console.log('Clearing existing data...');
    const clearSuccess = await database.clearData();
    if (!clearSuccess) {
      console.log('Failed to clear existing data');
      return NextResponse.json({ 
        error: 'Failed to clear existing data' 
      }, { status: 500 });
    }
    
    // Insert new data
    console.log('Inserting new data...');
    const success = await database.insertData(formattedData);

    if (success) {
      const count = await database.getCount();
      console.log('Successfully inserted', count, 'rows');
      return NextResponse.json({ 
        message: 'File uploaded successfully', 
        rowsInserted: count 
      });
    } else {
      console.log('Failed to insert data');
      return NextResponse.json({ 
        error: 'Failed to insert data into database' 
      }, { status: 500 });
    }

  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ 
      error: 'Upload failed: ' + (error as Error).message 
    }, { status: 500 });
  }
}
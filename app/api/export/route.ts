import { NextRequest, NextResponse } from 'next/server';
import * as XLSX from 'xlsx';

export async function POST(request: NextRequest) {
  try {
    const { data, format } = await request.json();

    if (!data || !Array.isArray(data)) {
      return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
    }

    if (format === 'excel') {
      // Create Excel file
      const worksheet = XLSX.utils.json_to_sheet(data.map(row => ({
        'Cột A': row.column_a,
        'Cột B': row.column_b,
        'Cột C': row.column_c
      })));

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Kết quả tra cứu');

      const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

      return new NextResponse(buffer, {
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': 'attachment; filename="ket-qua-tra-cuu.xlsx"'
        }
      });
    } else {
      // Create CSV file
      const csvHeader = 'Cột A,Cột B,Cột C\n';
      const csvContent = data.map(row => 
        `"${row.column_a}","${row.column_b}","${row.column_c}"`
      ).join('\n');

      const csv = csvHeader + csvContent;

      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': 'attachment; filename="ket-qua-tra-cuu.csv"'
        }
      });
    }

  } catch (error) {
    console.error('Export error:', error);
    return NextResponse.json({ error: 'Export failed' }, { status: 500 });
  }
}
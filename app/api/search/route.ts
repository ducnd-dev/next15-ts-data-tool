import { database } from '@/lib/database';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { values } = await request.json();
    console.log('Search API called with values:', values);

    if (!values || !Array.isArray(values)) {
      return NextResponse.json({ error: 'Invalid search values' }, { status: 400 });
    }

    const searchValues = values.map(v => v.toString().trim()).filter(v => v !== '');
    console.log('Processed search values:', searchValues);

    if (searchValues.length === 0) {
      return NextResponse.json({ error: 'No valid search values provided' }, { status: 400 });
    }

    // Get sample data for debugging
    const sampleData = await database.getSampleData(3);
    console.log('Sample data from database:', sampleData);

    const results = await database.searchData(searchValues);
    console.log('Search results:', results);

    return NextResponse.json({ 
      results,
      totalFound: results.length,
      searchedFor: searchValues.length,
      debug: {
        searchValues,
        sampleData
      }
    });

  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json({ error: 'Search failed' }, { status: 500 });
  }
}
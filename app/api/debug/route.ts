import { database } from '@/lib/database';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const count = await database.getCount();
    const sampleData = await database.getSampleData(10);
    
    return NextResponse.json({
      totalCount: count,
      sampleData: sampleData,
      message: 'Debug info retrieved successfully'
    });
  } catch (error) {
    console.error('Debug error:', error);
    return NextResponse.json({ 
      error: 'Failed to get debug info: ' + (error as Error).message 
    }, { status: 500 });
  }
}
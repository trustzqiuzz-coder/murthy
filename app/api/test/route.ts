import { NextResponse } from 'next/server';

export async function GET() {
  const apiKey = process.env.OPENROUTER_API_KEY;
  
  if (!apiKey) {
    return NextResponse.json({ error: 'No API key configured' }, { status: 500 });
  }

  // Test the API key by making a simple request
  try {
    const response = await fetch('https://openrouter.io/api/v1/models', {
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
    });

    return NextResponse.json({
      status: response.status,
      statusText: response.statusText,
      hasKey: !!apiKey,
      keyPrefix: apiKey.substring(0, 10),
    });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

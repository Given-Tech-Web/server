import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const device_id = searchParams.get('device_id');
  const start = searchParams.get('start');
  const end = searchParams.get('end');

  const pythonApiUrl = `http://220.69.222.151:8293/api/solar/history?device_id=${device_id}&start=${start}&end=${end}`;

  try {
    const res = await fetch(pythonApiUrl);
    
    if (!res.ok) {
      const errorText = await res.text();
      return NextResponse.json({ 
        error: "파이썬 서버에서 에러가 발생했습니다.", 
        status: res.status,
        details: errorText 
      }, { status: res.status });
    }
    
    const data = await res.json();
    return NextResponse.json(data);
    
  } catch (error: any) {
    return NextResponse.json({ 
      error: "파이썬 서버에 연결할 수 없습니다.", 
      reason: error.message 
    }, { status: 500 });
  }
}
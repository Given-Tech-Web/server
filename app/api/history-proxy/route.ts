import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const device_id = searchParams.get('device_id');
  const start = searchParams.get('start');
  const end = searchParams.get('end');

  const pythonApiUrl = `http://220.69.222.151:8293/api/solar/history?device_id=${device_id}&start=${start}&end=${end}`;

  try {
    const res = await fetch(pythonApiUrl);
    if (!res.ok) throw new Error('파이썬 서버 응답 에러');
    
    const data = await res.json();
    
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: '데이터를 가져오지 못했습니다.' }, { status: 500 });
  }
}
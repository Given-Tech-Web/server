import { NextResponse } from 'next/server';

// Server-side only environment variables (remove NEXT_PUBLIC_ prefix)
const MQTT_CONFIG = {
  host: process.env.HIVEMQ_HOST || process.env.NEXT_PUBLIC_HIVEMQ_HOST,
  port: process.env.HIVEMQ_PORT || process.env.NEXT_PUBLIC_HIVEMQ_PORT,
  username: process.env.HIVEMQ_USERNAME || process.env.NEXT_PUBLIC_HIVEMQ_USERNAME,
  password: process.env.HIVEMQ_PASSWORD || process.env.NEXT_PUBLIC_HIVEMQ_PASSWORD,
};

export async function GET() {
  try {
    // Validate required configuration (username, password 조건 제거)
    if (!MQTT_CONFIG.host || !MQTT_CONFIG.port) {
      return NextResponse.json(
        { error: 'MQTT configuration is incomplete (host or port missing)' },
        { status: 500 }
      );
    }

    // 로컬호스트 여부 판별 (127.0.0.1 이면 일반 ws, 외부 클라우드면 wss)
    const isLocal = MQTT_CONFIG.host === '127.0.0.1' || MQTT_CONFIG.host === 'localhost';

    return NextResponse.json({
      host: MQTT_CONFIG.host,
      port: parseInt(MQTT_CONFIG.port),
      credentials: {
        username: MQTT_CONFIG.username || '',
        password: MQTT_CONFIG.password || '',
      },
      config: {
        reconnectPeriod: 5000,
        connectTimeout: 30000,
        clean: true,
        protocol: isLocal ? 'ws' : 'wss', // 핵심! 로컬이면 ws 사용
      }
    });
  } catch (error) {
    console.error('Error fetching MQTT config:', error);
    return NextResponse.json({ error: 'Failed to fetch MQTT configuration' }, { status: 500 });
  }
}

// Optional: POST endpoint for token-based authentication
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { apiKey } = body;

    // Validate API key (implement your own validation logic)
    if (apiKey !== process.env.API_KEY) {
      return NextResponse.json(
        { error: 'Invalid API key' },
        { status: 401 }
      );
    }

    // Generate temporary credentials or token
    // This is a placeholder - implement actual token generation
    const token = Buffer.from(JSON.stringify({
      username: MQTT_CONFIG.username,
      password: MQTT_CONFIG.password,
      expires: Date.now() + 3600000, // 1 hour
    })).toString('base64');

    return NextResponse.json({
      token,
      host: MQTT_CONFIG.host,
      port: parseInt(MQTT_CONFIG.port || '8884'),
    });
  } catch (error) {
    console.error('Error generating MQTT token:', error);
    return NextResponse.json(
      { error: 'Failed to generate MQTT token' },
      { status: 500 }
    );
  }
}
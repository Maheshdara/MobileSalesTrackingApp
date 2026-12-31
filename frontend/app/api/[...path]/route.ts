import { NextRequest, NextResponse } from 'next/server';

const PROD_BACKEND_FALLBACK = 'https://mobile-sales-tracking-app-1uql.vercel.app';
const DEV_BACKEND_FALLBACK = 'http://localhost:5000';

const resolveBackendOrigin = (): string => {
  const raw = (process.env.BACKEND_URL || '').trim().replace(/\/+$/, '');
  const fallback =
    process.env.NODE_ENV === 'production'
      ? PROD_BACKEND_FALLBACK
      : DEV_BACKEND_FALLBACK;

  if (!raw || raw.includes('mobilesalestrackingapp.onrender.com')) {
    return fallback;
  }

  const withProto = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const parsed = new URL(withProto);
    return parsed.origin;
  } catch {
    return fallback;
  }
};

async function forwardRequest(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
): Promise<NextResponse> {
  const { path } = await context.params;
  const suffix = `/api/${path.join('/')}${req.nextUrl.search}`;

  const primaryOrigin = resolveBackendOrigin();
  const originsToTry =
    process.env.NODE_ENV === 'production' &&
    primaryOrigin !== PROD_BACKEND_FALLBACK
      ? [primaryOrigin, PROD_BACKEND_FALLBACK]
      : [primaryOrigin];

  const headers = new Headers();
  const contentType = req.headers.get('content-type');
  if (contentType) headers.set('content-type', contentType);
  const cookie = req.headers.get('cookie');
  if (cookie) headers.set('cookie', cookie);
  const auth = req.headers.get('authorization');
  if (auth) headers.set('authorization', auth);

  const hasBody = !['GET', 'HEAD'].includes(req.method.toUpperCase());
  const bodyBuffer = hasBody ? await req.arrayBuffer() : undefined;

  let upstreamRes: Response | null = null;
  let lastError: unknown = null;

  for (const origin of originsToTry) {
    try {
      upstreamRes = await fetch(`${origin}${suffix}`, {
        method: req.method,
        headers,
        body: bodyBuffer && bodyBuffer.byteLength > 0 ? bodyBuffer : undefined,
        redirect: 'manual',
      });
      break;
    } catch (err) {
      lastError = err;
    }
  }

  if (!upstreamRes) {
    console.error('[API Proxy Error]', lastError);
    return NextResponse.json(
      { success: false, message: 'Unable to reach backend API' },
      { status: 502 }
    );
  }

  const responseHeaders = new Headers();
  const upstreamContentType = upstreamRes.headers.get('content-type');
  if (upstreamContentType) {
    responseHeaders.set('content-type', upstreamContentType);
  }

  const setCookies =
    typeof upstreamRes.headers.getSetCookie === 'function'
      ? upstreamRes.headers.getSetCookie()
      : [];
  for (const cookieHeader of setCookies) {
    responseHeaders.append('set-cookie', cookieHeader);
  }

  const data = await upstreamRes.arrayBuffer();
  return new NextResponse(data, {
    status: upstreamRes.status,
    headers: responseHeaders,
  });
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return forwardRequest(req, context);
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return forwardRequest(req, context);
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return forwardRequest(req, context);
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return forwardRequest(req, context);
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return forwardRequest(req, context);
}

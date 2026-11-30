import { NextResponse } from 'next/server';
import { getMockDbState, isMockDbEnabled } from '@/lib/mock-db';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<Response> {
  if (!isMockDbEnabled()) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const { id } = await context.params;
  const decoded = decodeURIComponent(id);
  const { files } = getMockDbState();

  let entry = files.get(decoded);
  if (!entry) {
    for (const candidate of files.values()) {
      if (candidate.filePath === decoded || candidate.filePath === `/${decoded}`) {
        entry = candidate;
        break;
      }
    }
  }

  if (!entry) {
    return NextResponse.json({ error: 'File not found' }, { status: 404 });
  }

  const inline = new URL(request.url).searchParams.get('inline') === '1';
  const disposition = inline ? 'inline' : 'attachment';
  const encodedFilename = encodeURIComponent(entry.fileName);

  return new Response(Buffer.from(entry.bytes), {
    status: 200,
    headers: {
      'content-type': entry.mimeType || 'application/octet-stream',
      'content-disposition': `${disposition}; filename*=UTF-8''${encodedFilename}`,
      'cache-control': 'no-store',
    },
  });
}

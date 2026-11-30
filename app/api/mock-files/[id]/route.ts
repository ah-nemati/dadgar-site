import fs from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { getMockDbState, isMockDbEnabled, type MockFileEntry } from '@/lib/mock-db';

export const dynamic = 'force-dynamic';

const MOCK_FILES_DIR = '/tmp/dadgar-mock-files';

function loadDiskMockFile(key: string): MockFileEntry | undefined {
  try {
    if (!fs.existsSync(MOCK_FILES_DIR)) return undefined;
    const directPath = path.join(MOCK_FILES_DIR, `${path.basename(key)}.json`);
    if (fs.existsSync(directPath)) {
      const parsed = JSON.parse(fs.readFileSync(directPath, 'utf8')) as {
        fileId: string;
        filePath: string;
        fileName: string;
        mimeType: string;
        data: string;
      };
      return {
        fileId: parsed.fileId,
        filePath: parsed.filePath,
        fileName: parsed.fileName,
        mimeType: parsed.mimeType,
        bytes: new Uint8Array(Buffer.from(parsed.data, 'base64')),
      };
    }
    for (const file of fs.readdirSync(MOCK_FILES_DIR)) {
      if (!file.endsWith('.json')) continue;
      const parsed = JSON.parse(fs.readFileSync(path.join(MOCK_FILES_DIR, file), 'utf8')) as {
        fileId: string;
        filePath: string;
        fileName: string;
        mimeType: string;
        data: string;
      };
      if (parsed.filePath === key || parsed.filePath === `/${key}`) {
        return {
          fileId: parsed.fileId,
          filePath: parsed.filePath,
          fileName: parsed.fileName,
          mimeType: parsed.mimeType,
          bytes: new Uint8Array(Buffer.from(parsed.data, 'base64')),
        };
      }
    }
  } catch {
    return undefined;
  }
  return undefined;
}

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
    entry = loadDiskMockFile(decoded);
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

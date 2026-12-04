import { NextResponse, type NextRequest } from 'next/server';
import { getActiveRooms } from '@/lib/queries/rooms';
import {
  cleanSearchParams,
  roomsQuerySchema,
} from '@/lib/validators/catalog';

export async function GET(request: NextRequest) {
  try {
    const rawParams = cleanSearchParams(request.nextUrl.searchParams);
    const parsed = roomsQuerySchema.safeParse(rawParams);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Parameter kueri ruangan tidak valid.' },
        { status: 400 }
      );
    }

    const rooms = await getActiveRooms(parsed.data);
    return NextResponse.json({ data: rooms }, { status: 200 });
  } catch (err) {
    console.error('[GET /api/rooms] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Gagal memuat data ruangan.' },
      { status: 500 }
    );
  }
}

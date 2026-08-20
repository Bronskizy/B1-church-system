import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth/session';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getSessionUser(req);
    const body = await req.json();
    const { guestName, guestEmail, guestPhone, ticketsCount = 1, notes } = body;

    const event = await prisma.event.findUnique({
      where: { id: params.id },
    });

    if (!event) {
      return NextResponse.json({ success: false, message: 'Event not found' }, { status: 404 });
    }

    if (event.maxCapacity && event.currentRegistrations + Number(ticketsCount) > event.maxCapacity) {
      return NextResponse.json(
        { success: false, message: 'Sorry, this event has reached maximum capacity.' },
        { status: 400 }
      );
    }

    const ticketCode = `TKT-${Math.random().toString(36).substring(2, 8).toUpperCase()}-${Date.now().toString().slice(-4)}`;
    const totalPaid = (event.price || 0) * Number(ticketsCount);

    const registration = await prisma.eventRegistration.create({
      data: {
        eventId: event.id,
        memberId: user?.memberId || undefined,
        guestName: user ? `${user.firstName} ${user.lastName}` : guestName,
        guestEmail: user ? user.email : guestEmail,
        guestPhone,
        ticketCode,
        ticketsCount: Number(ticketsCount),
        totalPaid,
        paymentStatus: event.price > 0 ? 'PAID' : 'FREE',
        status: 'CONFIRMED',
        notes,
      },
    });

    // Update current count
    await prisma.event.update({
      where: { id: event.id },
      data: {
        currentRegistrations: { increment: Number(ticketsCount) },
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Registration confirmed!',
      data: registration,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

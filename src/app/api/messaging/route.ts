import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth/session';

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const conversations = await prisma.conversation.findMany({
      where: {
        churchId: user.churchId,
        members: { some: { userId: user.id } },
      },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                avatarUrl: true,
              },
            },
          },
        },
        messages: {
          take: 30,
          orderBy: { createdAt: 'asc' },
          include: {
            sender: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    return NextResponse.json({ success: true, data: conversations });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { conversationId, recipientUserId, content } = body;

    if (!content?.trim()) {
      return NextResponse.json({ success: false, message: 'Message content is required' }, { status: 400 });
    }

    let activeConversationId = conversationId;

    if (!activeConversationId && recipientUserId) {
      // Find or create direct conversation
      const existingConv = await prisma.conversation.findFirst({
        where: {
          isGroup: false,
          churchId: user.churchId,
          AND: [
            { members: { some: { userId: user.id } } },
            { members: { some: { userId: recipientUserId } } },
          ],
        },
      });

      if (existingConv) {
        activeConversationId = existingConv.id;
      } else {
        const newConv = await prisma.conversation.create({
          data: {
            churchId: user.churchId,
            isGroup: false,
            members: {
              create: [{ userId: user.id }, { userId: recipientUserId }],
            },
          },
        });
        activeConversationId = newConv.id;
      }
    }

    const message = await prisma.message.create({
      data: {
        conversationId: activeConversationId,
        senderUserId: user.id,
        content,
      },
      include: {
        sender: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
          },
        },
      },
    });

    // Update conversation timestamp
    await prisma.conversation.update({
      where: { id: activeConversationId },
      data: { updatedAt: new Date() },
    });

    return NextResponse.json({
      success: true,
      data: message,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

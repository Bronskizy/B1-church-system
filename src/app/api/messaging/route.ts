import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionUser } from '@/lib/auth/session';

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser(req);
    if (!user) {
      return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    let conversations = await prisma.conversation.findMany({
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
          take: 50,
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

    // Auto-initialize default conversation with a pastor/admin if user has no conversations
    if (conversations.length === 0) {
      const leader = await prisma.user.findFirst({
        where: {
          churchId: user.churchId,
          id: { not: user.id },
          isActive: true,
        },
      });

      if (leader) {
        const defaultConv = await prisma.conversation.create({
          data: {
            churchId: user.churchId,
            title: `Pastoral Care: ${user.firstName} & ${leader.firstName}`,
            isGroup: false,
            members: {
              create: [{ userId: user.id }, { userId: leader.id }],
            },
            messages: {
              create: {
                senderUserId: leader.id,
                content: `Welcome ${user.firstName}! Feel free to share any prayer requests, questions, or message our pastoral team here.`,
              },
            },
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
        });

        conversations = [defaultConv];
      }
    }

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
      const recipient = await prisma.user.findFirst({
        where: { id: recipientUserId, churchId: user.churchId },
      });

      if (!recipient) {
        return NextResponse.json({ success: false, message: 'Recipient not found' }, { status: 404 });
      }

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
            title: `Chat: ${user.firstName} & ${recipient.firstName}`,
            isGroup: false,
            members: {
              create: [{ userId: user.id }, { userId: recipientUserId }],
            },
          },
        });
        activeConversationId = newConv.id;
      }
    }

    if (!activeConversationId) {
      return NextResponse.json({ success: false, message: 'Conversation ID or Recipient User ID is required' }, { status: 400 });
    }

    const message = await prisma.message.create({
      data: {
        conversationId: activeConversationId,
        senderUserId: user.id,
        content: content.trim(),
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

    // Create In-App Notification for other conversation members
    const otherMembers = await prisma.conversationMember.findMany({
      where: {
        conversationId: activeConversationId,
        userId: { not: user.id },
      },
    });

    for (const member of otherMembers) {
      await prisma.notification.create({
        data: {
          userId: member.userId,
          title: `New Message from ${user.firstName} ${user.lastName}`,
          message: content.length > 80 ? `${content.slice(0, 80)}...` : content,
          type: 'SYSTEM',
          linkUrl: '/portal/messages',
        },
      });
    }

    return NextResponse.json({
      success: true,
      data: message,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

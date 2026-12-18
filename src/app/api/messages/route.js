
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import connectDB from "@/lib/mongodb";
import Booking from "@/models/Booking";
import Conversation from "@/models/Conversation";


const CREATOR = "aanya";

// Find an existing conversation or create one from its booking.
async function getOrCreateConversation(booking) {
  let conversation = await Conversation.findOne({
    bookingReference: booking.reference,
    creator: CREATOR,
  });

  if (conversation) return conversation;

  const initialMessages = [];

  // Preserve the message submitted during the original booking.
  if (booking.customer?.message?.trim()) {
    initialMessages.push({
      sender: "customer",
      text: booking.customer.message.trim(),
      readByCreator: false,
      readByCustomer: true,
      createdAt: booking.createdAt || new Date(),
    });
  }

  try {
    conversation = await Conversation.create({
      creator: CREATOR,
      bookingId: booking._id,
      bookingReference: booking.reference,
      customer: {
        name: booking.customer.name,
        email: booking.customer.email,
      },
      messages: initialMessages,
    });
  } catch (error) {
    // Handle two requests trying to create the same conversation.
    if (error.code !== 11000) throw error;

    conversation = await Conversation.findOne({
      bookingReference: booking.reference,
      creator: CREATOR,
    });
  }

  return conversation;
}

// GET /api/messages
// GET /api/messages?reference=BOOKING_REFERENCE
export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const reference = searchParams.get("reference");

    // Load a single conversation.
    if (reference) {
      const booking = await Booking.findOne({
        creator: CREATOR,
        reference,
      });

      if (!booking) {
        return NextResponse.json(
          { success: false, message: "Booking not found." },
          { status: 404 }
        );
      }

      const conversation = await getOrCreateConversation(booking);

      // Opening the conversation marks customer messages as read.
      await Conversation.updateOne(
        { _id: conversation._id },
        {
          $set: {
            "messages.$[message].readByCreator": true,
          },
        },
        {
          arrayFilters: [
            {
              "message.sender": "customer",
              "message.readByCreator": false,
            },
          ],
        }
      );

      const updatedConversation = await Conversation.findById(
        conversation._id
      ).lean();

      return NextResponse.json({
        success: true,
        conversation: updatedConversation,
      });
    }

    // Load all creator bookings and their conversations.
    const bookings = await Booking.find({
      creator: CREATOR,
    })
      .sort({ createdAt: -1 })
      .lean();

    const conversations = await Promise.all(
      bookings.map(async (booking) => {
        const conversation = await getOrCreateConversation(booking);

        const latestMessage =
          conversation.messages[conversation.messages.length - 1] || null;

        const unreadCount = conversation.messages.filter(
          (message) =>
            message.sender === "customer" &&
            !message.readByCreator
        ).length;

        return {
          _id: conversation._id,
          bookingReference: conversation.bookingReference,
          customer: conversation.customer,
          messages: conversation.messages,
          latestMessage,
          unreadCount,
          updatedAt: conversation.updatedAt,
          booking: {
            date: booking.date,
            time: booking.time,
            duration: booking.duration,
            amount: booking.amount,
            status: booking.status,
          },
        };
      })
    );

    return NextResponse.json({
      success: true,
      conversations,
      total: conversations.length,
      unreadTotal: conversations.reduce(
        (total, conversation) => total + conversation.unreadCount,
        0
      ),
    });
  } catch (error) {
    console.error("GET messages error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load conversations.",
      },
      { status: 500 }
    );
  }
}

// POST /api/messages
// Body: { reference, text }
export async function POST(request) {
  try {
    await connectDB();

    const body = await request.json();

    const reference = body.reference?.trim();
    const text = body.text?.trim();

    if (!reference || !text) {
      return NextResponse.json(
        {
          success: false,
          message: "Booking reference and message are required.",
        },
        { status: 400 }
      );
    }

    if (text.length > 5000) {
      return NextResponse.json(
        {
          success: false,
          message: "Message cannot exceed 5000 characters.",
        },
        { status: 400 }
      );
    }

    const booking = await Booking.findOne({
      creator: CREATOR,
      reference,
    });

    if (!booking) {
      return NextResponse.json(
        { success: false, message: "Booking not found." },
        { status: 404 }
      );
    }

    const conversation = await getOrCreateConversation(booking);

    conversation.messages.push({
      sender: "creator",
      text,
      readByCreator: true,
      readByCustomer: false,
    });

    await conversation.save();

    const savedMessage =
      conversation.messages[conversation.messages.length - 1];

    return NextResponse.json(
      {
        success: true,
        message: "Message saved successfully.",
        savedMessage,
        conversationId: conversation._id,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST messages error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to send message.",
      },
      { status: 500 }
    );
  }
}

// PATCH /api/messages
// Body: { reference, action: "mark-read" }
export async function PATCH(request) {
  try {
    await connectDB();

    const body = await request.json();
    const reference = body.reference?.trim();

    if (!reference || body.action !== "mark-read") {
      return NextResponse.json(
        {
          success: false,
          message: "Valid booking reference and action are required.",
        },
        { status: 400 }
      );
    }

    const conversation = await Conversation.findOne({
      creator: CREATOR,
      bookingReference: reference,
    });

    if (!conversation) {
      return NextResponse.json(
        {
          success: false,
          message: "Conversation not found.",
        },
        { status: 404 }
      );
    }

    await Conversation.updateOne(
      { _id: conversation._id },
      {
        $set: {
          "messages.$[message].readByCreator": true,
        },
      },
      {
        arrayFilters: [
          {
            "message.sender": "customer",
            "message.readByCreator": false,
          },
        ],
      }
    );

    return NextResponse.json({
      success: true,
      message: "Conversation marked as read.",
    });
  } catch (error) {
    console.error("PATCH messages error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update conversation.",
      },
      { status: 500 }
    );
  }
}

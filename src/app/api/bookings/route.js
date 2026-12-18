
import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import connectDB from "@/lib/mongodb";
import Booking from "@/models/Booking";
import Availability from "@/models/Availability";


const CREATOR = "aanya";
const SESSION_DURATION = 30;
const BOOKING_AMOUNT = 999;

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function getDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function parseTime(time) {
  const match = /^(\d{1,2}):(\d{2})\s(AM|PM)$/i.exec(time || "");

  if (!match) return null;

  let hours = Number(match[1]);
  const minutes = Number(match[2]);

  if (hours < 1 || hours > 12 || minutes > 59) return null;

  if (match[3].toUpperCase() === "PM" && hours !== 12) {
    hours += 12;
  }

  if (match[3].toUpperCase() === "AM" && hours === 12) {
    hours = 0;
  }

  return hours * 60 + minutes;
}

function formatTime(minutes) {
  const hours24 = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const period = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 || 12;

  return `${hours12}:${String(mins).padStart(2, "0")} ${period}`;
}

function getISTDate(date = new Date()) {
  return new Date(
    date.toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
  );
}

function getDateFromKey(dateKey) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey || "")) {
    return null;
  }

  const [year, month, day] = dateKey.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
}

function getDayName(dateKey) {
  const date = getDateFromKey(dateKey);

  if (!date) return null;

  return DAY_NAMES[date.getUTCDay()];
}

function createAvailableSlots(day, breakMinutes = 0) {
  if (!day?.enabled || !Array.isArray(day.slots)) {
    return [];
  }

  const slots = [];

  for (const slot of day.slots) {
    const start = parseTime(slot.start);
    const end = parseTime(slot.end);

    if (start === null || end === null || end <= start) continue;

    let current = start;

    while (current + SESSION_DURATION <= end) {
      slots.push({
        startMinutes: current,
        time: formatTime(current),
      });

      current += SESSION_DURATION + breakMinutes;
    }
  }

  return slots;
}

function getBookingLimits(rules = {}) {
  const noticeMatch = String(
    rules.noticeBeforeBooking || "24 hours"
  ).match(/(\d+)/);

  const daysMatch = String(
    rules.bookUpTo || "30 days ahead"
  ).match(/(\d+)/);

  return {
    noticeHours: noticeMatch ? Number(noticeMatch[1]) : 24,
    maxDays: daysMatch ? Number(daysMatch[1]) : 30,
    breakMinutes: Number(
      String(rules.breakBetweenCalls || "15 min").match(/\d+/)?.[0] || 0
    ),
  };
}

async function getAvailability() {
  return Availability.findOne({ creator: CREATOR }).lean();
}

function validateCustomer(customer = {}) {
  const name = String(customer.name || "").trim();
  const email = String(customer.email || "").trim().toLowerCase();
  const message = String(customer.message || "").trim();

  if (!name || name.length > 100) {
    return { error: "Please provide a valid name." };
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Please provide a valid email address." };
  }

  if (email.length > 254) {
    return { error: "Email address is too long." };
  }

  if (message.length > 2000) {
    return { error: "Message must be 2000 characters or fewer." };
  }

  return {
    customer: { name, email, message },
  };
}

// GET: Fetch all bookings or booked slots for a date.
export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date");

    if (date) {
      if (!getDateFromKey(date)) {
        return NextResponse.json(
          { success: false, message: "Invalid date." },
          { status: 400 }
        );
      }

      const bookings = await Booking.find({
        creator: CREATOR,
        date,
        status: { $in: ["Pending", "Confirmed"] },
      }).select("time startMinutes duration status");

      return NextResponse.json({
        success: true,
        bookedSlots: bookings.map((booking) => ({
          time: booking.time,
          startMinutes: booking.startMinutes,
          duration: booking.duration,
        })),
      });
    }

    const bookings = await Booking.find({
      creator: CREATOR,
    }).sort({ createdAt: -1 }).lean();

    return NextResponse.json({
      success: true,
      total: bookings.length,
      bookings,
    });
  } catch (error) {
    console.error("GET /api/bookings:", error);

    return NextResponse.json(
      { success: false, message: "Unable to load bookings." },
      { status: 500 }
    );
  }
}

// POST: Create a new booking.
export async function POST(request) {
  try {
    const body = await request.json();

    const date = String(body.date || "").trim();
    const time = String(body.time || "").trim();

    const validation = validateCustomer(body.customer);

    if (validation.error) {
      return NextResponse.json(
        { success: false, message: validation.error },
        { status: 400 }
      );
    }

    const requestedDate = getDateFromKey(date);
    const startMinutes = parseTime(time);

    if (!requestedDate || startMinutes === null) {
      return NextResponse.json(
        { success: false, message: "Invalid booking date or time." },
        { status: 400 }
      );
    }

    await connectDB();

    const availability = await getAvailability();

    if (!availability) {
      return NextResponse.json(
        { success: false, message: "Availability not configured." },
        { status: 400 }
      );
    }

    if ((availability.unavailableDates || []).includes(date)) {
      return NextResponse.json(
        { success: false, message: "This date is unavailable." },
        { status: 400 }
      );
    }

    const dayName = getDayName(date);
    const day = availability.days.find(
      (item) => item.name === dayName
    );

    const rules = getBookingLimits(availability.bookingRules);

    const availableSlots = createAvailableSlots(
      day,
      rules.breakMinutes
    );

    const slotExists = availableSlots.some(
      (slot) => slot.startMinutes === startMinutes
    );

    if (!slotExists) {
      return NextResponse.json(
        { success: false, message: "This time slot is unavailable." },
        { status: 400 }
      );
    }

    const now = getISTDate();
    const todayKey = getDateKey(now);

    const requestedDateKey = date;

    const nowMinutes =
      now.getHours() * 60 + now.getMinutes();

    const bookingDateTime = new Date(
      `${date}T${String(Math.floor(startMinutes / 60)).padStart(2, "0")}:${String(startMinutes % 60).padStart(2, "0")}:00+05:30`
    );

    if (
      requestedDateKey === todayKey &&
      startMinutes <= nowMinutes + rules.noticeHours * 60
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "This slot does not meet the minimum booking notice.",
        },
        { status: 400 }
      );
    }

    const todayUTC = new Date(
      Date.UTC(
        now.getFullYear(),
        now.getMonth(),
        now.getDate()
      )
    );

    const requestedDays = Math.round(
      (requestedDate.getTime() - todayUTC.getTime()) /
        (24 * 60 * 60 * 1000)
    );

    if (
      requestedDays < 0 ||
      requestedDays > rules.maxDays
    ) {
      return NextResponse.json(
        {
          success: false,
          message: `Bookings are limited to the next ${rules.maxDays} days.`,
        },
        { status: 400 }
      );
    }

    if (
      bookingDateTime.getTime() <=
      Date.now() + rules.noticeHours * 60 * 60 * 1000
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "This slot does not meet the minimum booking notice.",
        },
        { status: 400 }
      );
    }

    const existingBooking = await Booking.findOne({
      creator: CREATOR,
      date,
      startMinutes,
      status: { $in: ["Pending", "Confirmed"] },
    });

    if (existingBooking) {
      return NextResponse.json(
        {
          success: false,
          message: "This slot has already been booked.",
        },
        { status: 409 }
      );
    }

    const booking = await Booking.create({
      creator: CREATOR,
      reference: `CR-${randomUUID().slice(0, 8).toUpperCase()}`,
      date,
      time,
      startMinutes,
      duration: SESSION_DURATION,
      customer: validation.customer,
      amount: BOOKING_AMOUNT,
      status: "Pending",
    });

    return NextResponse.json(
      {
        success: true,
        message: "Booking created successfully.",
        booking,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/bookings:", error);

    if (error.code === 11000) {
      return NextResponse.json(
        {
          success: false,
          message: "This time slot has already been booked.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Unable to create booking." },
      { status: 500 }
    );
  }
}

// PATCH: Confirm or cancel a booking.
export async function PATCH(request) {
  try {
    const body = await request.json();

    const reference = String(body.reference || "").trim();
    const { status } = body;

    const cancellationReason = String(
      body.cancellationReason || ""
    ).trim();

    const cancellationMessage = String(
      body.cancellationMessage || ""
    ).trim();

    if (
      !reference ||
      !["Confirmed", "Cancelled"].includes(status)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "A valid reference and status are required.",
        },
        { status: 400 }
      );
    }

    if (status === "Cancelled") {
      if (!cancellationReason) {
        return NextResponse.json(
          {
            success: false,
            message: "A cancellation reason is required.",
          },
          { status: 400 }
        );
      }

      if (cancellationReason.length > 500) {
        return NextResponse.json(
          {
            success: false,
            message: "Cancellation reason must be 500 characters or fewer.",
          },
          { status: 400 }
        );
      }

      if (cancellationMessage.length > 300) {
        return NextResponse.json(
          {
            success: false,
            message: "Cancellation message must be 300 characters or fewer.",
          },
          { status: 400 }
        );
      }
    }

    await connectDB();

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

    if (booking.status === "Cancelled") {
      return NextResponse.json(
        {
          success: false,
          message: "This booking has already been cancelled.",
        },
        { status: 409 }
      );
    }

    booking.status = status;

    if (status === "Cancelled") {
      booking.cancellationReason = cancellationReason;
      booking.cancellationMessage = cancellationMessage;
      booking.cancelledAt = new Date();
    } else {
      booking.cancellationReason = "";
      booking.cancellationMessage = "";
      booking.cancelledAt = null;
    }

    await booking.save();

    return NextResponse.json({
      success: true,
      message: `Booking ${status.toLowerCase()} successfully.`,
      booking: {
        reference: booking.reference,
        status: booking.status,
        cancellationReason: booking.cancellationReason,
        cancellationMessage: booking.cancellationMessage,
        cancelledAt: booking.cancelledAt,
      },
    });
  } catch (error) {
    console.error("PATCH /api/bookings:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update booking.",
      },
      { status: 500 }
    );
  }
}

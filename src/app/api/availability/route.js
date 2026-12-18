
import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Availability from "@/models/Availability";


const CREATOR = "aanya";

const DAY_NAMES = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const isValidDateKey = (value) => {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

const defaultAvailability = () => ({
  timezone: "Asia/Kolkata",

  days: DAY_NAMES.map((name, index) => ({
    name,
    enabled: index !== 6,
    slots:
      index !== 6
        ? [
            {
              id: `${name.toLowerCase()}-slot-1`,
              start: "10:00 AM",
              end: "1:00 PM",
            },
          ]
        : [],
  })),

  unavailableDates: [],
  unavailableDateNotes: [],

  bookingRules: {
    breakBetweenCalls: "15 min",
    noticeBeforeBooking: "24 hours",
    bookUpTo: "30 days ahead",
  },
});

// GET AVAILABILITY
export async function GET() {
  try {
    await connectDB();

    const availability = await Availability.findOneAndUpdate(
      { creator: CREATOR },
      {
        $setOnInsert: {
          creator: CREATOR,
          ...defaultAvailability(),
        },
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
        runValidators: true,
      }
    ).lean();

    return NextResponse.json({
      success: true,
      availability: {
        days: availability.days || [],
        unavailableDates: availability.unavailableDates || [],
        unavailableDateNotes:
          availability.unavailableDateNotes || [],
        bookingRules: availability.bookingRules,
        timezone: availability.timezone || "Asia/Kolkata",
      },
    });
  } catch (error) {
    console.error("GET /api/availability:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          process.env.NODE_ENV === "development"
            ? error.message
            : "Unable to load availability.",
      },
      { status: 500 }
    );
  }
}

// SAVE AVAILABILITY
export async function PUT(request) {
  try {
    const body = await request.json();

    const {
      days,
      unavailableDates,
      unavailableDateNotes,
      bookingRules,
      timezone,
    } = body;

    if (
      !Array.isArray(days) ||
      !Array.isArray(unavailableDates) ||
      !bookingRules ||
      typeof bookingRules !== "object"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid availability payload.",
        },
        { status: 400 }
      );
    }

    // NORMALIZE WEEKLY HOURS
    const normalizedDays = DAY_NAMES.map((name) => {
      const day = days.find((item) => item.name === name);

      if (!day) {
        return {
          name,
          enabled: false,
          slots: [],
        };
      }

      const slots = Array.isArray(day.slots)
        ? day.slots.map((slot) => ({
            id: String(slot.id || randomUUID()),
            start: String(slot.start || ""),
            end: String(slot.end || ""),
          }))
        : [];

      if (
        day.enabled &&
        slots.some((slot) => !slot.start || !slot.end)
      ) {
        throw new Error(
          `Every time slot for ${name} must have a start and end time.`
        );
      }

      return {
        name,
        enabled: Boolean(day.enabled),
        slots,
      };
    });

    // REMOVE INVALID AND DUPLICATE DATES
    const cleanDates = [
      ...new Set(unavailableDates.filter(isValidDateKey)),
    ].sort();

    // NORMALIZE BOOKING RULES
    const allowedRules = {
      breakBetweenCalls: String(
        bookingRules.breakBetweenCalls || "15 min"
      ),
      noticeBeforeBooking: String(
        bookingRules.noticeBeforeBooking || "24 hours"
      ),
      bookUpTo: String(
        bookingRules.bookUpTo || "30 days ahead"
      ),
    };

    await connectDB();

    const update = {
      $set: {
        days: normalizedDays,
        unavailableDates: cleanDates,
        bookingRules: allowedRules,
        timezone: timezone || "Asia/Kolkata",
      },

      $setOnInsert: {
        creator: CREATOR,
      },
    };

    // Update notes only if the client sends them.
    // Preserve existing notes for older clients.
    if (Array.isArray(unavailableDateNotes)) {
      const notesByDate = new Map();

      unavailableDateNotes.forEach((item) => {
        if (
          item &&
          isValidDateKey(item.date) &&
          cleanDates.includes(item.date)
        ) {
          notesByDate.set(item.date, {
            date: item.date,
            note:
              typeof item.note === "string"
                ? item.note.trim().slice(0, 100)
                : "",
          });
        }
      });

      update.$set.unavailableDateNotes = [
        ...notesByDate.values(),
      ];
    }

    const saved = await Availability.findOneAndUpdate(
      { creator: CREATOR },
      update,
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    ).lean();

    // If notes were not supplied, preserve notes for dates
    // that remain unavailable and remove notes for deleted dates.
    if (!Array.isArray(unavailableDateNotes)) {
      const existingNotes = (
        saved.unavailableDateNotes || []
      ).filter((item) => cleanDates.includes(item.date));

      const previousNotes = saved.unavailableDateNotes || [];

      if (existingNotes.length !== previousNotes.length) {
        await Availability.updateOne(
          { creator: CREATOR },
          {
            $set: {
              unavailableDateNotes: existingNotes,
            },
          }
        );

        saved.unavailableDateNotes = existingNotes;
      }
    }

    return NextResponse.json({
      success: true,
      message: "Availability saved successfully!",

      availability: {
        days: saved.days,
        unavailableDates: saved.unavailableDates || [],
        unavailableDateNotes:
          saved.unavailableDateNotes || [],
        bookingRules: saved.bookingRules,
        timezone: saved.timezone,
      },
    });
  } catch (error) {
    console.error("PUT /api/availability:", error);

    return NextResponse.json(
      {
        success: false,
        message: error.message || "Unable to save availability.",
      },
      { status: 500 }
    );
  }
}

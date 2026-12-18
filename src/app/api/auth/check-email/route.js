
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";


export async function POST(request) {
  try {
    const { email } = await request.json();
    const normalizedEmail = email?.trim().toLowerCase();

    if (
      !normalizedEmail ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      return NextResponse.json(
        { success: false, message: "Enter a valid email address." },
        { status: 400 }
      );
    }

    await connectDB();

    const exists = await User.exists({ email: normalizedEmail });

    return NextResponse.json({
      success: true,
      exists: Boolean(exists),
    });
  } catch (error) {
    console.error("Check email error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to check email." },
      { status: 500 }
    );
  }
}

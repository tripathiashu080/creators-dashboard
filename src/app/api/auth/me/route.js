
import { NextResponse } from "next/server";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    // Ensure cookies are accessed at request time, not during prerendering.
    await connection();

    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          user: null,
          message: "Unauthorized",
        },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      user: {
        id: user._id.toString(),
        name: user.name || "",
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        username: user.username || "",
        profilePhoto: user.profilePhoto || "",
        role: user.role || "creator",
      },
    });
  } catch (error) {
    console.error("Session error:", error);

    return NextResponse.json(
      {
        success: false,
        user: null,
        message: "Unable to check session.",
      },
      { status: 500 }
    );
  }
}

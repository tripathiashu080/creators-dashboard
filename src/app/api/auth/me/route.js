
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export async function GET(request) {
  try {
    const token = request.cookies.get("creator_session")?.value || "";
    const user = await getCurrentUser(token);

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          user: null,
          message: "Unauthorized",
        },
        {
          status: 401,
          headers: {
            "Cache-Control": "private, no-store",
          },
        }
      );
    }

    return NextResponse.json(
      {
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
      },
      {
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );
  } catch (error) {
    // Allow Next.js prerender control-flow errors to propagate.
    if (error?.digest === "NEXT_PRERENDER_INTERRUPTED") {
      throw error;
    }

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

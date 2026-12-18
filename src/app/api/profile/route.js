
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import { getCurrentUser } from "@/lib/auth";

export async function PUT(request) {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        { message: "Please log in again." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const firstName = body.firstName?.trim();
    const lastName = body.lastName?.trim();
    const username = body.username?.trim().toLowerCase();
    const profilePhoto = body.profilePhoto || "";

    if (!firstName || !lastName) {
      return NextResponse.json(
        { message: "First and last name are required." },
        { status: 400 }
      );
    }

    if (!/^[a-z0-9_]{3,20}$/.test(username || "")) {
      return NextResponse.json(
        { message: "Please enter a valid username." },
        { status: 400 }
      );
    }

    if (
      profilePhoto &&
      !profilePhoto.startsWith("data:image/")
    ) {
      return NextResponse.json(
        { message: "Invalid profile photo." },
        { status: 400 }
      );
    }

    await connectDB();

    const existingUser = await User.findOne({
      username,
      _id: { $ne: currentUser._id },
    });

    if (existingUser) {
      return NextResponse.json(
        { message: "This username is already taken." },
        { status: 409 }
      );
    }

    const user = await User.findByIdAndUpdate(
      currentUser._id,
      {
        $set: {
          firstName,
          lastName,
          name: `${firstName} ${lastName}`,
          username,
          profilePhoto,
        },
      },
      { new: true, runValidators: true }
    ).select("_id name firstName lastName email username profilePhoto role");

    if (!user) {
      return NextResponse.json(
        { message: "User not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Profile saved successfully.",
      user: {
        id: user._id.toString(),
        name: user.name,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        username: user.username,
        profilePhoto: user.profilePhoto,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Profile update error:", error);

    return NextResponse.json(
      { message: "Unable to save your profile. Please try again." },
      { status: 500 }
    );
  }
}

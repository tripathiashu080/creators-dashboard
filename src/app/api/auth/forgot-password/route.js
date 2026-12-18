
import { NextResponse } from "next/server";
import { randomBytes, createHash } from "crypto";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import { sendEmail } from "@/lib/email";


export async function POST(request) {
  try {
    const { email } = await request.json();
    const normalizedEmail = email?.trim().toLowerCase();

    if (!normalizedEmail) {
      return NextResponse.json(
        { success: false, message: "Email is required." },
        { status: 400 }
      );
    }

    await connectDB();

    const user = await User.findOne({ email: normalizedEmail });

    // Do not reveal whether an email has an account.
    if (!user) {
      return NextResponse.json({
        success: true,
        message: "If an account exists, a reset link will be sent.",
      });
    }

    const token = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256").update(token).digest("hex");

    user.resetPasswordTokenHash = tokenHash;
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);

    await user.save();

    const resetUrl =
      `${process.env.APP_URL}/reset-password?token=${token}`;

    await sendEmail({
      to: user.email,
      subject: "Reset your Creators.app password",
      html: `
        <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:30px;color:#19191e">
          <h2>Reset your password</h2>
          <p>We received a request to reset your Creators.app password.</p>
          <p>
            <a href="${resetUrl}" style="display:inline-block;padding:13px 22px;background:#19191e;color:#fff;text-decoration:none;border-radius:7px">
              Reset password
            </a>
          </p>
          <p>This link expires in 15 minutes. If you didn't request this, you can ignore this email.</p>
        </div>
      `,
    });

    return NextResponse.json({
      success: true,
      message: "If an account exists, a reset link will be sent.",
    });
  } catch (error) {
    console.error("Forgot password error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to send reset email. Please try again." },
      { status: 500 }
    );
  }
}

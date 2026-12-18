
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  UserRound,
  Camera,
  Sparkles,
  ArrowRight,
  X,
  Image as ImageIcon,
} from "lucide-react";

const CROP_SIZE = 320;
const OUTPUT_SIZE = 512;

export default function CompleteProfilePage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const fileInputRef = useRef(null);
  const cropImageRef = useRef(null);
  const dragRef = useRef(null);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [photo, setPhoto] = useState("");

  const [selectedImage, setSelectedImage] = useState("");
  const [imageDimensions, setImageDimensions] = useState(null);
  const [cropOffset, setCropOffset] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [dragging, setDragging] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentYear, setCurrentYear] = useState("2026");
  const [profileLoaded, setProfileLoaded] = useState(false);

  // Load profile from MongoDB and recover older localStorage data.
  useEffect(() => {
    let active = true;

    setCurrentYear(String(new Date().getFullYear()));

    const queryEmail = searchParams.get("email");

    if (queryEmail) {
      setEmail(queryEmail);
    }

    async function loadProfile() {
      try {
        // Read old saved browser profile.
        let cachedProfile = null;

        try {
          const savedProfile = localStorage.getItem("creator-profile");

          if (savedProfile) {
            cachedProfile = JSON.parse(savedProfile);
          }
        } catch (error) {
          console.error("Unable to read cached profile:", error);
        }

        // Read incomplete signup draft.
        let draft = null;

        try {
          const savedDraft = localStorage.getItem(
            "creator-profile-draft"
          );

          if (savedDraft) {
            draft = JSON.parse(savedDraft);
          }
        } catch {
          localStorage.removeItem("creator-profile-draft");
        }

        // Fetch authenticated account.
        const response = await fetch("/api/auth/me", {
          credentials: "include",
          cache: "no-store",
        });

        if (!response.ok) {
          if (active && response.status === 401) {
            setError("Please log in to edit your profile.");
          }
          return;
        }

        const data = await response.json();
        const user = data?.user;

        if (!user || !active) return;

        // Only recover cached details belonging to this account.
        const matchingCache =
          cachedProfile &&
          cachedProfile.email?.toLowerCase() ===
            user.email?.toLowerCase()
            ? cachedProfile
            : null;

        // Recover name from the existing full name if necessary.
        const fullName = user.name || matchingCache?.name || "";
        const nameParts = fullName.trim().split(/\s+/);

        const resolvedFirstName =
          user.firstName ||
          matchingCache?.firstName ||
          draft?.firstName ||
          (fullName ? nameParts[0] : "") ||
          "";

        const resolvedLastName =
          user.lastName ||
          matchingCache?.lastName ||
          draft?.lastName ||
          (fullName ? nameParts.slice(1).join(" ") : "") ||
          "";

        const resolvedUsername =
          user.username ||
          matchingCache?.username ||
          draft?.username ||
          "";

        const resolvedPhoto =
          user.profilePhoto ||
          matchingCache?.profilePhoto ||
          matchingCache?.photo ||
          draft?.photo ||
          "";

        if (!active) return;

        // Prefill the form.
        setEmail(user.email || "");
        setFirstName(resolvedFirstName);
        setLastName(resolvedLastName);
        setUsername(resolvedUsername);
        setPhoto(resolvedPhoto);

        // Synchronize local profile cache.
        const profile = {
          ...user,
          firstName: resolvedFirstName,
          lastName: resolvedLastName,
          name: `${resolvedFirstName} ${resolvedLastName}`.trim(),
          username: resolvedUsername,
          profilePhoto: resolvedPhoto,
          photo: resolvedPhoto,
          completed: Boolean(resolvedUsername),
        };

        localStorage.setItem(
          "creator-profile",
          JSON.stringify(profile)
        );

        window.dispatchEvent(
          new Event("creator-profile-updated")
        );

        // Migrate old browser profile data into MongoDB.
        const needsMigration =
          (!user.firstName && resolvedFirstName) ||
          (!user.lastName && resolvedLastName) ||
          (!user.username && resolvedUsername) ||
          (!user.profilePhoto && resolvedPhoto);

        if (
          needsMigration &&
          resolvedFirstName &&
          resolvedLastName &&
          resolvedUsername
        ) {
          const migrationResponse = await fetch("/api/profile", {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify({
              firstName: resolvedFirstName,
              lastName: resolvedLastName,
              username: resolvedUsername,
              profilePhoto: resolvedPhoto,
            }),
          });

          if (!migrationResponse.ok) {
            const migrationError = await migrationResponse.json();

            console.error(
              "Profile migration error:",
              migrationError.message
            );
          } else {
            const migrationData = await migrationResponse.json();

            if (migrationData.user) {
              const updatedProfile = {
                ...migrationData.user,
                photo: migrationData.user.profilePhoto || "",
                completed: true,
              };

              localStorage.setItem(
                "creator-profile",
                JSON.stringify(updatedProfile)
              );

              window.dispatchEvent(
                new Event("creator-profile-updated")
              );
            }
          }
        }
      } catch (error) {
        console.error("Profile loading error:", error);

        if (active) {
          setError("Unable to load your profile. Please refresh.");
        }
      } finally {
        if (active) {
          setProfileLoaded(true);
        }
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [searchParams]);

  // Calculate image dimensions inside the square crop area.
  const getImageSize = () => {
    if (!imageDimensions) {
      return { width: 0, height: 0 };
    }

    const baseScale = Math.max(
      CROP_SIZE / imageDimensions.width,
      CROP_SIZE / imageDimensions.height
    );

    return {
      width: imageDimensions.width * baseScale * zoom,
      height: imageDimensions.height * baseScale * zoom,
    };
  };

  const imageSize = getImageSize();

  const imageLeft =
    (CROP_SIZE - imageSize.width) / 2 + cropOffset.x;

  const imageTop =
    (CROP_SIZE - imageSize.height) / 2 + cropOffset.y;

  function clampOffset(x, y, currentZoom = zoom) {
    if (!imageDimensions) {
      return { x: 0, y: 0 };
    }

    const baseScale = Math.max(
      CROP_SIZE / imageDimensions.width,
      CROP_SIZE / imageDimensions.height
    );

    const width = imageDimensions.width * baseScale * currentZoom;
    const height = imageDimensions.height * baseScale * currentZoom;

    const maxX = Math.max(0, (width - CROP_SIZE) / 2);
    const maxY = Math.max(0, (height - CROP_SIZE) / 2);

    return {
      x: Math.min(maxX, Math.max(-maxX, x)),
      y: Math.min(maxY, Math.max(-maxY, y)),
    };
  }

  function handlePhotoChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const image = new window.Image();

      image.onload = () => {
        setSelectedImage(reader.result);

        setImageDimensions({
          width: image.naturalWidth,
          height: image.naturalHeight,
        });

        setCropOffset({ x: 0, y: 0 });
        setZoom(1);
        setError("");
      };

      image.onerror = () => {
        setError("Unable to load this image. Please try another one.");
      };

      image.src = reader.result;
    };

    reader.readAsDataURL(file);
    event.target.value = "";
  }

  function handlePointerDown(event) {
    if (!imageDimensions) return;

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);

    dragRef.current = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      offsetX: cropOffset.x,
      offsetY: cropOffset.y,
    };

    setDragging(true);
  }

  function handlePointerMove(event) {
    if (!dragRef.current) return;

    const deltaX = event.clientX - dragRef.current.pointerX;
    const deltaY = event.clientY - dragRef.current.pointerY;

    const nextOffset = clampOffset(
      dragRef.current.offsetX + deltaX,
      dragRef.current.offsetY + deltaY
    );

    setCropOffset(nextOffset);
  }

  function handlePointerUp() {
    dragRef.current = null;
    setDragging(false);
  }

  function handleZoomChange(value) {
    const nextZoom = Number(value);

    setZoom(nextZoom);

    setCropOffset((current) =>
      clampOffset(current.x, current.y, nextZoom)
    );
  }

  function handleCancelCrop() {
    setSelectedImage("");
    setImageDimensions(null);
    setCropOffset({ x: 0, y: 0 });
    setZoom(1);
  }

  function handleSaveCrop() {
    const image = cropImageRef.current;

    if (!image || !imageDimensions) {
      setError("Please select an image first.");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = OUTPUT_SIZE;
    canvas.height = OUTPUT_SIZE;

    const context = canvas.getContext("2d");

    if (!context) {
      setError("Unable to crop this image.");
      return;
    }

    const baseScale = Math.max(
      CROP_SIZE / imageDimensions.width,
      CROP_SIZE / imageDimensions.height
    );

    const displayScale = baseScale * zoom;

    const sourceX = Math.max(0, -imageLeft / displayScale);
    const sourceY = Math.max(0, -imageTop / displayScale);

    const sourceSize = CROP_SIZE / displayScale;

    context.drawImage(
      image,
      sourceX,
      sourceY,
      sourceSize,
      sourceSize,
      0,
      0,
      OUTPUT_SIZE,
      OUTPUT_SIZE
    );

    const croppedPhoto = canvas.toDataURL("image/jpeg", 0.88);

    setPhoto(croppedPhoto);
    handleCancelCrop();
    setError("");
  }

  function handleUsernameChange(value) {
    const cleaned = value
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, "");

    setUsername(cleaned);
    setError("");
  }

  // Save profile to MongoDB.
  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const cleanFirstName = firstName.trim();
    const cleanLastName = lastName.trim();
    const cleanUsername = username.trim().toLowerCase();

    if (!cleanFirstName || !cleanLastName) {
      setError("Please enter your first and last name.");
      return;
    }

    if (!/^[a-z0-9_]{3,20}$/.test(cleanUsername)) {
      setError(
        "Username must be 3–20 characters using letters, numbers or underscores."
      );
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          firstName: cleanFirstName,
          lastName: cleanLastName,
          username: cleanUsername,
          profilePhoto: photo,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to save your profile.");
        return;
      }

      const profile = {
        ...data.user,
        photo: data.user.profilePhoto || "",
        completed: true,
      };

      localStorage.setItem(
        "creator-profile",
        JSON.stringify(profile)
      );

      localStorage.removeItem("creator-profile-draft");

      window.dispatchEvent(
        new Event("creator-profile-updated")
      );

      router.replace("/setup/website");
      router.refresh();
    } catch (err) {
      console.error("Profile save error:", err);
      setError("Unable to save your profile. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-[#fafafa] px-4 py-10">
      {/* BRAND */}
      <div className="absolute left-6 top-6 flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#19191e] text-white">
          <Sparkles size={17} />
        </span>

        <span className="text-[15px] font-semibold text-[#19191e]">
          Creators.app
        </span>
      </div>

      {/* PROFILE FORM */}
      <section className="w-full max-w-[390px] rounded-[20px] border border-[#e8e8ea] bg-white px-7 py-8 shadow-[0_12px_45px_rgba(0,0,0,0.06)] sm:px-9">
        <div className="text-center">
          <h1 className="text-[21px] font-semibold text-[#25252b]">
            Complete your profile
          </h1>

          <p className="mt-2 text-[12px] text-[#85858d]">
            This is how fans will see you.
          </p>

          {/* PROFILE PHOTO */}
          <div className="mt-6 flex justify-center">
            <div className="relative h-[76px] w-[76px]">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[#eeeeef] transition hover:opacity-90"
                aria-label="Upload profile photo"
              >
                {photo ? (
                  <img
                    src={photo}
                    alt="Profile"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserRound
                    size={35}
                    className="text-[#85858d]"
                  />
                )}
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute -bottom-0.5 -right-0.5 z-20 flex h-7 w-7 items-center justify-center rounded-full border-[2px] border-white bg-[#19191e] text-white shadow-sm transition hover:bg-black"
                aria-label="Change profile photo"
              >
                <Camera size={13} />
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handlePhotoChange}
              className="hidden"
            />
          </div>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-2 text-[11px] text-[#85858d] hover:text-[#19191e]"
          >
            {photo ? "Replace Photo" : "Add a profile photo (optional)"}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          {/* NAME FIELDS */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-2 block text-[11px] font-medium text-[#55555c]">
                First name
              </label>

              <input
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="First name"
                maxLength={40}
                required
                className="h-[43px] w-full rounded-lg border border-[#dedee2] px-3 text-[12px] outline-none focus:border-[#77777f]"
              />
            </div>

            <div>
              <label className="mb-2 block text-[11px] font-medium text-[#55555c]">
                Last name
              </label>

              <input
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Last name"
                maxLength={40}
                required
                className="h-[43px] w-full rounded-lg border border-[#dedee2] px-3 text-[12px] outline-none focus:border-[#77777f]"
              />
            </div>
          </div>

          {/* USERNAME */}
          <div>
            <label className="mb-2 block text-[11px] font-medium text-[#55555c]">
              Username
            </label>

            <input
              value={username}
              onChange={(e) => handleUsernameChange(e.target.value)}
              placeholder="Choose a username"
              maxLength={20}
              required
              className="h-[45px] w-full rounded-lg border border-[#dedee2] px-3 text-[12px] outline-none focus:border-[#77777f]"
            />

            <p className="mt-2 text-center text-[10px] text-[#85858d]">
              creators.app/{username || "username"}
            </p>
          </div>

          {error && (
            <p role="alert" className="text-[11px] text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !profileLoaded}
            className="flex h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#19191e] text-[12px] font-semibold text-white transition hover:bg-black disabled:opacity-50"
          >
            {loading
              ? "Saving profile..."
              : !profileLoaded
                ? "Loading profile..."
                : "Continue"}

            {!loading && profileLoaded && <ArrowRight size={15} />}
          </button>
        </form>
      </section>

      {/* CROP PHOTO MODAL */}
      {selectedImage && imageDimensions && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 px-4 py-6 backdrop-blur-[5px]">
          <div className="relative w-full max-w-[390px] rounded-[22px] bg-white px-6 py-7 shadow-[0_20px_70px_rgba(0,0,0,0.18)] sm:px-7">
            <div className="text-center">
              <button
                type="button"
                onClick={handleCancelCrop}
                className="absolute right-4 top-4 rounded-full p-2 text-[#77777f] transition hover:bg-[#f3f3f4]"
                aria-label="Close crop window"
              >
                <X size={18} />
              </button>

              <h2 className="text-[19px] font-semibold text-[#292930]">
                Crop your photo
              </h2>

              <p className="mx-auto mt-2 max-w-[260px] text-[11px] leading-5 text-[#85858d]">
                For best results, use a PNG or JPG image at least 300 × 300px.
              </p>
            </div>

            {/* IMAGE CROP AREA */}
            <div className="mt-6 flex justify-center">
              <div
                className="relative overflow-hidden rounded-[12px] bg-[#eeeeef] touch-none"
                style={{
                  width: CROP_SIZE,
                  height: CROP_SIZE,
                  maxWidth: "100%",
                  cursor: dragging ? "grabbing" : "grab",
                }}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
              >
                <img
                  ref={cropImageRef}
                  src={selectedImage}
                  alt="Crop preview"
                  draggable={false}
                  className="pointer-events-none absolute max-w-none select-none"
                  style={{
                    width: imageSize.width,
                    height: imageSize.height,
                    left: imageLeft,
                    top: imageTop,
                  }}
                />

                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div
                    className="h-[76%] w-[76%] rounded-full border-2 border-white"
                    style={{
                      boxShadow: "0 0 0 999px rgba(0,0,0,0.25)",
                    }}
                  />
                </div>
              </div>
            </div>

            {/* ZOOM CONTROL */}
            <div className="mt-6 flex items-center gap-3">
              <ImageIcon size={16} className="text-[#85858d]" />

              <input
                type="range"
                min="1"
                max="3"
                step="0.01"
                value={zoom}
                onChange={(event) =>
                  handleZoomChange(event.target.value)
                }
                className="h-1 flex-1 cursor-pointer accent-[#19191e]"
                aria-label="Zoom photo"
              />

              <ImageIcon size={20} className="text-[#85858d]" />
            </div>

            <p className="mt-2 text-center text-[10px] text-[#9999a0]">
              Drag to reposition · Slide to zoom
            </p>

            {/* MODAL ACTIONS */}
            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={handleCancelCrop}
                className="h-[45px] flex-1 rounded-lg text-[12px] font-medium text-[#55555c] transition hover:bg-[#f5f5f6]"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSaveCrop}
                className="h-[45px] flex-1 rounded-lg bg-[#19191e] text-[12px] font-semibold text-white transition hover:bg-black"
              >
                Save Photo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <p className="absolute bottom-5 text-center text-[10px] text-[#a0a0a7]">
        © {currentYear} Creators.app. All rights reserved.
      </p>
    </main>
  );
}

export const AVATAR_BUCKET = "avatars";
export const AVATAR_MAX_BYTES = 500_000;

export function avatarUrl(path: string | null) {
  return path
    ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${AVATAR_BUCKET}/${path}`
    : null;
}

/** The browser always sends a JPEG it drew itself; check the bytes, not the claimed type. */
export function isJpeg(bytes: Uint8Array) {
  return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

import { createHash } from "crypto";

export function getGravatarUrl(email: string, size = 200) {
  const hash = createHash("md5")
    .update(email.trim().toLowerCase())
    .digest("hex");

  return `https://www.gravatar.com/avatar/${hash}?s=${size}&d=404`;
}

export function getInitials(name?: string | null, email?: string | null) {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);

  if (parts.length > 0) {
    return parts
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("");
  }

  const first = (email ?? "").trim()[0];
  return first ? first.toUpperCase() : "?";
}

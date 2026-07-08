import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function shortenAddress(value = "") {
  if (!value) {
    return "Not connected";
  }
  return `${value.slice(0, 6)}...${value.slice(-4)}`;
}

export function formatTimestamp(value) {
  if (!value) {
    return "Pending";
  }
  return new Date(Number(value) * 1000 || value).toLocaleString();
}

export function roleLabel(role) {
  const normalized = Number(role);
  if (normalized === 1) return "Member";
  if (normalized === 2) return "Practitioner";
  if (normalized === 3) return "System Controller";
  return "Unassigned";
}


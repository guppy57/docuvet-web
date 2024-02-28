import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function isStartAfterEndTime(start: Date, end: Date) {
  if (start > end) {
    return false;
  } else if (start < end) {
    return true;
  } else {
    return false;
  }
}
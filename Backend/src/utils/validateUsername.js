import { RESERVED_USERNAMES } from "../constants/reservedUsernames.js";

export function validateUsername(rawUsername) {
  if (typeof rawUsername !== "string") {
    return { valid: false, error: "Username must be a string." };
  }

  const username = rawUsername.trim();

  if (username.length < 3 || username.length > 20) {
    return { valid: false, error: "Username must be between 3 and 20 characters." };
  }

  if (/[A-Z]/.test(username)) {
    return { valid: false, error: "Uppercase letters are not allowed in username." };
  }

  if (/^[._]/.test(username)) {
    return { valid: false, error: "Username cannot start with a dot (.) or underscore (_)." };
  }

  if (/[^a-z0-9._]/.test(username)) {
    return {
      valid: false,
      error: "Only lowercase letters, numbers, dots (.), and underscores (_) are allowed.",
    };
  }

  if (RESERVED_USERNAMES.has(username)) {
    return { valid: false, error: "This username is reserved. Please choose another." };
  }

  return { valid: true, username };
}

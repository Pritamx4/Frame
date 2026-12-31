export const getUsernameError = (value) => {
  if (!value) return "";
  if (/[A-Z]/.test(value)) return "Uppercase letters are not allowed.";
  if (/^[._]/.test(value)) return "Username cannot start with a dot (.) or underscore (_).";
  if (/[^a-z0-9._]/.test(value)) {
    return "Only lowercase letters, numbers, dots (.), and underscores (_) are allowed.";
  }
  return "";
};

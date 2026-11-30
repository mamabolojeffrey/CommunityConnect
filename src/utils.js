export const categories = [
  "Pothole",
  "Water leak",
  "Broken streetlight",
  "Illegal dumping",
  "Damaged infrastructure",
  "Other"
];

export const statuses = ["Submitted", "Under review", "In progress", "Resolved"];

export function formatDate(value) {
  if (!value) return "Date unavailable";
  const date = value.toDate ? value.toDate() : new Date(value);
  return date.toLocaleDateString("en-ZA", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

export function friendlyError(error) {
  const messages = {
    "auth/email-already-in-use": "An account with this email already exists.",
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/weak-password": "Please use a stronger password (at least 6 characters).",
    "auth/invalid-credential": "Email or password is incorrect.",
    "auth/user-not-found": "No account was found with this email.",
    "auth/wrong-password": "Email or password is incorrect."
  };
  return messages[error.code] || error.message || "Something went wrong. Please try again.";
}

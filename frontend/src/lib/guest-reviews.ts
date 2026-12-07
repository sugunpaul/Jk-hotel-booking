// Guest reviews shown in the home page's "Guest ratings" scroller.
//
// Only add REAL reviews, copied word for word from a public source (Justdial, Google),
// with the reviewer's display name as shown there. Never write or edit review text.
//
// Example entry:
//   { name: "R. Kumar", rating: 5, date: "Nov 2026", source: "Justdial",
//     text: "Paste the review exactly as written." },

export type GuestReview = {
  name: string;
  rating: 1 | 2 | 3 | 4 | 5;
  date: string;
  source: "Justdial" | "Google";
  text: string;
};

export const guestReviews: GuestReview[] = [];

export const LISTING_RATING = {
  score: 4.4,
  count: 7,
  source: "Justdial",
  url: "https://www.justdial.com/Chirala/JK-Residency-Opp-Street-To-Hdfc-Bank-Hyerpet/99",
} as const;

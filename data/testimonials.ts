export type Testimonial = {
  quote: string;
  name: string;
  role: string;
  avatar: string;
  rating: number;
  /**
   * Placeholder entries are sample copy, not real client feedback.
   * Set to false only once you have written permission to publish the quote.
   */
  placeholder: boolean;
};

/**
 * ⚠️ PLACEHOLDER CONTENT — these are demo quotes, not real testimonials.
 * Replace each entry with a genuine quote and set `placeholder: false`.
 * While any entry is still marked `placeholder`, the section renders a
 * visible "sample content" notice and each card carries a Sample badge,
 * so nothing here is ever presented as real client feedback.
 */
export const testimonials: Testimonial[] = [
  {
    quote:
      'Parth is an exceptional developer who delivers high-quality work on time. His problem-solving skills and attention to detail are outstanding.',
    name: 'Kishan Shah',
    role: 'Founder, TechStart',
    avatar: '/avatars/avatar-1.svg',
    rating: 5,
    placeholder: true,
  },
  {
    quote:
      'Working with Parth was a great experience. He understood requirements perfectly and built a fantastic solution for our business.',
    name: 'Priya Patel',
    role: 'CEO, Business Solutions',
    avatar: '/avatars/avatar-2.svg',
    rating: 5,
    placeholder: true,
  },
  {
    quote:
      "Parth's technical skills are impressive. He is dedicated, hardworking and always ready to learn new technologies.",
    name: 'Meet Joshi',
    role: 'CTO, InnovateHub',
    avatar: '/avatars/avatar-3.svg',
    rating: 5,
    placeholder: true,
  },
];

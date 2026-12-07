import { CalendarCheck, CalendarX, IdCard, RotateCcw } from "lucide-react";

// Check-in/out times and the cancellation terms are placeholders until the hotel confirms them.
const POLICIES = [
  { icon: CalendarCheck, title: "Check-in", text: "From [time to be confirmed by the hotel]." },
  { icon: CalendarX, title: "Check-out", text: "By [time to be confirmed by the hotel]." },
  { icon: RotateCcw, title: "Cancellation", text: "No payment is taken online. Cancellation terms are shared when the hotel confirms your booking." },
  { icon: IdCard, title: "ID proof", text: "A valid government photo ID is required for every adult guest at check-in." },
];

export function BookingPolicies({ className = "" }: { className?: string }) {
  return (
    <section className={`policy-block ${className}`} aria-labelledby="policies-title">
      <p className="eyebrow dark-eyebrow"><span /> GOOD TO KNOW</p>
      <h2 id="policies-title">Hotel policies</h2>
      <ul>
        {POLICIES.map(({ icon: Icon, title, text }) => (
          <li key={title}>
            <span className="policy-icon" aria-hidden="true"><Icon /></span>
            <div><strong>{title}</strong><p>{text}</p></div>
          </li>
        ))}
      </ul>
    </section>
  );
}

import EventCard from "./EventCard.jsx";

export default function EventList({ items }) {
  return (
    <div className="space-y-4">
      {items.map((it, i) => (
        <EventCard key={i} item={it} />
      ))}
    </div>
  );
}

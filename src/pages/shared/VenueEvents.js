import { useEffect, useState } from "react";
import { FaCalendarTimes, FaExclamationTriangle } from "react-icons/fa";
import { getVenueEvents } from "../../services/venueEventService";
import "./VenueEvents.css";

export default function VenueEvents() {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      const data = await getVenueEvents();
      setEvents(data);
    } catch (error) {
      alert("Failed to load venue events");
      console.error(error);
    }
  };

  return (
    <div className="shared-events-page">
      <div className="shared-events-title">
        <FaCalendarTimes />
        <div>
          <h1>Special Venue Events</h1>
          <p>
            View venues that are temporarily occupied by special events.
            Sessions in these venues at the listed times may not proceed.
          </p>
        </div>
      </div>

      <section className="shared-events-card">
        <h2>Currently Posted Events</h2>

        {events.length === 0 ? (
          <p className="empty-events">No special venue events posted.</p>
        ) : (
          events.map((event) => (
            <div className="shared-event-item" key={event.id}>
              <FaExclamationTriangle className="shared-warning" />

              <div>
                <h3>{event.title}</h3>
                <span>Venue Occupied</span>

                <p className="shared-meta">
                  <strong>{event.venue}</strong> · {event.day} · {event.time} ·{" "}
                  {event.date}
                </p>

                <p className="shared-desc">{event.description}</p>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
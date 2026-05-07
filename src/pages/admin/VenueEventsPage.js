import { useEffect, useState } from "react";
import {
  FaCalendarTimes,
  FaExclamationTriangle,
  FaTrashAlt,
} from "react-icons/fa";
import {
  getVenueEvents,
  createVenueEvent,
  deleteVenueEventById,
} from "../../services/venueEventService";
import "./VenueEventsPage.css";

export default function VenueEventsPage() {
  const [events, setEvents] = useState([]);

  const [form, setForm] = useState({
    venue: "",
    date: "",
    day: "Monday",
    time: "",
    title: "",
    description: "",
  });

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

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const postEvent = async (e) => {
    e.preventDefault();

    if (!form.venue || !form.day || !form.time || !form.title || !form.description) {
      alert("Please fill all required fields.");
      return;
    }

    try {
      const savedEvent = await createVenueEvent(form);
      setEvents((prev) => [savedEvent, ...prev]);

      setForm({
        venue: "",
        date: "",
        day: "Monday",
        time: "",
        title: "",
        description: "",
      });
    } catch (error) {
      alert("Failed to post event");
      console.error(error);
    }
  };

  const deleteEvent = async (id) => {
    try {
      await deleteVenueEventById(id);
      setEvents((prev) => prev.filter((event) => event.id !== id));
    } catch (error) {
      alert("Failed to delete event");
      console.error(error);
    }
  };

  return (
    <div className="venue-events-page">
      <div className="venue-events-title">
        <FaCalendarTimes />
        <div>
          <h1>Special Venue Events</h1>
          <p>
            Mark venues as occupied for one-off events. Students and lecturers
            will see warnings on affected sessions.
          </p>
        </div>
      </div>

      <section className="event-panel">
        <h2>Post a Special Event</h2>

        <form onSubmit={postEvent}>
          <div className="event-form-grid">
            <div className="form-control">
              <label>Venue</label>
              <input
                name="venue"
                value={form.venue}
                onChange={handleChange}
                placeholder="Enter venue e.g. Room 101"
              />
            </div>

            <div className="form-control">
              <label>Date optional</label>
              <input
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
              />
            </div>

            <div className="form-control">
              <label>Day</label>
              <select name="day" value={form.day} onChange={handleChange}>
                <option>Monday</option>
                <option>Tuesday</option>
                <option>Wednesday</option>
                <option>Thursday</option>
                <option>Friday</option>
              </select>
            </div>

            <div className="form-control">
              <label>Time Slot</label>
              <input
                name="time"
                value={form.time}
                onChange={handleChange}
                placeholder="Enter time e.g. 14:00 - 16:00"
              />
            </div>
          </div>

          <div className="form-control full-width">
            <label>Event Title</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Senate Meeting"
            />
          </div>

          <div className="form-control full-width">
            <label>Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Brief details about the event"
            />
          </div>

          <button className="post-event-btn" type="submit">
            Post Event
          </button>
        </form>
      </section>

      <section className="event-panel posted-panel">
        <h2>Currently Posted Events</h2>

        {events.length === 0 ? (
          <p className="empty-events">No special venue events posted.</p>
        ) : (
          events.map((event) => (
            <div className="posted-event" key={event.id}>
              <FaExclamationTriangle className="warning-icon" />

              <div className="posted-content">
                <div className="posted-heading">
                  <h3>{event.title}</h3>
                  <span>Venue Occupied</span>
                </div>

                <p className="posted-meta">
                  <strong>{event.venue}</strong> · {event.day} · {event.time} ·{" "}
                  {event.date || "No date specified"}
                </p>

                <p className="posted-description">{event.description}</p>
              </div>

              <button
                className="event-delete-btn"
                onClick={() => deleteEvent(event.id)}
              >
                <FaTrashAlt />
              </button>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
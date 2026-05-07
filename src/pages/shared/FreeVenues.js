import { useState } from "react";
import { FaBuilding } from "react-icons/fa";
import { getFreeVenues } from "../../services/venueService";
import { useToast } from "../../context/ToastContext";
import PageHeader from "../../components/ui/PageHeader";
import Button from "../../components/ui/Button";
import LoadingState from "../../components/ui/LoadingState";
import EmptyState from "../../components/ui/EmptyState";
import "./FreeVenues.css";

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

function todayDate() {
  return new Date().toISOString().split("T")[0];
}

export default function FreeVenues() {
  const { showToast } = useToast();

  const [day, setDay] = useState("Monday");
  const [time, setTime] = useState("10:00 - 12:00");
  const [date, setDate] = useState(todayDate());
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const searchFreeVenues = async () => {
    if (!day || !time || !date) {
      showToast("Please select day, time, and date", "warning");
      return;
    }

    try {
      setLoading(true);
      setSearched(true);

      const data = await getFreeVenues(day, time, date);
      setVenues(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
      setVenues([]);
      showToast(error.message || "Failed to load free venues", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="free-venues-page">
      <PageHeader
        title="Free Venues"
        subtitle="Search available venues by date, day, and time. Cancelled or rescheduled sessions release their venues for the selected date."
      />

      <div className="free-venue-search page-card">
        <div className="form-group">
          <label>Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Day</label>
          <select value={day} onChange={(e) => setDay(e.target.value)}>
            {days.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Time</label>
          <input
            value={time}
            onChange={(e) => setTime(e.target.value)}
            placeholder="e.g. 10:00 - 12:00"
          />
        </div>

        <Button onClick={searchFreeVenues}>
          Search Free Venues
        </Button>
      </div>

      {loading ? (
        <LoadingState text="Checking venue availability..." />
      ) : !searched ? (
        <EmptyState
          title="Search for free venues"
          message="Select date, day, and time to see available venues."
        />
      ) : venues.length === 0 ? (
        <EmptyState
          title="No free venues found"
          message={`No venue is free on ${day}, ${date}, at ${time}.`}
        />
      ) : (
        <div className="free-venue-grid">
          {venues.map((venue) => (
            <div className="free-venue-card page-card" key={venue.id}>
              <div className="venue-icon">
                <FaBuilding />
              </div>

              <div>
                <h3>{venue.name}</h3>
                <p>{venue.type || "Venue"}</p>
                <p>Capacity: {venue.capacity || "Not specified"}</p>
                <span>Available</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
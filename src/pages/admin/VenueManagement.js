import { useEffect, useState } from "react";
import { FaBuilding, FaPlus, FaTrashAlt, FaTimes } from "react-icons/fa";
import {
  getVenues,
  createVenue,
  updateVenueStatus,
  deleteVenueById,
} from "../../services/venueService";
import "./VenueManagement.css";

export default function VenueManagement() {
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    name: "",
    capacity: "",
    type: "Lecture Hall",
  });

  useEffect(() => {
    loadVenues();
  }, []);

  const loadVenues = async () => {
    try {
      const data = await getVenues();
      setVenues(data);
    } catch (error) {
      alert("Failed to load venues");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const changeStatus = async (id) => {
    try {
      const updatedVenue = await updateVenueStatus(id);

      setVenues((prev) =>
        prev.map((venue) => (venue.id === id ? updatedVenue : venue))
      );
    } catch (error) {
      alert("Failed to update venue status");
      console.error(error);
    }
  };

  const deleteVenue = async (id) => {
    try {
      await deleteVenueById(id);
      setVenues((prev) => prev.filter((venue) => venue.id !== id));
    } catch (error) {
      alert("Failed to delete venue");
      console.error(error);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const addVenue = async (e) => {
    e.preventDefault();

    if (!form.name || !form.capacity || !form.type) {
      alert("Please fill all fields");
      return;
    }

    try {
      const savedVenue = await createVenue({
        name: form.name,
        capacity: Number(form.capacity),
        type: form.type,
        status: "Available",
      });

      setVenues((prev) => [savedVenue, ...prev]);

      setForm({
        name: "",
        capacity: "",
        type: "Lecture Hall",
      });

      setShowModal(false);
    } catch (error) {
      alert("Failed to add venue");
      console.error(error);
    }
  };

  return (
    <div className="venue-page">
      <div className="venue-header">
        <h1>Venue Management</h1>

        <button className="add-venue-btn" onClick={() => setShowModal(true)}>
          <FaPlus />
          <span>Add Venue</span>
        </button>
      </div>

      {loading ? (
        <p>Loading venues...</p>
      ) : (
        <div className="venue-grid">
          {venues.map((venue) => (
            <div className="venue-card" key={venue.id}>
              <div className="venue-card-top">
                <div className="venue-icon">
                  <FaBuilding />
                </div>

                <div>
                  <h2>{venue.name}</h2>
                  <p>{venue.type}</p>
                </div>

                <button
                  className="delete-venue-btn"
                  onClick={() => deleteVenue(venue.id)}
                >
                  <FaTrashAlt />
                </button>
              </div>

              <div className="venue-card-bottom">
                <p>Capacity: {venue.capacity}</p>

                <button
                  className={`venue-status ${venue.status
                    .toLowerCase()
                    .replaceAll(" ", "-")}`}
                  onClick={() => changeStatus(venue.id)}
                >
                  {venue.status}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="venue-modal-backdrop">
          <form className="venue-modal" onSubmit={addVenue}>
            <div className="venue-modal-header">
              <h2>Add New Venue</h2>

              <button
                type="button"
                className="close-venue-modal"
                onClick={() => setShowModal(false)}
              >
                <FaTimes />
              </button>
            </div>

            <label>Venue Name</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Room 401"
              autoFocus
            />

            <label>Capacity</label>
            <input
              name="capacity"
              type="number"
              min="1"
              value={form.capacity}
              onChange={handleChange}
              placeholder="e.g. 50"
            />

            <label>Type</label>
            <select name="type" value={form.type} onChange={handleChange}>
              <option>Lecture Hall</option>
              <option>Computer Lab</option>
              <option>Auditorium</option>
              <option>Seminar Room</option>
            </select>

            <div className="venue-modal-actions">
              <button
                type="button"
                className="cancel-venue-btn"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>

              <button type="submit" className="save-venue-btn">
                Add Venue
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
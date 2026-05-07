import { createContext, useContext, useEffect, useState } from "react";

const VenueContext = createContext();

export const VenueProvider = ({ children }) => {
  const [events, setEvents] = useState([]);

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("venueEvents");
    if (saved) setEvents(JSON.parse(saved));
  }, []);

  // Persist
  useEffect(() => {
    localStorage.setItem("venueEvents", JSON.stringify(events));
  }, [events]);

  // ADD EVENT
  const addEvent = (event) => {
    const newEvent = { id: Date.now(), ...event };
    setEvents((prev) => [...prev, newEvent]);
  };

  // DELETE EVENT
  const deleteEvent = (id) => {
    setEvents((prev) => prev.filter((e) => e.id !== id));
  };

  return (
    <VenueContext.Provider value={{ events, addEvent, deleteEvent }}>
      {children}
    </VenueContext.Provider>
  );
};

export const useVenue = () => useContext(VenueContext);
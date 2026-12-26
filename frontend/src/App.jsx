import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [isRegister, setIsRegister] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [user, setUser] = useState(null);

  const [events, setEvents] = useState([]);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [editId, setEditId] = useState(null);

  const fetchEvents = async () => {
    try {
      const res = await fetch("http://localhost:5000/events");
      const data = await res.json();
      setEvents(data);
    } catch (error) {
      console.log("Failed to fetch events");
    }
  };

  useEffect(() => {
    if (user) fetchEvents();
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("Please wait...");
    try {
      const url = isRegister
        ? "http://localhost:5000/register"
        : "http://localhost:5000/login";

      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, password })
      });

      const data = await response.json();
      setMessage(data.message);

      if (response.ok) {
        setFullName("");
        setEmail("");
        setPassword("");
        if (isRegister) {
          setIsRegister(false);
        } else {
          setUser(data.user);
        }
      }
    } catch (error) {
      setMessage("Server connection failed!");
    }
  };

  const handleEventSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await fetch(`http://localhost:5000/events/${editId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, date, location, description })
        });
      } else {
        await fetch("http://localhost:5000/events", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, date, location, description })
        });
      }
      setTitle(""); setDate(""); setLocation(""); setDescription("");
      setEditId(null);
      fetchEvents();
    } catch (error) {
      alert("Failed to save event");
    }
  };

  const handleEdit = (ev) => {
    setEditId(ev._id);
    setTitle(ev.title);
    setDate(ev.date);
    setLocation(ev.location);
    setDescription(ev.description);
  };

  const handleDelete = async (id) => {
    await fetch(`http://localhost:5000/events/${id}`, { method: "DELETE" });
    fetchEvents();
  };

  if (user) {
    return (
      <div style={{ padding: "30px", maxWidth: "800px", margin: "auto" }}>
        <h1>Welcome, {user.fullName}!</h1>
        <button onClick={() => setUser(null)}>Logout</button>

        <h2 style={{ marginTop: "30px" }}>{editId ? "Edit Event" : "Add Event"}</h2>
        <form onSubmit={handleEventSubmit} style={{ display: "flex", flexDirection: "column", gap: "10px", maxWidth: "400px" }}>
          <input placeholder="Event Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          <input placeholder="Location" value={location} onChange={(e) => setLocation(e.target.value)} required />
          <input placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} required />
          <button type="submit">{editId ? "Update Event" : "Add Event"}</button>
          {editId && <button type="button" onClick={() => { setEditId(null); setTitle(""); setDate(""); setLocation(""); setDescription(""); }}>Cancel</button>}
        </form>

        <h2 style={{ marginTop: "30px" }}>My Events</h2>
        {events.length === 0 ? <p>No events yet. Add one above!</p> : events.map((ev) => (
          <div key={ev._id} style={{ border: "1px solid #ccc", padding: "15px", marginBottom: "10px", borderRadius: "8px" }}>
            <h3>{ev.title}</h3>
            <p><b>Date:</b> {ev.date} | <b>Location:</b> {ev.location}</p>
            <p>{ev.description}</p>
            <button onClick={() => handleEdit(ev)}>Edit</button>{" "}
            <button onClick={() => handleDelete(ev._id)}>Delete</button>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="login-container">
      <div className="login-box">
        <h1>Event Management</h1>
        <h2>{isRegister ? "Register" : "Login"}</h2>
        <form onSubmit={handleSubmit}>
          {isRegister && (
            <input type="text" placeholder="Enter Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
          )}
          <input type="email" placeholder="Enter Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input type="password" placeholder="Enter Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <button type="submit">{isRegister ? "Register" : "Login"}</button>
        </form>
        {message && <p>{message}</p>}
        <p>
          {isRegister ? "Already have an account? " : "Don't have an account? "}
          <span onClick={() => { setIsRegister(!isRegister); setMessage(""); }} style={{ color: "blue", cursor: "pointer", fontWeight: "bold" }}>
            {isRegister ? "Login" : "Register"}
          </span>
        </p>
      </div>
    </div>
  );
}

export default App;
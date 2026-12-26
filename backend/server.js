    // Event Schema
    const eventSchema = new mongoose.Schema({
      title: { type: String, required: true },
      date: { type: String, required: true },
      location: { type: String, required: true },
      description: { type: String, required: true }
    });

    const Event = mongoose.model("Event", eventSchema);

    // Add Event - POST
    app.post("/events", async (req, res) => {
      try {
        const { title, date, location, description } = req.body;
        if (!title || !date || !location || !description) {
          return res.status(400).json({ message: "All fields are required" });
        }
        const newEvent = new Event({ title, date, location, description });
        await newEvent.save();
        res.status(201).json({ message: "Event added successfully!", event: newEvent });
      } catch (error) {
        res.status(500).json({ message: "Failed to add event" });
      }
    });

    // View Events - GET
    app.get("/events", async (req, res) => {
      try {
        const events = await Event.find();
        res.json(events);
      } catch (error) {
        res.status(500).json({ message: "Failed to fetch events" });
      }
    });

    // Edit Event - PUT
    app.put("/events/:id", async (req, res) => {
      try {
        const updated = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json({ message: "Event updated successfully!", event: updated });
      } catch (error) {
        res.status(500).json({ message: "Failed to update event" });
      }
    });

    // Delete Event - DELETE
    app.delete("/events/:id", async (req, res) => {
      try {
        await Event.findByIdAndDelete(req.params.id);
        res.json({ message: "Event deleted successfully!" });
      } catch (error) {
        res.status(500).json({ message: "Failed to delete event" });
      }
    });
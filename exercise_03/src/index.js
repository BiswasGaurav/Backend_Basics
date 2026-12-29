import express from 'express'

const app = express();
const PORT = 3000;
app.use(express.json())

let events = [    
    { id: 1, title: "JS Meetup", city: "Kolkata", capacity: 50, booked: 30 },
    { id: 2, title: "Music Night", city: "Delhi", capacity: 200, booked: 0 },
    { id: 3, title: "Startup Talk", city: "Kolkata", capacity: 80, booked: 80 }
]
let nextId = 4;

app.get('/events', (req, res) => {
    res.status(200).json(events);
})

// Runs before every /events/:id route: checks the ID and finds the event
const findEvent = (req, res, next) => {
    const id = Number(req.params.id);
    if(!Number.isInteger(id) || id < 1) {
        return res.status(400).json({error: "Invalid event ID"});
    }
    req.event = events.find((i) => i.id === id);
    if(!req.event) {
        return res.status(404).json({error: "Event not found"});
    }
    next();
}

// Returns a list of problems, which is empty when everything is valid
const validate = (title, city, capacity) => {
    const errors = [];
    if(typeof title !== "string" || title.trim().length < 3 || title.trim().length > 100) {
        errors.push("title must be 3 to 100 characters");
    }
    if(typeof city !== "string" || city.trim() === "") {
        errors.push("city is required");
    }
    if(!Number.isInteger(capacity) || capacity < 1 || capacity > 100000) {
        errors.push("capacity must be an integer from 1 to 100000");
    }
    return errors;
}

app.get('/events/:id', findEvent, (req, res) => {
    res.status(200).json(req.event);
})

app.post('/events', (req, res) => {
    const { title, city, capacity } = req.body ?? {};
    const errors = validate(title, city, capacity);
    if(errors.length > 0) {
        return res.status(400).json({errors});
    }
    const event = {id: nextId++, title: title.trim(), city: city.trim(), capacity: capacity, booked: 0};
    events.push(event);
    res.status(201).location(`/events/${event.id}`).json(event);
})

app.patch('/events/:id', findEvent, (req, res) => {
    const event = req.event;
    const body = req.body ?? {};
    if(body.title === undefined && body.city === undefined && body.capacity === undefined) {
        return res.status(400).json({error: "No fields to update"});
    }
    // A field that wasn't sent keeps its current value
    const { title = event.title, city = event.city, capacity = event.capacity } = body;
    const errors = validate(title, city, capacity);
    if(errors.length > 0) {
        return res.status(400).json({errors});
    }
    if(capacity < event.booked) {
        return res.status(409).json({error: "Capacity cannot be less than booked seats"});
    }
    event.title = title.trim();
    event.city = city.trim();
    event.capacity = capacity;
    res.status(200).json(event);
})

app.delete('/events/:id', findEvent, (req, res) => {
    if(req.event.booked > 0) {
        return res.status(409).json({error: "Event has bookings"});
    }
    events.splice(events.indexOf(req.event), 1);
    res.status(204).end();
})

app.listen(PORT, (err) => {
    if(err) {
        console.log(err);
    }
})
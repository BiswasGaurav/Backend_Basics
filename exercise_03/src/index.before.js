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

app.get('/events/:id', (req, res) => {
    const id = Number(req.params.id);
    const event = events.find((i) => id === i.id);
    const event_index = events.findIndex((i) => i.id === id);
    if(!Number.isInteger(id) || id < 0) {
        return res.status(403).json({message: "The id is not valid"})
    }
    if(Number(event_index) === -1) {
        return res.status(404).json({message: "The event is not found."})
    }
    res.status(200).json(event);
})

app.post('/events', (req, res) => {
    const title = req.body?.title;
    const city = req.body?.city;
    const capacity = req.body?.capacity;
    const booked = req.body?.booked;
    if(typeof title !== "string" || title.trim() === "") {
        return res.status(403).json({message: "We need a title"});
    }
    if(typeof city !== "string" || city.trim() === "") {
        return res.status(403).json({message: "We need a city"});
    }
    if(typeof capacity !== "number" || Number(capacity) < 0 || Number(capacity) > 100000 || !Number.isInteger(Number(capacity))) {
        return res.status(403).json({message: "We need a capacity"});
    }
    if(typeof booked !== "number" || Number(booked) < 0 || Number(booked) > 100000 || !Number.isInteger(Number(booked))) {
        return res.status(403).json({message: "We need a booked number"});
    }
    const event = {id: nextId ++, title: title, city: city, capacity: capacity, booked: booked};
    events.push(event)
    res.status(200).json({message: "The event has been recorded."})
})

app.patch('/events/:id', (req, res) => {
    const id = Number(req.params.id);
    const title = req.body?.title;
    const city = req.body?.city;
    const capacity = req.body?.capacity;
    const booked = req.body?.booked;
    if(!Number.isInteger(id)) {
        return res.status(403).json({message: "Enter a valid id"});
    }
    const event = events.find((i) => i.id === id);
    const event_index = events.findIndex((i) => i.id === id)
    if(event_index === -1) {
        return res.status(403).json({message : "The event is not present."});
    }
    if(typeof title === 'string' && title.trim() !== "") {
        event.title = title
    }
    if(typeof city === 'string' && city.trim() !== "") {
        event.city = city
    }
    if(typeof capacity === 'number' && Number(capacity) > 0) {
        event.capacity = capacity
    }
    if(typeof booked === 'number' && Number(booked) > 0) {
        event.booked = booked
    }
    events.splice(event_index, 1);
    events.push(event)
    res.status(200).json({message: "The event details has been updated"});
})

app.delete('/events/:id', (req, res) => {
    const id = Number(req.params.id);
    if(!Number.isInteger(id)) {
        return res.status(403).json({message: "Enter a valid id."});
    }
    const event_index = events.findIndex((i) => i.id === id);
    if(Number(event_index) === -1) {
        return res.status(403).json({message: "The event is not found."})
    }
    events.splice(event_index, 1);
    res.status(200).json({message: "The event has been deleted."})
})

app.listen(PORT, (err) => {
    if(err) {
        console.log(err);
    }
})
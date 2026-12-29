import express from 'express'

const app = express();

app.use(express.json())

const events = [
    { id: 1, title: "JS Meetup", city: "Kolkata", capacity: 50 },
    { id: 2, title: "Music Night", city: "Delhi", capacity: 200 },
    { id: 3, title: "Startup Talk", city: "Kolkata", capacity: 80 },
    { id: 4, title: "Food Fest", city: "Mumbai", capacity: 500 }
]
let nextId = 5

app.get('/events', (req, res) => {
    const { city, minCapacity } = req.query

    // Only digits are allowed: rejects "abc", "-1", "1.5" and ""
    if (minCapacity !== undefined && !/^\d+$/.test(minCapacity)) {
        return res.status(400).json({ error: "minCapacity must be a non-negative integer" })
    }

    const result = []
    for (const event of events) {
        const cityMatches = city === undefined || event.city.toLowerCase() === String(city).toLowerCase()
        const capacityMatches = minCapacity === undefined || event.capacity >= Number(minCapacity)

        if (cityMatches && capacityMatches) {
            result.push(event)
        }
    }
    res.json(result)
})

app.post('/events', (req, res) => {
    // req.body is undefined when the client sends no JSON
    const { title, city, capacity } = req.body ?? {}
    const errors = []

    if (typeof title !== 'string' || title.trim().length < 3 || title.trim().length > 100) {
        errors.push("title must be 3 to 100 characters")
    }
    if (typeof city !== 'string' || city.trim() === '') {
        errors.push("city is required")
    }
    if (!Number.isInteger(capacity) || capacity < 1 || capacity > 100000) {
        errors.push("capacity must be an integer from 1 to 100000")
    }
    if (errors.length > 0) {
        return res.status(400).json({ errors })
    }

    const event = { id: nextId++, title: title.trim(), city: city.trim(), capacity }
    events.push(event)
    res.status(201).location(`/events/${event.id}`).json(event)
})

app.listen(3000, (error) => {
    if (error) throw error
    console.log(`The app is listening on the port 3000`);
})

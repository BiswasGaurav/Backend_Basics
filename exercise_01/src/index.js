import express from 'express'

const app = express();
app.use(express.json())

const events = [
    { id: 1, title: "JS Meetup", city: "Kolkata", capacity: 50 },
    { id: 2, title: "Music Night", city: "Delhi", capacity: 200 },
    { id: 3, title: "Startup Talk", city: "Kolkata", capacity: 80 },
    { id: 4, title: "Food Fest", city: "Mumbai", capacity: 500 }
]

app.get('/events', (req, res) => {
    const { city, minCapacity } = req.query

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

})

app.listen(3000, (error) => {
    if (error) throw error
    console.log(`The app is listening on the port 3000`);
})

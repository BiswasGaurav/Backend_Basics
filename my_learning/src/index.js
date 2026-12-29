import express from "express"

const app = express();
const PORT = process.env.PORT || 3000

app.use(express.json())

const jokes = []
let nextId = 1

app.post('/jokes', (req, res) => {
    const joke = {
        id: nextId++,
        title: req.body.title,
        body: req.body.body,
        author: req.body.author
    }
    jokes.push(joke)
    res.status(201).json(joke)
})

app.get('/jokes', (req, res) => {
    res.json(jokes)
})

app.get('/jokes/:id', (req, res) => {
    const id = Number(req.params.id)
    const joke = jokes.find((j) => j.id === id)
    if (!joke) {
        return res.status(404).json({ error: "Joke not found" })
    }
    res.json(joke)
})

app.delete('/jokes/:id', (req, res) => {
    const id = Number(req.params.id)
    if (Number.isNaN(id)) {
        return res.status(400).json({ error: "Invalid joke ID" })
    }

    const index = jokes.findIndex((j) => j.id === id)
    if (index === -1) {
        return res.status(404).json({ error: "Joke not found" })
    }

    jokes.splice(index, 1)
    res.status(204).end()
})

app.listen(PORT, (error) => {
    if (error) throw error
    console.log(`The app is running here http://localhost:${PORT}`)
})

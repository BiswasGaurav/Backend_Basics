// Creates the app and connects the routers
import express from 'express'
import artistsRouter from './routes/artists.js'
import songsRouter from './routes/songs.js'

const app = express()

// Level 1 middleware: runs on every request
app.use((req, res, next) => {
    console.log(req.method, req.url)
    next()
})

// Any URL starting with /artists goes to artistsRouter, and the same for /songs
app.use('/artists', artistsRouter)
app.use('/songs', songsRouter)

// Only reached when nothing above sent a response
app.use((req, res) => {
    res.status(404).json({ error: "Route not found" })
})

export default app

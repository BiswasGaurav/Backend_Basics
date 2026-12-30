import { Router } from 'express'
import { songs } from '../data.js'

const router = Router()

// Level 2 middleware: runs on every route in this file, but not on /artists
router.use((req, res, next) => {
    console.log('  -> inside the songs router')
    next()
})

// GET /songs
router.get('/', (req, res) => {
    res.json(songs)
})

// GET /songs/latest
// Must be above "/:id", or Express would treat "latest" as an id
router.get('/latest', (req, res) => {
    res.json(songs.at(-1)) // .at(-1) is the last item
})

// GET /songs/1
router.get('/:id', (req, res) => {
    const song = songs.find((s) => s.id === Number(req.params.id))
    if (!song) {
        return res.status(404).json({ error: "Song not found" })
    }
    res.json(song)
})

export default router

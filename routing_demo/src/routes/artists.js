import { Router } from 'express'
import { artists, songs } from '../data.js' // ../ means "go up one folder"

const router = Router()

// Level 3 middleware: runs only on the routes that name it
const findArtist = (req, res, next) => {
    req.artist = artists.find((a) => a.id === Number(req.params.id))
    if (!req.artist) {
        return res.status(404).json({ error: "Artist not found" })
    }
    next()
}

// GET /artists  (app.js already added "/artists", so here it is just "/")
router.get('/', (req, res) => {
    res.json(artists)
})

// GET /artists/1
router.get('/:id', findArtist, (req, res) => {
    res.json(req.artist)
})

// GET /artists/1/songs
router.get('/:id/songs', findArtist, (req, res) => {
    const artistSongs = songs.filter((s) => s.artistId === req.artist.id)
    res.json(artistSongs)
})

export default router

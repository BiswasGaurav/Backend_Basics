import express from 'express'
import movieRoute from './routes/movies.js';
import reviewRoute from './routes/reviews.js';

const app = express();

app.use((req, res, next) => {
    console.log(req.method, req.url)
    next()
})

app.use('/movies', movieRoute)
app.use('/reviews', reviewRoute)

app.use((req, res) => {
    res.status(404).json({ error: "Route not found" })
})

export default app;
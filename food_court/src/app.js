import express from 'express'
import dishRoute from './routes/dishes.js';
import restaurantRoute from './routes/restaurants.js';

const app = express();
app.use(express.json());

// FIXED: was '/dishs', so every /dishes URL returned 404
app.use('/dishes', dishRoute);
app.use('/restaurants', restaurantRoute)

app.use((req, res) => {
    res.status(404).json({ error: "Route not found" })
})

export default app;
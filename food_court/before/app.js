import express from 'express'
import dishRoute from './routes/dishes.js';
import restaurantRoute from './routes/restaurants.js';

const app = express();
app.use(express.json());

app.use('/dishs', dishRoute);
app.use('/restaurants', restaurantRoute)

app.use((req, res) => {
    res.status(404).json({ error: "Route not found" })
})

export default app;
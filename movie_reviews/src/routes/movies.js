import { movies, reviews } from "../data.js";
import { Router } from "express";

const router = Router();

const findMovie = (req, res, next) => {
    const id = Number(req.params.id);
    const movie_index = movies.findIndex((i) => i.id === id);
    const movie = movies.find((i) => i.id === id);
    if(!Number.isInteger(id) || id < 1) {
        return res.status(400).json({error: "The id is invalid."})
    }
    if(movie_index === -1) {
        return res.status(404).json({error: "The movie is not found"});
    }
    req.movie = movie;
    req.movie_index = movie_index;
    next();
}

router.get('/', (req, res) => {
    res.status(200).json(movies)
})

router.get('/top', (req, res) => {
    const top_movies = movies.filter((i) => i.rating >= 8);
    top_movies.sort((a, b) => b.rating - a.rating);
    res.status(200).json(top_movies)
})

router.get('/:id', findMovie, (req, res) => {
    const movie = req.movie;
    res.status(200).json(movie);
})

router.get('/:id/reviews', findMovie, (req, res) => {
    const all_reviews = reviews.filter((i) => i.movieId === req.movie.id).map((i) => i.text);
    res.status(200).json(all_reviews);
})

export default router
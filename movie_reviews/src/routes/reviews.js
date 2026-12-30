import { movies, reviews } from "../data.js";
import { Router } from "express";

const router = Router();

const findReview = (req, res, next) => {
    const id = Number(req.params.id);
    if(!Number.isInteger(id) || id < 1) {
        return res.status(400).json({error: "The id is invalid"});
    }
    const review = reviews.find((i) => i.id === id);
    const review_index = reviews.findIndex((i) => i.id == id);

    if(review_index === -1) {
        return res.status(404).json({error: "The review is not found."})
    }
    req.review = review;
    req.review_index = review_index;
    next();
}

router.get('/', (req, res) => {
    res.status(200).json(reviews);
})

router.delete('/:id', findReview, (req, res) => {
    const review = req.review;
    const review_index = req.review_index;
    reviews.splice(review_index, 1);
    res.status(204).json({message: "The review is deleted"});
})

export default router;
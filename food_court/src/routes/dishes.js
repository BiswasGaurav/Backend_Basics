import { Router } from "express";
import { dishes } from "../data.js";

const router = Router();

const findDish = (req, res, next) => {
    const id = Number(req.params.id);
    if(!Number.isInteger(id) || id < 1) {
        // FIXED: errors use the "error" key and the question's exact text (was "message")
        return res.status(400).json({error: "Invalid ID"});
    }
    req.dish = dishes.find((i) => i.id === id);
    if(!req.dish) {
        return res.status(404).json({error: "Dish not found"});
    }
    next();
}

router.get('/', (req, res) => {
    res.status(200).json(dishes);
})

router.get('/cheapest', (req, res) => {
    // FIXED: was "const newDishList = dishes", which is the same array, so sort() reordered the real list.
    // [...dishes] makes a copy.
    const sortedDishes = [...dishes].sort((a, b) => a.price - b.price);
    // ADDED: with no dishes, sortedDishes[0] is undefined
    if(sortedDishes.length === 0) {
        return res.status(404).json({error: "Dish not found"});
    }
    res.status(200).json(sortedDishes[0]);
})

router.delete('/:id', findDish, (req, res) => {
    dishes.splice(dishes.indexOf(req.dish), 1);
    // FIXED: was 200 with a message. 204 means "done, nothing to return"
    res.status(204).end();
})

export default router;

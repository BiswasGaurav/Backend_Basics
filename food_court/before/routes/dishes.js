import { Router } from "express";
import { dishes, restaurants } from "../data.js";

const router = Router();

const findDish = (req, res, next) => {
    const id = Number(req.params.id);

    if(!Number.isInteger(id) || id < 1) {
        return  res.status(400).json({message: "Invalid id"});
    }

    const dish = dishes.find((i) => i.id === id);
    const dish_index = dishes.findIndex((i) => i.id === id);

    if(dish === undefined) {
        return res.status(404).json({message: "The dish was not found."})
    }

    req.dish = dish;
    req.dish_index = dish_index;
    next();
}

router.get('/', (req, res) => {
    res.status(200).json(dishes);
})

router.get('/cheapest', (req, res) => {
    const newDishList = dishes;
    const sorted_Dishes = newDishList.sort((a, b) => a.price - b.price);
    res.status(200).json(sorted_Dishes[0]);
})

router.delete('/:id', findDish, (req, res) => {
    const dish_index = req.dish_index;
    dishes.splice(dish_index, 1);
    res.status(200).json({message: "The dish is deleted."})
})

export default router;
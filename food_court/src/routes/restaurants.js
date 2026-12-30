import { Router } from "express";
import { restaurants, dishes } from "../data.js";

const router = Router();
let nextDishId = 4;

const findRestaurant = (req, res, next) => {
    const id = Number(req.params.id);
    if(!Number.isInteger(id) || id < 1) {
        // FIXED: was status 300. Bad input from the client is 400
        return res.status(400).json({error: "Invalid ID"});
    }
    // FIXED: the index was saved on "res" but read from "req", so it was undefined
    // and DELETE always removed the first restaurant. Now only req.restaurant is needed.
    req.restaurant = restaurants.find((i) => i.id === id);
    if(!req.restaurant) {
        return res.status(404).json({error: "Restaurant not found"});
    }
    next();
}

router.get('/', (req, res) => {
    res.status(200).json(restaurants);
})

router.get('/open', (req, res) => {
    const openRestaurants = restaurants.filter((i) => i.open);
    res.status(200).json(openRestaurants);
})

router.get('/:id', findRestaurant, (req, res) => {
    res.status(200).json(req.restaurant);
})

router.get('/:id/dishes', findRestaurant, (req, res) => {
    const availableDishes = dishes.filter((i) => i.restaurantId === req.restaurant.id);
    res.status(200).json(availableDishes);
})

router.post('/:id/dishes', findRestaurant, (req, res) => {
    // FIXED: restaurantId is no longer read from the body, because the client shouldn't choose it
    const { name, price } = req.body ?? {};

    // FIXED: price used typeof Number(price), which is always 'number', even for "abc".
    // All problems are collected, so the client sees them together.
    const errors = [];
    if(typeof name !== 'string' || name.trim() === '') {
        errors.push("name is required");
    }
    if(!Number.isInteger(price) || price < 1 || price > 10000) {
        errors.push("price must be an integer from 1 to 10000");
    }
    if(errors.length > 0) {
        return res.status(400).json({errors});
    }

    // FIXED: restaurantId comes from the URL, through findRestaurant
    const newDish = {id: nextDishId++, restaurantId: req.restaurant.id, name: name.trim(), price};
    dishes.push(newDish);
    // FIXED: was 200 with a message. 201 means "created", and the client needs the new dish's id
    res.status(201).json(newDish);
})

router.delete('/:id', findRestaurant, (req, res) => {
    // ADDED: this check was missing. some() asks "does any dish belong to this restaurant?"
    if(dishes.some((i) => i.restaurantId === req.restaurant.id)) {
        return res.status(409).json({error: "Restaurant has dishes"});
    }
    // FIXED: finds the position of the right restaurant just before removing it
    restaurants.splice(restaurants.indexOf(req.restaurant), 1);
    res.status(204).end();
})

export default router;

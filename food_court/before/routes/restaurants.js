import { restaurants, dishes } from "../data.js";
import { Router } from "express";

const router = Router();
let nextId = 4;

const findRestaurant = (req, res, next) => {
    const id = Number(req.params.id);

    if(!Number.isInteger(id) || id < 1) {
        return res.status(300).json({message: "Invalid id."});
    }

    const restaurant = restaurants.find((i) => i.id === id);
    const restaurant_index = restaurants.findIndex((i) => i.id === id);
    
    if(restaurant_index === -1) {
        return res.status(404).json({message: "Restaurant not found."})
    }
    
    req.restaurant = restaurant;
    res.restaurant_index = restaurant_index
    next();
}

router.get('/', (req, res) => {
    res.status(200).json(restaurants);
})

router.get('/open', (req, res) => {
    const opnedRestaurants = restaurants.filter((id) => id.open === true);
    return res.status(200).json(opnedRestaurants);
})

router.get('/:id', findRestaurant, (req, res) => {
    const restaurant = req.restaurant;
    res.status(200).json(restaurant);
})

router.get('/:id/dishes', findRestaurant, (req, res) => {
    const restaurant = req.restaurant;
    const availableDishes = dishes.filter((i) => i.restaurantId === restaurant.id);
    res.status(200).json(availableDishes);
})

router.post('/:id/dishes', findRestaurant, (req, res) => {
    const body = req.body ?? {};
    const {name, price, restaurantId} = body;

    //validation of the data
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

    if(restaurantId === undefined) {
        return res.status(400).json({message: "restaurantId is required"})
    }

    const restaurant = req.restaurant;
    const restaurant_index = restaurants.find((i) => i.id === restaurantId);

    if(restaurant_index === -1) {
        return res.status(404).json({message: "The restaurant is not found"});
    }

    if(typeof Number(restaurantId) !== 'number' || Number(restaurantId) <= 0) {
        return res.status(400).json({message: "Invalid restaurantId"})
    }

    const newDish = {id: nextId ++, name: name.trim(), price: price, restaurantId: restaurantId};
    dishes.push(newDish);
    res.status(200).json({message: "The new dish is added."})
})

router.delete('/:id', findRestaurant, (req, res) => {
    const restaurant_index = req.restaurant_index;
    restaurants.splice(restaurant_index, 1);
    res.status(200).json({message: "The restaurant is deleted."})
})

export default router;
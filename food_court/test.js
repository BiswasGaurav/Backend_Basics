// Run with: node test.js
import assert from 'node:assert/strict'
import app from './src/app.js'

const server = app.listen(0) // 0 means "any free port", so the dev server can stay on
await new Promise((resolve) => server.once('listening', resolve))
const url = `http://localhost:${server.address().port}`

// Sends a request, then checks the status and (if given) the JSON output
async function check(method, path, body, status, output) {
    const res = await fetch(url + path, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    })
    const text = await res.text()
    assert.equal(res.status, status, `${method} ${path} ${JSON.stringify(body)}: ${text}`)
    if (output !== undefined) assert.deepEqual(text && JSON.parse(text), output)
    return text && JSON.parse(text)
}
const ids = (list) => list.map((i) => i.id)
const N = "name is required"
const P = "price must be an integer from 1 to 10000"

// Reading
assert.deepEqual(ids(await check('GET', '/restaurants', undefined, 200)), [1, 2, 3])
assert.deepEqual(ids(await check('GET', '/restaurants/open', undefined, 200)), [1, 3])
assert.deepEqual(ids(await check('GET', '/restaurants/1/dishes', undefined, 200)), [1, 2])
await check('GET', '/restaurants/3/dishes', undefined, 200, [])
await check('GET', '/menu', undefined, 404, { error: "Route not found" })

// IDs
for (const id of ['abc', '0', '-1', '1.5']) {
    await check('GET', `/restaurants/${id}`, undefined, 400, { error: "Invalid ID" })
    await check('DELETE', `/dishes/${id}`, undefined, 400, { error: "Invalid ID" })
}
await check('GET', '/restaurants/99/dishes', undefined, 404, { error: "Restaurant not found" })
await check('DELETE', '/dishes/99', undefined, 404, { error: "Dish not found" })

// Creating: the body can't choose id or restaurantId
await check('POST', '/restaurants/3/dishes', undefined, 400, { errors: [N, P] })
await check('POST', '/restaurants/3/dishes', { name: "", price: "150" }, 400, { errors: [N, P] })
for (const price of [0, 1.5, 10001, "50", true, null]) {
    await check('POST', '/restaurants/3/dishes', { name: "A", price }, 400, { errors: [P] })
}
await check('POST', '/restaurants/99/dishes', { name: "Dal", price: 180 }, 404)
await check('POST', '/restaurants/3/dishes', { id: 77, name: " Salad ", price: 150, restaurantId: 1 }, 201,
    { id: 4, restaurantId: 3, name: "Salad", price: 150 })

// Cheapest doesn't reorder the list
assert.equal((await check('GET', '/dishes/cheapest', undefined, 200)).id, 4)
assert.deepEqual(ids(await check('GET', '/dishes', undefined, 200)), [1, 2, 3, 4])

// Deleting removes the right one
await check('DELETE', '/restaurants/3', undefined, 409, { error: "Restaurant has dishes" })
await check('DELETE', '/dishes/4', undefined, 204, '')
await check('DELETE', '/restaurants/3', undefined, 204, '')
await check('GET', '/restaurants/3', undefined, 404)
assert.deepEqual(ids(await check('GET', '/restaurants', undefined, 200)), [1, 2])
await check('POST', '/restaurants/1/dishes', { name: "Dal", price: 180 }, 201,
    { id: 5, restaurantId: 1, name: "Dal", price: 180 })

// No dishes left
for (const id of [1, 2, 3, 5]) await check('DELETE', `/dishes/${id}`, undefined, 204)
await check('GET', '/dishes/cheapest', undefined, 404, { error: "Dish not found" })

console.log('All tests passed')
process.exit()

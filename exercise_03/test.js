// Run with: node test.js (stop the dev server first)
import assert from 'node:assert/strict'
import './src/index.js'

const url = 'http://localhost:3000/events'
const T = "title must be 3 to 100 characters"
const C = "city is required"
const N = "capacity must be an integer from 1 to 100000"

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
    return res
}
const event1 = { id: 1, title: "JS Meetup", city: "Kolkata", capacity: 50, booked: 30 }

// IDs
for (const method of ['GET', 'PATCH', 'DELETE']) {
    for (const id of ['abc', '0', '-1', '1.5']) await check(method, `/${id}`, undefined, 400, { error: "Invalid event ID" })
    await check(method, '/99', undefined, 404, { error: "Event not found" })
}
await check('GET', '/1', undefined, 200, event1)

// POST
await check('POST', '', undefined, 400, { errors: [T, C, N] })
await check('POST', '', { title: 5, city: null, capacity: "120" }, 400, { errors: [T, C, N] })
for (const capacity of [0, -5, 1.5, 100001, "abc"]) {
    await check('POST', '', { title: "Talk", city: "Pune", capacity }, 400, { errors: [N] })
}
const created = await check('POST', '', { id: 9, title: " Talk ", city: " Pune ", capacity: 1, booked: 9 }, 201,
    { id: 4, title: "Talk", city: "Pune", capacity: 1, booked: 0 })
assert.equal(created.headers.get('location'), '/events/4')

// PATCH: failures change nothing
await check('PATCH', '/1', undefined, 400, { error: "No fields to update" })
await check('PATCH', '/1', { booked: 0 }, 400, { error: "No fields to update" })
await check('PATCH', '/1', { title: "Changed", capacity: "bad" }, 400, { errors: [N] })
await check('PATCH', '/1', { title: null }, 400, { errors: [T] })
await check('PATCH', '/1', { city: "Pune", capacity: 20 }, 409, { error: "Capacity cannot be less than booked seats" })
await check('GET', '/1', undefined, 200, event1)
await check('PATCH', '/1', { title: " Node Meetup ", booked: 0 }, 200, { ...event1, title: "Node Meetup" })
await check('PATCH', '/1', { capacity: 30 }, 200, { ...event1, title: "Node Meetup", capacity: 30 })

// DELETE
await check('DELETE', '/3', undefined, 409, { error: "Event has bookings" })
await check('DELETE', '/4', undefined, 204, '')
await check('DELETE', '/4', undefined, 404)
await check('POST', '', { title: "New", city: "Pune", capacity: 5 }, 201,
    { id: 5, title: "New", city: "Pune", capacity: 5, booked: 0 })

// Order is kept after updates and deletes
const all = await (await fetch(url)).json()
assert.deepEqual(all.map((e) => e.id), [1, 2, 3, 5])

console.log('All tests passed')
process.exit()

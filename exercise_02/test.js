// Run with: node test.js (stop the dev server first)
import assert from 'node:assert/strict'
import './src/index.js'

const url = 'http://localhost:3000/events'
const post = (body) => fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
})
const T = "title must be 3 to 100 characters"
const C = "city is required"
const N = "capacity must be an integer from 1 to 100000"

const invalid = [
    [undefined, [T, C, N]],
    [{}, [T, C, N]],
    [[], [T, C, N]],
    [{ title: 5, city: null, capacity: true }, [T, C, N]],
    [{ title: "Hi", city: "Pune", capacity: "120" }, [T, N]],
    [{ title: "x".repeat(101), city: "  ", capacity: 1.5 }, [T, C, N]],
    [{ title: "Talk", city: "Pune", capacity: 0 }, [N]],
    [{ title: "Talk", city: "Pune", capacity: 100001 }, [N]]
]
for (const [body, errors] of invalid) {
    const res = await post(body)
    assert.equal(res.status, 400)
    assert.deepEqual(await res.json(), { errors })
}

// ID 5 proves the invalid requests used no IDs; the extra fields must be ignored
const created = await post({ id: 999, title: "  Tech Talk ", city: " Pune ", capacity: 120, featured: true })
const event = { id: 5, title: "Tech Talk", city: "Pune", capacity: 120 }
assert.equal(created.status, 201)
assert.equal(created.headers.get('location'), '/events/5')
assert.deepEqual(await created.json(), event)

const all = await (await fetch(url)).json()
assert.equal(all.length, 5)
assert.deepEqual(all[4], event)

console.log('All tests passed')
process.exit()

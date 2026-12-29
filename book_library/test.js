// Run with: node test.js (stop the dev server first)
import assert from 'node:assert/strict'
import './src/index.js'

const url = 'http://localhost:3000/books'
const T = "title is required"
const A = "author is required"
const P = "pages must be an integer from 1 to 5000"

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
const dune = { id: 1, title: "Dune", author: "Frank Herbert", pages: 612, borrowed: false }

// IDs
for (const [method, end] of [['GET', ''], ['PATCH', ''], ['DELETE', ''], ['POST', '/borrow']]) {
    for (const id of ['abc', '0', '1.5']) await check(method, `/${id}${end}`, undefined, 400, { error: "Invalid book ID" })
    await check(method, `/99${end}`, undefined, 404, { error: "Book not found" })
}
await check('GET', '/1', undefined, 200, dune)

// POST
await check('POST', '', undefined, 400, { errors: [T, A, P] })
await check('POST', '', { title: "", pages: "208" }, 400, { errors: [T, A, P] })
for (const pages of [0, 1.5, 5001, "208", true, null]) {
    await check('POST', '', { title: "Test", author: "Me", pages }, 400, { errors: [P] })
}
const created = await check('POST', '', { id: 9, title: " Ikigai ", author: " Hector Garcia ", pages: 5000, borrowed: true }, 201,
    { id: 3, title: "Ikigai", author: "Hector Garcia", pages: 5000, borrowed: false })
assert.equal(created.headers.get('location'), '/books/3')

// PATCH: failures change nothing
await check('PATCH', '/1', undefined, 400, { error: "No fields to update" })
await check('PATCH', '/1', { borrowed: true }, 400, { error: "No fields to update" })
for (const pages of [-1, 1.5, "5", null, 5001]) {
    await check('PATCH', '/1', { title: "New", pages }, 400, { errors: [P] })
}
await check('GET', '/1', undefined, 200, dune)
await check('PATCH', '/1', { title: " Dune 2 " }, 200, { ...dune, title: "Dune 2" })
await check('PATCH', '/1', { pages: 700 }, 200, { ...dune, title: "Dune 2", pages: 700 })

// Borrow and delete
await check('POST', '/1/borrow', undefined, 200, { ...dune, title: "Dune 2", pages: 700, borrowed: true })
await check('POST', '/1/borrow', undefined, 409, { error: "Book is already borrowed" })
await check('DELETE', '/2', undefined, 409, { error: "Book is borrowed" })
await check('DELETE', '/3', undefined, 204, '')
await check('DELETE', '/3', undefined, 404)
await check('POST', '', { title: "Sapiens", author: "Yuval Noah Harari", pages: 443 }, 201,
    { id: 4, title: "Sapiens", author: "Yuval Noah Harari", pages: 443, borrowed: false })

const all = await (await fetch(url)).json()
assert.deepEqual(all.map((b) => b.id), [1, 2, 4])

console.log('All tests passed')
process.exit()

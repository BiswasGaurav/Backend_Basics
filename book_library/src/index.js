import express from 'express'

const app = express();
const PORT = 3000;

const books = [
    { id: 1, title: "Dune", author: "Frank Herbert", pages: 612, borrowed: false },
    { id: 2, title: "Emma", author: "Jane Austen", pages: 474, borrowed: true }
]
let nextId = 3;

const logger = (req, res, next) => {
    console.log(req.method, req.url);
    next();
}

const findBook = (req, res, next) => {
    const id = Number(req.params.id);
    if(!Number.isInteger(id) || id < 1) {
        return res.status(400).json({error: "Invalid book ID"});
    }
    req.book = books.find((i) => i.id === id);
    if(!req.book) {
        return res.status(404).json({error: "Book not found"});
    }
    next();
}

// Returns a list of problems, which is empty when everything is valid
const validateBook = ({ title, author, pages }) => {
    const errors = [];
    if(typeof title !== 'string' || title.trim() === "") {
        errors.push("title is required");
    }
    if(typeof author !== 'string' || author.trim() === "") {
        errors.push("author is required");
    }
    if(!Number.isInteger(pages) || pages < 1 || pages > 5000) {
        errors.push("pages must be an integer from 1 to 5000");
    }
    return errors;
}

app.use(logger);
app.use(express.json());

app.get('/books', (req, res) => {
    res.json(books);
})

app.get('/books/:id', findBook, (req, res) => {
    res.json(req.book);
})

app.post('/books', (req, res) => {
    const { title, author, pages } = req.body ?? {};
    const errors = validateBook({ title, author, pages });
    if(errors.length > 0) {
        return res.status(400).json({errors});
    }
    const book = {id: nextId++, title: title.trim(), author: author.trim(), pages, borrowed: false};
    books.push(book);
    res.status(201).location(`/books/${book.id}`).json(book);
})

app.patch('/books/:id', findBook, (req, res) => {
    const book = req.book;
    const body = req.body ?? {};
    if(body.title === undefined && body.author === undefined && body.pages === undefined) {
        return res.status(400).json({error: "No fields to update"});
    }
    // A field that wasn't sent keeps its current value
    const { title = book.title, author = book.author, pages = book.pages } = body;
    const errors = validateBook({ title, author, pages });
    if(errors.length > 0) {
        return res.status(400).json({errors});
    }
    book.title = title.trim();
    book.author = author.trim();
    book.pages = pages;
    res.json(book);
})

app.delete('/books/:id', findBook, (req, res) => {
    if(req.book.borrowed) {
        return res.status(409).json({error: "Book is borrowed"});
    }
    books.splice(books.indexOf(req.book), 1);
    res.status(204).end();
})

app.post('/books/:id/borrow', findBook, (req, res) => {
    if(req.book.borrowed) {
        return res.status(409).json({error: "Book is already borrowed"});
    }
    req.book.borrowed = true;
    res.json(req.book);
})

app.listen(PORT, (err) => {
    if(err) throw err;
    console.log(`Book library is running on http://localhost:${PORT}`);
})

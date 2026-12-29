import express from 'express'

const app = express();
const PORT = 3000;
app.use(express.json())

let books = [
    { id: 1, title: "Dune", author: "Frank Herbert", pages: 612, borrowed: false },
    { id: 2, title: "Emma", author: "Jane Austen", pages: 474, borrowed: true }
]
let nextId = 3;

const findBook = (req, res, next) => {
    const id = Number(req.params.id)
    if(typeof id !== 'number' || id < 1 || !Number.isInteger(id)) {
        return res.status(400).json({message: "The id sent is invalid."});
    }
    const book_index = books.findIndex((i) => i.id === id);
    const book = books.find((i) => i.id === id);
    if(book_index === -1) {
        return res.status(404).json({message: "The book was not found."});
    }
    req.book = book;
    req.book_index = book_index;
    next();
}

const logger = (req, res, next) => {
    const title = req.body?.title;
    const author = req.body?.author;
    const pages = (req.body?.pages);
    if(title !== undefined) {
        if(typeof title !== 'string' || title.trim() === "") {
            return res.status(400).json({message: "The title given is not valid."})
        }
    }
    if(author !== undefined) {
       if(typeof author !== 'string' || author.trim() === "") {
            return res.status(400).json({message: "The author given is not valid."})
        } 
    }
    if(pages != undefined) {
        if(typeof pages !== 'number' || !Number.isInteger(Number(pages)) || Number(pages) <= 0 || Number(pages) > 5000) {
            return res.status(400).json({message: "The given page is invalid."})
        }
    }
    next();
}

app.get('/books', (req, res) => {
    res.status(200).json(books);
})

app.get('/books/:id', findBook, (req, res) => {
    const book = req.book;
    res.status(200).json(book);
})

app.post('/books', (req, res) => {
    const title = req.body?.title;
    const author = req.body?.author;
    const pages = (req.body?.pages);
    const borrowed = false;
    if(typeof title !== 'string' || title.trim() === "") {
        return res.status(400).json({message: "The title is invalid and is required"})
    }
    if(typeof author !== 'string' || author.trim() === "") {
        return res.status(400).json({message: "The author given is invalid and is required."})
    }
    if(typeof pages !== 'number' || Number(pages) <= 0 || !Number.isInteger(Number(pages)) || Number(pages) > 5000) {
        return res.status(400).json({message: "The pages given is invalid and is required."})
    }
    const book = {id: nextId++, title: title.trim(), author: author.trim(), pages: pages, borrowed: borrowed}
    books.push(book);
    res.status(200).json({message: "The book is added to the library"});
})

app.patch("/books/:id", findBook, logger, (req, res) => {
    const book = req.book;
    const title = req.body?.title;
    const author = req.body?.author;
    const pages = (req.body?.pages);
    let updateDone = false;
    if(typeof title === 'string' && title.trim() !== "") {
        book.title = title.trim();
        updateDone = true;
    }
    if(typeof author === 'string' && author.trim() !== "") {
        book.author = author.trim();
        updateDone = true;
    }
    if(typeof pages === 'number' && Number(pages) > 0 && Number.isInteger(Number(pages))) {
        book.pages = pages;
        updateDone = true;
    }
    if(!updateDone) {
        return res.status(400).json({message: "No fields to update"})
    }
    res.status(200).json({message: "The book has been updated."})
})

app.delete("/books/:id", findBook, (req, res) => {
    const book = req.book;
    const book_index = req.book_index;
    if(book.borrowed) {
        return res.status(409).json({message: "The book is currently borrowed and can't be deleted."})
    }
    books.splice(book_index, 1);
    res.status(204).json({message: "The book has been deleted successfully."})
})

app.post("/books/:id/borrow", findBook, (req, res) => {
    const book = req.book;
    if(book.borrowed) {
        return res.status(409).json({message: "The book is already borrowed by someone."})
    }
    book.borrowed = true;
    res.status(200).json({message: "The book has been marked borrowed."})
})

app.listen(PORT, (err) => {
    if(err) {
        console.log(err);
    }
})
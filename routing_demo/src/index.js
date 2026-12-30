// Only starts the server
import app from './app.js'

const PORT = 3000

app.listen(PORT, (err) => {
    if (err) throw err
    console.log(`Routing demo is running on http://localhost:${PORT}`)
})
import app from './app.js'

const PORT = 3000;

app.listen(PORT, (err) => {
    if(err) {
        throw err;
    }
    console.log(`The app is running on http://localhost:${PORT}`);
})
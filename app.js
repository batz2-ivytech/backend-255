const express = require('express')
var cors = require('cors')

const bodyParser = require('body-parser')
const Song = require('./models/songs')
const app = express()
app.use(cors())

app.use(bodyParser.json())
const router = express.Router()

router.get('/songs', async function(req, res) {
    let query = {};
    if (req.query.genre) {
        query = { genre: req.query.genre };
    }

    try {
        const songs = await Song.find(query);
        res.json(songs);
    } catch (err) {
        res.status(400).send(err);
    }
});

router.get('/songs/:id', async (req, res) => {
    try {
        const song = await Song.findById(req.params.id);
        res.json(song);
    } catch (err) {
        res.status(400).send(err);
    }
});

router.post('/songs', async function(req, res) {
    const song = new Song(req.body);
    try {
        const savedSong = await song.save();
        res.json(savedSong);
    } catch (err) {
        res.status(400).send(err);
    }
});

router.put("/songs/:id", async (req, res)=> {
   try {
       const song = req.body
       await Song.updateOne({_id: req.params.id}, song)
       console.log(song)
       res.sendStatus(204)
   }
   catch (err) {
         res.status(400).send(err)
   }
})

app.use("/api", router)
app.listen(3000)



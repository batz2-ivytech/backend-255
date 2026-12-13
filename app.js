const express = require("express");
var cors = require("cors");
const bodyParser = require("body-parser");
const jwt = require("jwt-simple");
const Song = require("./models/songs");
const User = require("./models/users");

const app = express();
app.use(cors());
app.use(bodyParser.json());

const router = express.Router();
const secret = "supersecret";


router.post("/user", async (req, res) => {
  if (!req.body.username || !req.body.password) {
    return res.status(400).json({ error: "Missing username or password" });
  }

  const newUser = new User({
    username: req.body.username,
    password: req.body.password,
    status: req.body.status
  });

  try {
    await newUser.save();
    res.sendStatus(201);
  } catch (err) {
    res.status(400).send(err);
  }
});


router.post("/auth", async (req, res) => {
  if (!req.body.username || !req.body.password) {
    return res.status(400).json({ error: "Missing username or password" });
  }

  try {
    const user = await User.findOne({ username: req.body.username });

    if (!user) {
      return res.status(401).json({ error: "Bad Username" });
    }

    if (user.password !== req.body.password) {
      return res.status(401).json({ error: "Bad Password" });
    }

    const username2 = user.username;
    const token = jwt.encode({ username: user.username }, secret);
    const auth = 1;

    res.json({
      username2,
      token: token,
      auth: auth
    });
  } catch (err) {
    res.status(400).send(err);
  }
});


router.get("/status", async (req, res) => {
  if (!req.headers["x-auth"]) {
    return res.status(401).json({ error: "Missing X-Auth" });
  }

  const token = req.headers["x-auth"];

  try {
    const decoded = jwt.decode(token, secret);
    const users = await User.find({}, "username status");
    res.json(users);
  } catch (ex) {
    res.status(401).json({ error: "invalid jwt" });
  }
});


router.get("/songs", async function (req, res) {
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


router.get("/songs/:id", async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);
    res.json(song);
  } catch (err) {
    res.status(400).send(err);
  }
});


router.post("/songs", async function (req, res) {
  const song = new Song(req.body);
  try {
    const savedSong = await song.save();
    res.json(savedSong);
  } catch (err) {
    res.status(400).send(err);
  }
});


router.put("/songs/:id", async (req, res) => {
  try {
    const song = req.body;
    await Song.updateOne({ _id: req.params.id }, song);
    console.log(song);
    res.sendStatus(204);
  } catch (err) {
    res.status(400).send(err);
  }
});


router.delete("/songs/:id", async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);
    await Song.deleteOne({ _id: song._id });
    res.sendStatus(204);
  } catch (err) {
    res.status(400).send(err);
  }
});

app.use("/api", router);

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Listening on port ${port}`);
});
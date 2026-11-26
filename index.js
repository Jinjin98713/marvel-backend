// Imports
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

// Création du serveur
const app = express();

// Connexion à la base de données Marvel :
// Connexion à la base de données Marvel :
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB connected");
  })
  .catch((error) => {
    console.log("MongoDB connection error:", error.message);
  });

// Middlewares
app.use(cors());
app.use(express.json());

// Route de test
app.get("/", (req, res) => {
  return res.status(200).json({ message: "Marvel server is running" });
});

// Route User
const userRoutes = require("./routes/user");
app.use(userRoutes);

// Route Characters
const charactersRoutes = require("./routes/characters");
app.use(charactersRoutes);

// Route Comics
const comicsRoutes = require("./routes/comics");
app.use(comicsRoutes);

// Route pour les adresses inconnues
app.all(/.*/, (req, res) => {
  return res.status(404).json({ message: "Not found" });
});

// Port du serveur
const PORT = process.env.PORT || 3000;

// Démarrage du serveur
app.listen(PORT, () => {
  console.log("Marvel server started");
});

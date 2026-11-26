const express = require("express");
const axios = require("axios");

const router = express.Router();

// route GET /characters
router.get("/characters", async (req, res) => {
  try {
    let limit = 100;
    let filters = "&limit=" + limit;

    if (req.query.page) {
      // calcul du skip :
      let skip = (req.query.page - 1) * limit;
      // on ajoute le skip aux filters :
      filters = filters + "&skip=" + skip;
    }

    // on check si on a une query name :
    if (req.query.name) {
      // alors je vais ajouter une query name à mes filtres :
      filters = filters + "&name=" + req.query.name;
    }

    // on peut ajouter filters à la fin de la requête :
    const response = await axios.get(
      "https://lereacteur-marvel-api.herokuapp.com/characters?apiKey=" +
        process.env.MARVEL_API_KEY +
        filters,
    );
    return res.status(200).json(response.data);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// route récupérant les personnages selon son ID :
router.get("/character/:id", async (req, res) => {
  try {
    //console.log(req.params); // { id: '5fcf91f4d8a2480017b91454' }
    // ici, on va utiliser l'id reçu pour envoyer la requête à l'API :
    const response = await axios.get(
      "https://lereacteur-marvel-api.herokuapp.com/character/" +
        req.params.id +
        "?apiKey=" +
        process.env.MARVEL_API_KEY,
    );
    return res.status(200).json(response.data);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// route récupérant les comics lié à un personnage selon son ID :
router.get("/comics/character/:id", async (req, res) => {
  try {
    //console.log(req.params); // { id: '5fcf91f4d8a2480017b91454' }
    // ici, on va utiliser l'id reçu pour envoyer la requête à l'API :
    const response = await axios.get(
      "https://lereacteur-marvel-api.herokuapp.com/comics/" +
        req.params.id +
        "?apiKey=" +
        process.env.MARVEL_API_KEY,
    );
    return res.status(200).json(response.data);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;

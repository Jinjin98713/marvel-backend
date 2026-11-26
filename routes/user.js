const express = require("express");
const User = require("../models/User");
const uid2 = require("uid2");
const bcrypt = require("bcryptjs");
const isAuthenticated = require("../middleware/isAuthenticated");
const axios = require("axios");

const router = express.Router();

// Route POST /user/signup
router.post("/user/signup", async (req, res) => {
  try {
    //console.log(req.body);

    // Je récupère et normalise l'email de l'utilisateur
    const email =
      typeof req.body.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";

    // Je vérifie que l'email respecte le format imposé pour les comptes de démonstration
    if (!/^[a-z0-9._-]+\+test@example\.com$/.test(email)) {
      return res.status(400).json({
        message: "Utilisez une adresse au format pseudo+test@example.com",
      });
    }

    // Je vérifie si l'email est déjà utilisé
    const existingEmail = await User.findOne({ email: email });

    // Si l'email existe déjà, je renvoie une erreur
    if (existingEmail) {
      return res.status(409).json({
        message: "L'email est déjà utilisé",
      });
    }

    // Je vérifie si le nom est bien renseigné, sinon je renvoie une erreur
    if (typeof req.body.username !== "string" || !req.body.username.trim()) {
      return res.status(400).json({
        message: "Le nom de l'utilisateur doit être renseigné",
      });
    }

    // Je vérifie si le mot de passe est bien renseigné, sinon je renvoie une erreur
    if (typeof req.body.password !== "string" || !req.body.password) {
      return res.status(400).json({
        message: "Le mot de passe doit être renseigné",
      });
    }

    // Je vérifie si le héros préféré est renseigné
    if (
      typeof req.body.favoriteHero !== "string" ||
      !req.body.favoriteHero.trim()
    ) {
      return res.status(400).json({
        message: "Le héros préféré doit être renseigné",
      });
    }

    // Je vérifie que la newsletter est un booléen si elle est renseignée
    if (
      req.body.newsletter !== undefined &&
      typeof req.body.newsletter !== "boolean"
    ) {
      return res.status(400).json({
        message: "La newsletter doit être un booléen",
      });
    }

    // Je génère un hash sécurisé du mot de passe avec bcrypt
    // bcrypt gère automatiquement le salt
    const hash = await bcrypt.hash(req.body.password, 12);

    // Je génère un token pour le nouvel utilisateur
    const token = uid2(24);

    // Ici je vais enregistrer un nouvel utilisateur
    const newUser = new User({
      email: email,
      username: req.body.username.trim(),
      newsletter: req.body.newsletter,
      token: token,
      hash: hash,
      favoriteHero: req.body.favoriteHero.trim(),
    });

    // Ici je sauvegarde le nouvel utilisateur dans ma BDD
    await newUser.save();

    // Je prépare l'objet que je vais renvoyer au client
    // Je ne renvoie jamais le hash du mot de passe
    const responseObject = {
      _id: newUser._id,
      token: newUser.token,
    };

    return res.status(201).json(responseObject);
  } catch (error) {
    // Je gère le cas où MongoDB refuse un email déjà existant
    if (error.code === 11000) {
      return res.status(409).json({
        message: "L'email est déjà utilisé",
      });
    }

    // Je gère les autres erreurs
    return res.status(500).json({ message: error.message });
  }
});

// Route POST /user/login
router.post("/user/login", async (req, res) => {
  try {
    //console.log(req.body);

    // Je récupère et normalise l'email de l'utilisateur
    const email =
      typeof req.body.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";

    // Je vérifie que l'email et le mot de passe sont bien renseignés
    if (!email || typeof req.body.password !== "string" || !req.body.password) {
      return res.status(401).json({
        message: "Email ou mot de passe incorrect",
      });
    }

    // Je vérifie si l'utilisateur existe dans la BDD
    const existingAccount = await User.findOne({ email: email });

    // Si aucun utilisateur n'existe avec cet email, je renvoie une erreur
    if (!existingAccount) {
      return res.status(401).json({
        message: "Email ou mot de passe incorrect",
      });
    }

    // Je vérifie si le mot de passe correspond au hash enregistré dans la BDD
    const isPasswordValid = await bcrypt.compare(
      req.body.password,
      existingAccount.hash,
    );

    // Si le mot de passe est incorrect, je renvoie une erreur
    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Email ou mot de passe incorrect",
      });
    } else {
      // Si le mot de passe est correct, je renvoie les informations de l'utilisateur
      return res.status(200).json({
        _id: existingAccount._id,
        token: existingAccount.token,
        username: existingAccount.username,
        favoriteHero: existingAccount.favoriteHero,
      });
    }
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Route GET /user/me
router.get("/user/me", isAuthenticated, async (req, res) => {
  try {
    // Ici, je vais récupérer les informations de l'utilisateur connecté
    return res.status(200).json({
      _id: req.user._id,
      username: req.user.username,
      email: req.user.email,
      newsletter: req.user.newsletter,
      favoriteHero: req.user.favoriteHero,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Route PUT /user/hero
router.put("/user/hero", isAuthenticated, async (req, res) => {
  try {
    // Je vérifie que le nouveau héros est renseigné
    if (
      typeof req.body.favoriteHero !== "string" ||
      !req.body.favoriteHero.trim()
    ) {
      return res.status(400).json({
        message: "Le héros préféré doit être renseigné",
      });
    }

    // Je récupère l'ID du nouveau héros en supprimant les espaces éventuels
    const favoriteHero = req.body.favoriteHero.trim();

    // Je vérifie que le personnage existe dans l'API Marvel
    try {
      const response = await axios.get(
        "https://lereacteur-marvel-api.herokuapp.com/character/" +
          favoriteHero +
          "?apiKey=" +
          process.env.MARVEL_API_KEY,
      );

      // Je vérifie que l'API a bien renvoyé le personnage demandé
      if (response.data._id !== favoriteHero) {
        return res.status(400).json({
          message: "Ce personnage Marvel n'existe pas",
        });
      }
    } catch (error) {
      // Si l'API indique que le personnage n'existe pas
      if (error.response && error.response.status === 404) {
        return res.status(400).json({
          message: "Ce personnage Marvel n'existe pas",
        });
      }

      // Je gère les autres erreurs provenant de l'API Marvel
      return res.status(502).json({
        message: "Impossible de vérifier le personnage Marvel",
      });
    }

    // Je modifie le héros préféré de l'utilisateur connecté
    req.user.favoriteHero = favoriteHero;

    // Je sauvegarde la modification dans MongoDB
    await req.user.save();

    // Je renvoie une réponse 200 avec l'ID du nouveau héros
    return res.status(200).json({
      favoriteHero: req.user.favoriteHero,
    });
  } catch (error) {
    // Je gère les autres erreurs éventuelles
    return res.status(500).json({ message: error.message });
  }
});

// Route POST /user/favorites
router.post("/user/favorites", isAuthenticated, async (req, res) => {
  try {
    // Je récupère les informations du favori envoyées dans le body
    const { itemId, itemType, title, image } = req.body;

    // Je vérifie que les informations obligatoires sont renseignées
    if (
      typeof itemId !== "string" ||
      !itemId.trim() ||
      typeof title !== "string" ||
      !title.trim() ||
      (itemType !== "character" && itemType !== "comic")
    ) {
      return res.status(400).json({
        message: "Informations du favori invalides",
      });
    }

    // Je vérifie que l'image est une chaîne de caractères si elle est renseignée
    if (image !== undefined && typeof image !== "string") {
      return res.status(400).json({
        message: "L'image du favori est invalide",
      });
    }

    // Je vérifie si le favori existe déjà dans le tableau de l'utilisateur
    const existingFavorite = req.user.favorites.find((favorite) => {
      return (
        favorite.itemId === itemId.trim() && favorite.itemType === itemType
      );
    });

    // Si le favori existe déjà, je renvoie une erreur
    if (existingFavorite) {
      return res.status(409).json({
        message: "Ce favori existe déjà",
      });
    }

    // J'ajoute le nouveau favori dans le tableau de l'utilisateur
    req.user.favorites.push({
      itemId: itemId.trim(),
      itemType: itemType,
      title: title.trim(),
      image: image || "",
    });

    // Je sauvegarde les modifications dans MongoDB
    await req.user.save();

    // Je renvoie le tableau des favoris mis à jour
    return res.status(201).json({
      favorites: req.user.favorites,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Route GET /user/favorites
router.get("/user/favorites", isAuthenticated, async (req, res) => {
  try {
    // Je récupère les favoris de l'utilisateur connecté
    return res.status(200).json({
      favorites: req.user.favorites,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// Route DELETE /user/favorites/:id
router.delete("/user/favorites/:id", isAuthenticated, async (req, res) => {
  try {
    // Je récupère l'ID MongoDB du favori à supprimer
    const favoriteId = req.params.id;

    // Je vérifie si ce favori existe dans le tableau de l'utilisateur
    const existingFavorite = req.user.favorites.find((favorite) => {
      return favorite._id.toString() === favoriteId;
    });

    // Si le favori n'existe pas, je renvoie une erreur
    if (!existingFavorite) {
      return res.status(404).json({
        message: "Favori introuvable",
      });
    }

    // Je conserve tous les favoris sauf celui que je souhaite supprimer
    req.user.favorites = req.user.favorites.filter((favorite) => {
      return favorite._id.toString() !== favoriteId;
    });

    // Je sauvegarde les modifications dans MongoDB
    await req.user.save();

    // Je renvoie le tableau des favoris mis à jour
    return res.status(200).json({
      favorites: req.user.favorites,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;

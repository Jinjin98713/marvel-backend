const mongoose = require("mongoose");

// model user :
const User = mongoose.model("User", {
  // Email utilisé pour la connexion (obligatoire et unique)
  email: {
    type: String,
    required: true,
    unique: true,
  },

  // Pseudo de l'utilisateur (obligatoire)
  username: {
    type: String,
    required: true,
  },

  // Choix de recevoir ou non la newsletter (désactivé par défaut)
  newsletter: {
    type: Boolean,
    default: false,
  },

  // Token permettant d'identifier l'utilisateur connecté
  token: String,

  // Hash du mot de passe généré avec bcrypt
  hash: String,

  // ID du héros choisi par l'utilisateur pour personnaliser son univers
  favoriteHero: String,

  // Liste des personnages et des comics ajoutés aux favoris
  favorites: [
    {
      // ID du personnage ou du comic
      itemId: String,

      // Type de favori : "character" ou "comic"
      itemType: String,

      // Nom du personnage ou titre du comic
      title: String,

      // URL de l'image du personnage ou du comic
      image: String,
    },
  ],
});

module.exports = User;

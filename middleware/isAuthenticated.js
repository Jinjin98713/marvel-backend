const User = require("../models/User");

// Ici je vais vérifier si un utilisateur correspond au token envoyé dans la requête
const isAuthenticated = async (req, res, next) => {
  try {
    // Je vérifie que la requête contient bien un header Authorization
    if (!req.headers.authorization) {
      return res.status(401).json("Unauthorized");
    }

    // Je vérifie que le header Authorization utilise bien le format Bearer
    if (!req.headers.authorization.startsWith("Bearer ")) {
      return res.status(401).json("Unauthorized");
    }

    // Ici je récupère le token en supprimant le "Bearer " qui le précède
    const token = req.headers.authorization.replace("Bearer ", "");
    //console.log(token);

    // Je vérifie que le token n'est pas vide
    if (!token) {
      return res.status(401).json("Unauthorized");
    }

    // Ici je recherche dans MongoDB l'utilisateur qui possède ce token
    // Je récupère son document avec ses informations, son héros préféré et ses favoris
    const authorizedUser = await User.findOne({ token: token });

    // Je vérifie si un utilisateur a bien été trouvé
    if (authorizedUser) {
      // Ici je stocke l'utilisateur dans req.user pour pouvoir le récupérer dans mes routes
      req.user = authorizedUser;

      // Ici je passe à la suite de la requête
      return next();
    } else {
      // Si aucun utilisateur ne correspond au token, je renvoie une erreur
      return res.status(401).json("Unauthorized");
    }
  } catch (error) {
    // Je gère les erreurs éventuelles
    return res.status(500).json({ message: error.message });
  }
};

module.exports = isAuthenticated;

import { clerkClient } from "@clerk/express";

import { upsertStreamUser } from "../lib/stream.js";
import User from "../models/User.js";

const ONBOARDING_FIELDS = [
  "fullName",
  "bio",
  "nativeLanguage",
  "learningLanguage",
  "location",
];

export const onboard = async (req, res) => {
  try {
    const body = req.body || {};

    const missingFields = ONBOARDING_FIELDS.filter(
      (field) => typeof body[field] !== "string" || !body[field].trim()
    );

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
        missingFields,
      });
    }

    const user = await User.findOne({
      clerkId: req.clerkUserId,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    for (const field of ONBOARDING_FIELDS) {
      user[field] = body[field].trim();
    }

    if (
      typeof body.profilePic === "string" &&
      body.profilePic.startsWith("https://")
    ) {
      user.profilePic = body.profilePic;
    }

    user.isOnboarded = true;

    await user.save();

    // L'identifiant Stream est toujours l'_id MongoDB : c'est celui que le
    // frontend utilise pour les salons de discussion et les appels.
    await upsertStreamUser({
      id: user._id.toString(),
      name: user.fullName,
      image: user.profilePic,
    });

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Onboarding error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

export const syncClerkUser = async (req, res) => {
  const clerkId = req.clerkUserId;

  try {
    // Déjà synchronisé : on ne touche pas au profil, sinon le nom et l'avatar
    // choisis pendant l'onboarding seraient écrasés à chaque chargement.
    const syncedUser = await User.findOne({ clerkId });

    if (syncedUser) {
      return res.status(200).json({ success: true, user: syncedUser });
    }

    const clerkUser = await clerkClient.users.getUser(clerkId);

    const primaryEmail =
      clerkUser.emailAddresses.find(
        (address) => address.id === clerkUser.primaryEmailAddressId
      ) || clerkUser.emailAddresses[0];

    if (!primaryEmail) {
      return res.status(400).json({
        success: false,
        message: "No email associated with Clerk account",
      });
    }

    // Sans cette vérification, un email non confirmé permettrait de récupérer
    // le compte existant d'une autre personne.
    if (primaryEmail.verification?.status !== "verified") {
      return res.status(403).json({
        success: false,
        message: "Please verify your email address first",
      });
    }

    const email = primaryEmail.emailAddress.toLowerCase();

    let user = await User.findOne({ email });

    if (user) {
      user.clerkId = clerkId;
      await user.save();
    } else {
      user = await User.create({
        clerkId,
        email,
        fullName:
          [clerkUser.firstName, clerkUser.lastName]
            .filter(Boolean)
            .join(" ") ||
          clerkUser.username ||
          "User",
        profilePic: clerkUser.imageUrl || "",
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    // Deux synchronisations simultanées (ex. deux onglets) : l'autre a gagné.
    if (error.code === 11000) {
      const user = await User.findOne({ clerkId }).catch(() => null);

      if (user) {
        return res.status(200).json({ success: true, user });
      }
    }

    console.error("syncClerkUser error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to synchronize Clerk user",
    });
  }
};

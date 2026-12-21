import { generateStreamToken, upsertStreamUsers } from "../lib/stream.js";
import User from "../models/User.js";

const toStreamUser = (user) => ({
  id: user._id.toString(),
  name: user.fullName,
  image: user.profilePic,
});

export async function getStreamToken(req, res) {
  try {
    const user = await User.findOne({
      clerkId: req.clerkUserId,
    }).populate("friends", "fullName profilePic");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Stream refuse de créer un salon avec un membre qu'il ne connaît pas :
    // on s'assure que l'utilisateur et ses amis y existent.
    await upsertStreamUsers([user, ...user.friends].map(toStreamUser));

    // Le token doit porter le même identifiant que celui du frontend (_id).
    res.status(200).json({ token: generateStreamToken(user._id) });
  } catch (error) {
    console.error("Error in getStreamToken controller:", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

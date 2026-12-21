import {StreamChat} from "stream-chat";
import "dotenv/config.js"



const apiKey = process.env.STREAM_API_KEY;
const apiSecret = process.env.STREAM_API_SECRET;

if (!apiKey || !apiSecret) {
     throw new Error("Stream API key or secret is missing");
    
}
 

const streamClient = StreamChat.getInstance(apiKey, apiSecret);


// Stream accepte au maximum 100 utilisateurs par requête
const MAX_USERS_PER_REQUEST = 100;

export const upsertStreamUsers = async (users) => {
    try {
        for (let i = 0; i < users.length; i += MAX_USERS_PER_REQUEST) {
            await streamClient.upsertUsers(users.slice(i, i + MAX_USERS_PER_REQUEST));
        }
        return true;
    } catch (error) {
        console.error("Error upserting stream users:", error);
        return false;
    }
};

export const upsertStreamUser = (userData) => upsertStreamUsers([userData]);

export const generateStreamToken = (userId) =>
    streamClient.createToken(userId.toString());

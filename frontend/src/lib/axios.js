import axios from "axios";
import { getToken } from "@clerk/react";

// En local, le proxy de vite.config.js redirige /api vers le backend (port 5001) :
// pas de CORS, quel que soit le port choisi par Vite.
const BASE_URL = "/api";

export const axiosInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, //send cookies with request
});

// Ajoute le token de session Clerk à toutes les requêtes
axiosInstance.interceptors.request.use(async (config) => {
  const token = await getToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

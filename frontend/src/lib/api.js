import { axiosInstance } from "./axios";

// Le token Clerk est ajouté automatiquement par l'intercepteur de ./axios

// =====================================================
// AUTH
// =====================================================

export async function syncClerkUser() {
  const response = await axiosInstance.get("/auth/clerk/sync");
  return response.data;
}

export async function completeOnboarding(userData) {
  const response = await axiosInstance.post("/auth/onboarding", userData);
  return response.data;
}

// =====================================================
// USERS
// =====================================================

export async function getUserFriends() {
  const response = await axiosInstance.get("/users/friends");
  return response.data;
}

export async function getRecommendedUser() {
  const response = await axiosInstance.get("/users");
  return response.data;
}

export async function getOutgoingFriendReqs() {
  const response = await axiosInstance.get("/users/outgoing-friend-requests");
  return response.data;
}

export async function sendFriendRequest(userId) {
  const response = await axiosInstance.post(`/users/friend-request/${userId}`);
  return response.data;
}

export async function getFriendRequest() {
  const response = await axiosInstance.get("/users/friend-requests");
  return response.data;
}

export async function acceptFriendRequest(requestId) {
  const response = await axiosInstance.post(
    `/users/friend-request/${requestId}/accept`
  );
  return response.data;
}

// =====================================================
// STREAM
// =====================================================

export async function getStreamToken() {
  const response = await axiosInstance.get("/chat/token");
  return response.data;
}

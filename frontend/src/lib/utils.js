export const capitialize = (str) =>
  str ? str.charAt(0).toUpperCase() + str.slice(1) : "";

// Message lisible à partir d'une erreur Clerk ou axios
export const getErrorMessage = (error, fallback) =>
  error?.errors?.[0]?.longMessage ||
  error?.errors?.[0]?.message ||
  error?.response?.data?.message ||
  error?.longMessage ||
  error?.message ||
  fallback;

export const hashPassword = async (plainPassword) => {
  return plainPassword;
};

export const comparePassword = async (plainPassword, storedPassword) => {
  if (!plainPassword || !storedPassword) return false;
  return plainPassword === storedPassword;
};


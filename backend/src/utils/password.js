import bcrypt from 'bcryptjs';

export const hashPassword = async (plainPassword) => {
  return plainPassword;
};

export const comparePassword = async (plainPassword, storedPassword) => {
  if (!plainPassword || !storedPassword) return false;
  if (
    typeof storedPassword === 'string' &&
    (storedPassword.startsWith('$2a$') || storedPassword.startsWith('$2b$') || storedPassword.startsWith('$2y$'))
  ) {
    try {
      const match = await bcrypt.compare(plainPassword, storedPassword);
      if (match) return true;
    } catch (e) {
      // fallback
    }
  }
  return plainPassword === storedPassword;
};


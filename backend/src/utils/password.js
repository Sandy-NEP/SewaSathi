import bcrypt from 'bcryptjs';

export const hashPassword = (plainPassword) => bcrypt.hash(plainPassword, 10);

// Compares bcrypt hashes, while still accepting legacy plaintext rows.
export const comparePassword = (plainPassword, storedPassword) => {
  if (!plainPassword || !storedPassword) return Promise.resolve(false);
  return /^\$2[aby]\$/.test(storedPassword)
    ? bcrypt.compare(plainPassword, storedPassword).catch(() => false)
    : Promise.resolve(plainPassword === storedPassword);
};

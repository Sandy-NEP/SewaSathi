import { UserModel } from '../models/userModel.js';

export const UserService = {
  getProfile: async (userId) => {
    const user = await UserModel.findById(userId);
    if (!user) {
      const err = new Error('User not found.');
      err.statusCode = 404;
      throw err;
    }
    const { password: _p, password_hash: _ph, ...safeUser } = user;
    return safeUser;
  },

  updateProfile: async (userId, updateData) => {
    const allowed = ['full_name', 'phone', 'city', 'district', 'address', 'building_number', 'profile_image_path'];
    const filtered = {};
    for (const key of allowed) {
      if (updateData[key] !== undefined) {
        filtered[key] = updateData[key];
      }
    }

    if (filtered.phone) {
      const existingPhone = await UserModel.findByPhone(filtered.phone);
      if (existingPhone && existingPhone.id !== userId) {
        const err = new Error('This phone number is already registered to another user.');
        err.statusCode = 409;
        throw err;
      }
    }

    const updated = await UserModel.update(userId, filtered);
    const { password: _p, password_hash: _ph, ...safeUser } = updated;
    return safeUser;
  },
};

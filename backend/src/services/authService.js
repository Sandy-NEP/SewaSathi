import { UserModel } from '../models/userModel.js';
import { ProviderModel } from '../models/providerModel.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import { generateToken } from '../utils/jwt.js';
import { getSupabaseClient } from '../config/supabase.js';

export const AuthService = {
  register: async ({ full_name, email, password, phone = null, city = null, district = null, address = null, role = 'user' }) => {
    const normalizedEmail = (email || '').trim().toLowerCase();

    // 1. Check if email already exists
    const existingUser = await UserModel.findByEmail(normalizedEmail);
    if (existingUser) {
      const err = new Error('An account with this email address already exists.');
      err.statusCode = 409;
      throw err;
    }

    // 2. Check if phone already exists
    if (phone) {
      const existingPhone = await UserModel.findByPhone(phone.trim());
      if (existingPhone) {
        const err = new Error('An account with this phone number already exists.');
        err.statusCode = 409;
        throw err;
      }
    }

    // 3. Optional Supabase Auth sync if configured
    let auth_user_id = null;
    const supabase = getSupabaseClient();
    if (supabase) {
      try {
        const { data: supaUser } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: { data: { full_name, phone } },
        });
        if (supaUser && supaUser.user) {
          auth_user_id = supaUser.user.id;
        }
      } catch (supaErr) {
        // Continue with standard application auth
      }
    }

    // 4. Create user in database
    const user = await UserModel.create({
      full_name,
      email: normalizedEmail,
      password,
      phone: phone ? phone.trim() : null,
      city,
      district,
      address,
      role: ['admin', 'provider', 'user'].includes(role) ? role : 'user',
      auth_user_id,
    });

    const token = generateToken({ id: user.id, email: user.email, role: user.role });
    const { password: _p, password_hash: _ph, ...safeUser } = user;
    const session_expires_at = new Date(Date.now() + 24 * 3600 * 1000).toISOString();

    return {
      user: safeUser,
      token,
      provider: null,
      session: {
        active: true,
        duration: '24h',
        expires_in_seconds: 86400,
        expires_at: session_expires_at,
      },
    };
  },

  login: async ({ email, password }) => {
    const normalizedEmail = (email || '').trim().toLowerCase();
    const user = await UserModel.findByEmail(normalizedEmail);
    if (!user) {
      const err = new Error('Invalid email or password.');
      err.statusCode = 401;
      throw err;
    }


    const storedPassword = user.password !== undefined ? user.password : user.password_hash;
    const isMatch = await comparePassword(password, storedPassword);
    if (!isMatch) {
      const err = new Error('Invalid email or password.');
      err.statusCode = 401;
      throw err;
    }

    const provider = await ProviderModel.findByUserId(user.id);
    const token = generateToken({ id: user.id, email: user.email, role: user.role });
    const { password: _p, password_hash: _ph, ...safeUser } = user;
    const session_expires_at = new Date(Date.now() + 24 * 3600 * 1000).toISOString();

    return {
      user: safeUser,
      token,
      provider,
      session: {
        active: true,
        duration: '24h',
        expires_in_seconds: 86400,
        expires_at: session_expires_at,
      },
    };
  },

  getMe: async (userId) => {
    const user = await UserModel.findById(userId);
    if (!user) {
      const err = new Error('User not found.');
      err.statusCode = 404;
      throw err;
    }

    const provider = await ProviderModel.findByUserId(userId);
    const { password: _p, password_hash: _ph, ...safeUser } = user;
    return { user: safeUser, provider };
  },

  updatePassword: async (userId, { current_password, new_password }) => {
    const user = await UserModel.findById(userId);
    if (!user) {
      const err = new Error('User not found.');
      err.statusCode = 404;
      throw err;
    }

    const storedPassword = user.password !== undefined ? user.password : user.password_hash;
    const isMatch = await comparePassword(current_password, storedPassword);
    if (!isMatch) {
      const err = new Error('Current password does not match.');
      err.statusCode = 400;
      throw err;
    }

    await UserModel.update(userId, { password: new_password });
    return { success: true };
  },
};

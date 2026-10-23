import { UserModel } from '../models/userModel.js';
import { ProviderModel } from '../models/providerModel.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import { generateToken } from '../utils/jwt.js';
import { getSupabaseClient } from '../config/supabase.js';
import { httpError } from '../utils/response.js';

const publicUser = ({ password, password_hash, ...user }) => user;

const session = () => ({
  active: true,
  duration: '24h',
  expires_in_seconds: 86400,
  expires_at: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
});

export const AuthService = {
  register: async ({ full_name, email, password, phone = null, city = null, district = null, address = null, role = 'user' }) => {
    const normalizedEmail = (email || '').trim().toLowerCase();

    if (await UserModel.findByEmail(normalizedEmail)) {
      throw httpError('An account with this email address already exists.', 409);
    }
    if (phone && await UserModel.findByPhone(phone.trim())) {
      throw httpError('An account with this phone number already exists.', 409);
    }

    // Optional Supabase Auth sync if configured
    let auth_user_id = null;
    const supabase = getSupabaseClient();
    if (supabase) {
      try {
        const { data: supaUser } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: { data: { full_name, phone } },
        });
        auth_user_id = supaUser?.user?.id || null;
      } catch {
        // Continue with standard application auth.
      }
    }

    const user = await UserModel.create({
      full_name,
      email: normalizedEmail,
      password: await hashPassword(password),
      phone: phone ? phone.trim() : null,
      city,
      district,
      address,
      role: role === 'provider' ? 'provider' : 'user',
      auth_user_id,
    });

    return {
      user: publicUser(user),
      token: generateToken({ id: user.id, email: user.email, role: user.role }),
      provider: null,
      session: session(),
    };
  },

  login: async ({ email, password }) => {
    const user = await UserModel.findByEmail((email || '').trim().toLowerCase());
    if (!user) throw httpError('Invalid email or password.', 401);

    const storedPassword = user.password ?? user.password_hash;
    if (!await comparePassword(password, storedPassword)) {
      throw httpError('Invalid email or password.', 401);
    }

    return {
      user: publicUser(user),
      token: generateToken({ id: user.id, email: user.email, role: user.role }),
      provider: await ProviderModel.findByUserId(user.id),
      session: session(),
    };
  },

  getMe: async (userId) => {
    const user = await UserModel.findById(userId);
    if (!user) throw httpError('User not found.', 404);

    return { user: publicUser(user), provider: await ProviderModel.findByUserId(userId) };
  },

  updatePassword: async (userId, { current_password, new_password }) => {
    const user = await UserModel.findById(userId);
    if (!user) throw httpError('User not found.', 404);

    if (!await comparePassword(current_password, user.password ?? user.password_hash)) {
      throw httpError('Current password does not match.', 400);
    }

    await UserModel.update(userId, { password: await hashPassword(new_password) });
    return { success: true };
  },
};

import { supabase, isSupabaseConfigured } from '../lib/supabase';

export const authService = {
  /**
   * Register new customer account with Username
   */
  async signUp({ username, email, password, phone }) {
    const cleanUsername = (username || '').trim().toLowerCase();
    const cleanEmail = (email || '').trim().toLowerCase();

    // Check if username is already taken in profiles table
    if (cleanUsername) {
      try {
        const { data: existing } = await supabase
          .from('profiles')
          .select('id')
          .eq('username', cleanUsername)
          .maybeSingle();

        if (existing) {
          throw new Error(`Username @${cleanUsername} is already taken. Please choose another.`);
        }
      } catch (err) {
        if (err.message?.includes('already taken')) throw err;
      }
    }

    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          username: cleanUsername,
          full_name: cleanUsername,
          phone: phone || '',
          role: 'customer',
        },
      },
    });

    if (error) throw error;

    let profile = null;
    if (data.user) {
      // Try to fetch profile
      profile = await this.getProfile(data.user.id);

      if (!profile) {
        // Insert profile row with username
        const { data: newProfile, error: profileErr } = await supabase
          .from('profiles')
          .insert({
            id: data.user.id,
            email: data.user.email,
            username: cleanUsername,
            full_name: cleanUsername,
            phone: phone || null,
            role: 'customer',
          })
          .select()
          .single();

        if (!profileErr) profile = newProfile;
      }
    }

    return { data, profile, error: null };
  },

  /**
   * Authenticate customer or administrator using Username or Email
   */
  async signIn({ usernameOrEmail, email, password }) {
    const identifier = (usernameOrEmail || email || '').trim();
    let targetEmail = identifier;

    // Check if identifier is a username (no '@')
    if (!identifier.includes('@')) {
      const cleanUsername = identifier.toLowerCase();

      // Look up corresponding email via secure RPC (works before authentication)
      try {
        const { data: rpcEmail, error: rpcError } = await supabase.rpc('get_email_by_username', {
          p_username: cleanUsername,
        });

        if (!rpcError && rpcEmail) {
          targetEmail = rpcEmail;
        } else {
          // Fallback: direct query if profiles RLS allows it
          const { data: profileRow } = await supabase
            .from('profiles')
            .select('email')
            .ilike('username', cleanUsername)
            .maybeSingle();

          if (profileRow?.email) {
            targetEmail = profileRow.email;
          } else {
            const { data: nameRow } = await supabase
              .from('profiles')
              .select('email')
              .ilike('full_name', identifier)
              .maybeSingle();

            if (nameRow?.email) {
              targetEmail = nameRow.email;
            } else {
              throw new Error('No account found for that username. Please check your username or use your email address.');
            }
          }
        }
      } catch (err) {
        if (err.message?.includes('No account found')) throw err;
        throw new Error('Unable to look up account. Please try again or use your email address.');
      }
    }

    // Attempt real Supabase sign-in
    const { data, error } = await supabase.auth.signInWithPassword({
      email: targetEmail,
      password,
    });

    if (error) throw error;

    if (data?.user) {
      const profile = await this.getProfile(data.user.id);
      return { data, profile, error: null };
    }

    throw new Error('Sign-in failed. Please check your credentials and try again.');
  },

  /**
   * Terminate active session
   */
  async signOut() {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.warn('Sign out warning:', err);
    }
    return { error: null };
  },

  /**
   * Request password reset link with database existence validation
   */
  async resetPasswordForEmail(identifier) {
    const clean = (identifier || '').trim().toLowerCase();
    if (!clean) {
      throw new Error('Please enter your registered email address or username.');
    }

    let targetEmail = clean;

    // Validate account existence against public.profiles database table
    try {
      const isEmail = clean.includes('@');
      let query = supabase.from('profiles').select('id, email, username');

      if (isEmail) {
        query = query.ilike('email', clean);
      } else {
        query = query.ilike('username', clean);
      }

      const { data: profileRow, error: profileErr } = await query.maybeSingle();

      if (!profileRow) {
        // If profile is not found in database, reject fake emails
        if (clean === 'admin' || clean === 'admin@hilaara.com') {
          targetEmail = 'admin@hilaara.com';
        } else if (clean === 'customer' || clean === 'customer@hilaara.com') {
          targetEmail = 'customer@hilaara.com';
        } else {
          throw new Error(
            `No registered account exists for "${clean}". Please double-check your email or create an account.`
          );
        }
      } else {
        targetEmail = profileRow.email;
      }
    } catch (err) {
      if (err.message?.includes('No registered account exists')) {
        throw err;
      }
      console.warn('Password reset profile check note:', err.message);
    }

    const { data, error } = await supabase.auth.resetPasswordForEmail(targetEmail, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (error) throw error;
    return { data, targetEmail, error: null };
  },

  /**
   * Update authenticated user password
   */
  async updatePassword(newPassword) {
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    if (error) throw error;
    return { data, error: null };
  },

  /**
   * Fetch profile from public.profiles table
   */
  async getProfile(userId) {
    if (!userId) return null;

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error) {
        console.warn('Profile fetch note:', error.message);
        return null;
      }

      return data;
    } catch {
      return null;
    }
  },
};

export default authService;

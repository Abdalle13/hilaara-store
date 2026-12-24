import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { supabase } from '../../lib/supabase';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';

export const ProfilePage = () => {
  const { user, profile, updateProfile } = useAuth();
  const toast = useToast();

  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [saving, setSaving] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName((prev) => prev || profile.full_name || profile.username || '');
      setPhone((prev) => prev || profile.phone || '');
    }
  }, [profile]);

  useEffect(() => {
    if (user?.email) {
      setEmail((prev) => prev || user.email);
    }
  }, [user?.email]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fullName.trim()) {
      toast.error('Full name cannot be blank.');
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      toast.error('Please enter a valid email address.');
      return;
    }

    setSaving(true);
    try {
      await updateProfile({
        full_name: fullName.trim(),
        phone: phone.trim(),
      });

      const emailChanged = user?.email && cleanEmail !== user.email.toLowerCase();
      if (emailChanged) {
        const { error: emailErr } = await supabase.auth.updateUser({ email: cleanEmail });
        if (emailErr) throw emailErr;
        toast.success('Profile updated! Check your new email inbox to confirm the email change.');
      } else {
        toast.success('Profile updated successfully.');
      }
    } catch (err) {
      toast.error(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      toast.error('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    setSavingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Password updated successfully.');
    } catch (err) {
      toast.error(err.message || 'Failed to update password.');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-soft-beige pb-4 flex items-center justify-between">
        <div>
          <h2 className="font-serif text-2xl font-medium text-charcoal">Profile Information</h2>
          <p className="text-xs text-muted-text mt-1">Manage your customer credentials, email, and password.</p>
        </div>
        <Badge variant="olive" size="xs">
          Role: {profile?.role || 'Customer'}
        </Badge>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 max-w-xl">
        <Input
          label="Full Name"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />

        <Input
          label="Email Address"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          helperText="Changing your email sends a confirmation link to the new address."
        />

        <Input
          label="Somali Contact Phone"
          value={phone}
          placeholder="+252 61 500 0000"
          onChange={(e) => setPhone(e.target.value)}
          helperText="Used for courier delivery updates and mobile money payments."
        />

        <div className="pt-2">
          <Button type="submit" variant="primary" size="md" isLoading={saving}>
            Save Changes
          </Button>
        </div>
      </form>

      <div className="border-t border-soft-beige pt-6">
        <h3 className="font-serif text-lg font-medium text-charcoal mb-1">Change Password</h3>
        <p className="text-xs text-muted-text mb-4">Update your account password (minimum 8 characters).</p>

        <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-xl">
          <Input
            label="New Password"
            type="password"
            required
            placeholder="••••••••"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <Input
            label="Confirm New Password"
            type="password"
            required
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
          <div className="pt-1">
            <Button type="submit" variant="outline" size="md" isLoading={savingPassword}>
              Update Password
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;

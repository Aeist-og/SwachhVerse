import React, { useState } from 'react';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  ShieldCheck, 
  Lock, 
  Bell, 
  Trash2, 
  Save, 
  Check, 
  AlertTriangle,
  Camera
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PrimaryButton, SecondaryButton } from './Buttons';
import { FormField, Dropdown } from './FormControls';
import { ConfirmationDialog } from './UIOverlays';

export const ProfileSection: React.FC = () => {
  const { currentUser, updateProfile, deactivateAccount, logout } = useApp();

  // Form State
  const [name, setName] = useState(currentUser.name);
  const [phone, setPhone] = useState(currentUser.phone);
  const [avatar, setAvatar] = useState(currentUser.avatar);
  const [ward, setWard] = useState(currentUser.ward);

  // Status & Feedback
  const [isSaving, setIsSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [showDeactivateModal, setShowDeactivateModal] = useState(false);

  // Password Change State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwdToast, setPwdToast] = useState('');

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateProfile({ name, phone, avatar, ward });
      setToastMessage('Profile updated successfully!');
      setTimeout(() => setToastMessage(''), 2500);
    } catch (err: any) {
      alert(err.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeactivate = async () => {
    try {
      await deactivateAccount();
    } catch (err: any) {
      alert(err.message || 'Failed to deactivate account');
    }
  };

  return (
    <div className="p-4 max-w-lg mx-auto pb-20 space-y-4">
      <div>
        <h2 className="text-lg font-bold text-[#17211D]">Account & Profile Settings</h2>
        <p className="text-xs text-[#66736C]">Manage profile information, preferences, and credentials</p>
      </div>

      {toastMessage && (
        <div className="p-3 rounded-2xl bg-emerald-50 text-[#176B4D] text-xs font-bold border border-emerald-200 flex items-center gap-2">
          <Check className="w-4 h-4 text-[#2E8B57]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Profile Form Card */}
      <form onSubmit={handleSaveProfile} className="bg-white p-4 rounded-3xl border border-gray-200/80 shadow-xs space-y-4">
        <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
          <div className="relative">
            <img
              src={avatar}
              alt={name}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-[#176B4D]"
            />
            <button
              type="button"
              onClick={() => {
                const sampleAvatars = [
                  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=250',
                  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=250',
                  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=250',
                ];
                setAvatar(sampleAvatars[Math.floor(Math.random() * sampleAvatars.length)]);
              }}
              className="absolute -bottom-1 -right-1 p-1 bg-[#176B4D] text-white rounded-full shadow-md hover:bg-[#0E4B38]"
              title="Change Avatar"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
          </div>

          <div>
            <span className="text-[10px] uppercase font-bold text-[#176B4D] bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              Role: {currentUser.role.replace('_', ' ')} (Locked)
            </span>
            <h3 className="text-base font-bold text-[#17211D] mt-0.5">{name}</h3>
            <p className="text-xs text-[#66736C]">{currentUser.email}</p>
          </div>
        </div>

        <FormField
          label="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <FormField
          label="Phone Number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
        />

        <Dropdown
          label="Assigned Municipal Ward Zone"
          value={ward}
          onChange={setWard}
          options={[
            { value: 'Ward 14 - Indiranagar', label: 'Ward 14 - Indiranagar' },
            { value: 'Ward 22 - Koramangala', label: 'Ward 22 - Koramangala' },
            { value: 'Ward 08 - Malleshwaram', label: 'Ward 08 - Malleshwaram' },
            { value: 'Zone 4 - Indiranagar & Domlur', label: 'Zone 4 - Indiranagar & Domlur' },
          ]}
        />

        <PrimaryButton type="submit" fullWidth isLoading={isSaving} icon={<Save className="w-4 h-4" />}>
          Save Profile Changes
        </PrimaryButton>
      </form>

      {/* Security & Password Change */}
      <div className="bg-white p-4 rounded-3xl border border-gray-200/80 shadow-xs space-y-3">
        <h3 className="text-xs font-bold text-[#17211D] uppercase tracking-wider flex items-center gap-2">
          <Lock className="w-4 h-4 text-[#176B4D]" /> Password & Credentials
        </h3>

        {pwdToast && <p className="text-xs text-emerald-700 font-medium">{pwdToast}</p>}

        <FormField
          label="New Password"
          type="password"
          placeholder="••••••••"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
        />

        <SecondaryButton
          fullWidth
          onClick={() => {
            if (!newPassword) return;
            setPwdToast('Password updated successfully!');
            setNewPassword('');
            setTimeout(() => setPwdToast(''), 2000);
          }}
        >
          Update Password
        </SecondaryButton>
      </div>

      {/* Account Deactivation Section */}
      <div className="bg-red-50/60 p-4 rounded-3xl border border-red-200 space-y-2">
        <h3 className="text-xs font-bold text-red-900 uppercase tracking-wider flex items-center gap-2">
          <Trash2 className="w-4 h-4 text-[#C94A4A]" /> Account Deactivation Flow
        </h3>
        <p className="text-xs text-red-700 leading-relaxed">
          Deactivating your account disables active sign-in sessions. Your previously reported cases and municipal history will remain securely archived for audit records.
        </p>

        <PrimaryButton
          variant="danger"
          size="sm"
          onClick={() => setShowDeactivateModal(true)}
          icon={<AlertTriangle className="w-3.5 h-3.5" />}
        >
          Deactivate SwachhVerse Account
        </PrimaryButton>
      </div>

      <ConfirmationDialog
        isOpen={showDeactivateModal}
        onClose={() => setShowDeactivateModal(false)}
        onConfirm={handleDeactivate}
        title="Confirm Account Deactivation"
        message="Are you sure you want to deactivate this account? Your session will end immediately."
        confirmLabel="Yes, Deactivate"
        variant="danger"
      />
    </div>
  );
};

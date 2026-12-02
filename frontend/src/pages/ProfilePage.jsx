import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAtlas } from '../context/AtlasContext';
import { authAPI } from '../services/api';

const AVATARS = ['🧭', '🗺️', '🌍', '🔭', '⛵', '🛰️', '🌋', '🏛️'];

export default function ProfilePage() {
  const { user, isAuthenticated, updateProfile, logout } = useAuth();
  const { savedCountryKeys, showToast } = useAtlas();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [selectedAvatar, setSelectedAvatar] = useState(user?.avatar || '🧭');
  const [saving, setSaving] = useState(false);

  if (!isAuthenticated || !user) {
    return (
      <main className="max-w-md mx-auto px-gutter-mobile pt-12 text-center space-y-4">
        <div className="p-8 bg-surface-container-lowest rounded-2xl border border-outline-variant/30 space-y-4">
          <span className="material-symbols-outlined text-5xl text-outline">account_circle</span>
          <h2 className="text-headline-sm font-bold text-on-surface">Sign In to View Profile</h2>
          <p className="text-body-sm text-on-surface-variant">Please authenticate to manage your cartographer profile and expedition stats.</p>
          <Link
            to="/login"
            className="inline-block px-5 py-2.5 rounded-xl bg-primary-container text-on-primary font-semibold text-label-md hover:bg-secondary transition-colors"
          >
            Go to Sign In
          </Link>
        </div>
      </main>
    );
  }

  async function handleUpdateProfile(e) {
    e.preventDefault();
    if (!name.trim()) return;

    setSaving(true);
    try {
      const updated = await updateProfile({
        name: name.trim(),
        avatar: selectedAvatar,
      });
      if (updated) {
        showToast('Profile updated successfully!');
      }
    } catch (err) {
      showToast(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="max-w-3xl mx-auto px-gutter-mobile md:px-gutter pt-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-outline-variant/30">
        <div>
          <span className="text-label-md text-secondary font-bold tracking-wider">CARTOGRAPHER DOSSIER</span>
          <h1 className="text-[28px] md:text-headline-lg font-bold text-on-surface">Explorer Profile</h1>
          <p className="text-body-sm text-on-surface-variant">Manage your credentials, insignia, and expedition achievements.</p>
        </div>
        <button
          onClick={() => {
            logout();
            navigate('/');
            showToast('Signed out of Atlas');
          }}
          className="self-start sm:self-center flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 text-label-md font-semibold transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]">logout</span>
          <span>Sign Out</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/30">
          <span className="text-[11px] text-outline font-semibold uppercase">ROLE</span>
          <div className="text-title-md font-bold text-on-surface capitalize mt-0.5">{user.role || 'Explorer'}</div>
        </div>
        <div className="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/30">
          <span className="text-[11px] text-outline font-semibold uppercase">TOTAL XP</span>
          <div className="text-title-md font-bold text-secondary mt-0.5">{user.xp || 100} XP</div>
        </div>
        <div className="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/30">
          <span className="text-[11px] text-outline font-semibold uppercase">ACTIVE STREAK</span>
          <div className="text-title-md font-bold text-amber-700 mt-0.5">🔥 {user.streak || 5} Days</div>
        </div>
        <div className="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/30">
          <span className="text-[11px] text-outline font-semibold uppercase">SAVED COUNTRIES</span>
          <div className="text-title-md font-bold text-emerald-700 mt-0.5">{savedCountryKeys.size}</div>
        </div>
      </div>

      {/* Edit Profile Card */}
      <div className="p-6 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-sm space-y-5">
        <h3 className="text-title-md font-bold text-on-surface">Personal Information</h3>

        <form onSubmit={handleUpdateProfile} className="space-y-4">
          {/* Avatar Selector */}
          <div className="space-y-2">
            <label className="text-label-md font-semibold text-on-surface block">Explorer Insignia</label>
            <div className="flex items-center gap-2 flex-wrap">
              {AVATARS.map((av) => (
                <button
                  key={av}
                  type="button"
                  onClick={() => setSelectedAvatar(av)}
                  className={`w-11 h-11 text-2xl rounded-xl border flex items-center justify-center transition-all ${
                    selectedAvatar === av
                      ? 'bg-secondary-fixed border-secondary scale-105 shadow-sm'
                      : 'bg-surface-container-low border-outline-variant/30 hover:bg-surface-container'
                  }`}
                >
                  {av}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-label-md font-semibold text-on-surface">Display Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface text-body-md focus:border-secondary outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-label-md font-semibold text-on-surface">Email (Read Only)</label>
              <input
                type="email"
                disabled
                value={user.email}
                className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container border border-outline-variant/30 text-outline text-body-md cursor-not-allowed"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-primary-container text-on-primary font-semibold text-label-md hover:bg-secondary transition-all shadow-sm"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Link
          to="/tasks"
          className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/30 flex items-center justify-between hover:bg-surface-container transition-colors"
        >
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-secondary text-2xl">assignment</span>
            <div>
              <h4 className="text-title-md font-bold text-on-surface">My Research Tasks</h4>
              <p className="text-body-sm text-outline">Manage assigned country expeditions</p>
            </div>
          </div>
          <span className="material-symbols-outlined text-outline">arrow_forward</span>
        </Link>

        <Link
          to="/saved"
          className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/30 flex items-center justify-between hover:bg-surface-container transition-colors"
        >
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-secondary text-2xl">bookmark</span>
            <div>
              <h4 className="text-title-md font-bold text-on-surface">Saved Country Atlas</h4>
              <p className="text-body-sm text-outline">Review highlights &amp; export JSON</p>
            </div>
          </div>
          <span className="material-symbols-outlined text-outline">arrow_forward</span>
        </Link>
      </div>
    </main>
  );
}

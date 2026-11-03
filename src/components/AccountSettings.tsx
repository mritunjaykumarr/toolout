"use client";

import { useState } from "react";
import {
  AlertCircle,
  Camera,
  Check,
  CheckCircle2,
  Globe,
  Loader2,
  Lock,
  Mail,
  Save,
  Shield,
  Sparkles,
  User,
} from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useAuth, normalizeProviderName } from "./AuthProvider";
import { ProviderBadge, ProviderIcon, PROVIDER_LABELS, type AuthProviderType } from "./AuthProviderIcon";

const AVATAR_PRESETS = [
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
];

export default function AccountSettings() {
  const { user, username, avatarUrl, authProvider, setActiveProvider, refreshUser } = useAuth();
  const supabase = getSupabaseBrowserClient();

  const linkedProviders: AuthProviderType[] = Array.from(
    new Set(
      (user?.identities || [])
        .map((id) => normalizeProviderName(id.provider))
        .concat(authProvider)
        .filter((p): p is AuthProviderType => Boolean(p) && p !== "email")
    )
  );

  const currentFullName =
    (user?.user_metadata?.full_name as string) ||
    (user?.user_metadata?.name as string) ||
    "";
  const currentUsername =
    (user?.user_metadata?.username as string) ||
    username ||
    user?.email?.split("@")[0] ||
    "";
  const currentBio = (user?.user_metadata?.bio as string) || "";
  const currentAvatar = avatarUrl || "";

  const [fullName, setFullName] = useState(currentFullName);
  const [uname, setUname] = useState(currentUsername);
  const [bio, setBio] = useState(currentBio);
  const [avatar, setAvatar] = useState(currentAvatar);
  const [syncEnabled, setSyncEnabled] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);

  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const { error } = await supabase.auth.updateUser({
        data: {
          full_name: fullName.trim(),
          name: fullName.trim(),
          username: uname.trim().toLowerCase(),
          bio: bio.trim(),
          avatar_url: avatar.trim() || null,
          sync_enabled: syncEnabled,
          email_alerts: emailAlerts,
        },
      });

      if (error) {
        setErrorMsg(error.message);
        setSaving(false);
        return;
      }

      await refreshUser();
      setSuccessMsg("Profile settings updated successfully!");
      setSaving(false);

      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to update profile.");
      setSaving(false);
    }
  };

  const initial = (fullName || uname || user?.email || "U").charAt(0).toUpperCase();

  return (
    <div className="account-settings-container">
      <div className="settings-header">
        <div>
          <h2>Account &amp; Profile Settings</h2>
          <p>Manage your public identity, account preferences, and workspace settings.</p>
        </div>
      </div>

      {successMsg && (
        <div className="settings-alert is-success" role="alert">
          <CheckCircle2 size={16} />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="settings-alert is-error" role="alert">
          <AlertCircle size={16} />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSaveProfile} className="settings-form">
        {/* Avatar Section */}
        <div className="settings-card">
          <h3 className="settings-card-title">Profile Picture</h3>
          <p className="settings-card-sub">This picture is shown in the header, workspace, and public tools.</p>

          <div className="settings-avatar-row">
            <div className="avatar-preview-wrapper">
              <div className="avatar-preview-box">
                {avatar ? (
                  <img src={avatar} alt="Profile preview" className="avatar-preview-img" />
                ) : (
                  <div className="avatar-preview-fallback">{initial}</div>
                )}
              </div>
              <ProviderBadge
                provider={authProvider}
                size={22}
                iconSize={13}
                className="settings-avatar-badge"
              />
            </div>

            <div className="avatar-actions">
              <label className="avatar-url-label">
                <span>Avatar Image URL</span>
                <input
                  type="url"
                  placeholder="https://example.com/avatar.jpg"
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  className="settings-input"
                />
              </label>

              <div className="preset-avatars-wrap">
                <span className="preset-title">Or pick a quick avatar:</span>
                <div className="preset-list">
                  {AVATAR_PRESETS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setAvatar(preset)}
                      className={`preset-btn ${avatar === preset ? "is-selected" : ""}`}
                    >
                      <img src={preset} alt={`Preset ${idx + 1}`} />
                    </button>
                  ))}
                  {avatar && (
                    <button
                      type="button"
                      onClick={() => setAvatar("")}
                      className="preset-clear-btn"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Details */}
        <div className="settings-card">
          <h3 className="settings-card-title">Personal Details</h3>
          <p className="settings-card-sub">Update your display name and unique workspace handle.</p>

          <div className="settings-grid-2">
            <label className="settings-field">
              <span className="field-label">Full Name</span>
              <div className="input-with-icon">
                <User size={15} className="field-icon" />
                <input
                  type="text"
                  placeholder="e.g. Mritunjay Kumar"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="settings-input"
                />
              </div>
            </label>

            <label className="settings-field">
              <span className="field-label">Username / Workspace Handle</span>
              <div className="input-with-icon">
                <span className="field-prefix">@</span>
                <input
                  type="text"
                  placeholder="username"
                  value={uname}
                  onChange={(e) => setUname(e.target.value)}
                  className="settings-input"
                  required
                />
              </div>
            </label>
          </div>

          <label className="settings-field">
            <span className="field-label">Email Address</span>
            <div className="input-with-icon is-readonly">
              <Mail size={15} className="field-icon" />
              <input
                type="email"
                value={user?.email || ""}
                disabled
                className="settings-input is-disabled"
              />
              <span className="badge-verified">
                <Shield size={11} /> Verified
              </span>
            </div>
            <span className="field-hint">Email is linked to your authentication provider.</span>
          </label>

          {/* Connected Authentication Provider Card */}
          <div className="connected-provider-banner">
            <div className="connected-provider-icon">
              <ProviderIcon provider={authProvider} size={20} />
            </div>
            <div className="connected-provider-text">
              <span className="connected-provider-title">Authenticated via {PROVIDER_LABELS[authProvider]}</span>
              <span className="connected-provider-sub">
                {authProvider === "email"
                  ? "Your account is secured with email and password."
                  : `Your account and profile picture are linked through ${PROVIDER_LABELS[authProvider]}.`}
              </span>

              {linkedProviders.length > 1 && (
                <div className="provider-switch-row">
                  <span className="switch-label">Linked sign-in providers:</span>
                  <div className="provider-switch-buttons">
                    {linkedProviders.map((lp) => (
                      <button
                        key={lp}
                        type="button"
                        onClick={() => setActiveProvider(lp)}
                        className={`provider-switch-btn ${lp === authProvider ? "is-active" : ""}`}
                        title={`Switch active display to ${PROVIDER_LABELS[lp]}`}
                      >
                        <ProviderIcon provider={lp} size={13} />
                        <span>{PROVIDER_LABELS[lp]}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <span className="connected-provider-pill">Connected</span>
          </div>

          <label className="settings-field">
            <span className="field-label">Bio / Headline</span>
            <textarea
              rows={3}
              placeholder="Tell others a bit about what you build..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="settings-textarea"
            />
          </label>
        </div>

        {/* Preferences */}
        <div className="settings-card">
          <h3 className="settings-card-title">Workspace Preferences</h3>
          <p className="settings-card-sub">Control automated cloud syncing and tool activity.</p>

          <div className="preference-toggle-row">
            <div className="pref-copy">
              <span className="pref-name">Cloud Sync Across Devices</span>
              <span className="pref-sub">Automatically save bookmarks, recent tool history, and preferences to Cloud.</span>
            </div>
            <button
              type="button"
              onClick={() => setSyncEnabled((v) => !v)}
              className={`toggle-switch ${syncEnabled ? "is-on" : ""}`}
              role="switch"
              aria-checked={syncEnabled}
            >
              <span className="switch-thumb" />
            </button>
          </div>

          <div className="preference-toggle-row">
            <div className="pref-copy">
              <span className="pref-name">Email &amp; In-App Notifications</span>
              <span className="pref-sub">Receive announcements when new utilities, AI tools, and generators release.</span>
            </div>
            <button
              type="button"
              onClick={() => setEmailAlerts((v) => !v)}
              className={`toggle-switch ${emailAlerts ? "is-on" : ""}`}
              role="switch"
              aria-checked={emailAlerts}
            >
              <span className="switch-thumb" />
            </button>
          </div>
        </div>

        {/* Save Bar */}
        <div className="settings-actions-bar">
          <button
            type="submit"
            disabled={saving}
            className="btn-save-settings"
          >
            {saving ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                <span>Saving Profile...</span>
              </>
            ) : (
              <>
                <Save size={15} />
                <span>Save Changes</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}


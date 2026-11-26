import React, { useState, useEffect } from 'react';
import { UserPlus, Mail, Trash2, Clock, CheckCircle, XCircle, Crown, Users, Wrench, Home, Briefcase } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useFirebaseApi } from '../../api/client';

const ROLES = [
  { id: 'manager', label: 'Property Manager', emoji: '🏢', desc: 'Can manage properties, tenants, maintenance' },
  { id: 'agent', label: 'Real Estate Agent', emoji: '💼', desc: 'Can manage marketplace listings and leads' },
  { id: 'staff', label: 'Maintenance Staff', emoji: '🔧', desc: 'Can view & update maintenance requests' },
  { id: 'tenant', label: 'Tenant', emoji: '🏠', desc: 'Tenant portal access — pay rent, submit tickets' },
];

const STATUS_STYLES = {
  pending: { color: 'text-amber-600 bg-amber-50 border-amber-200', icon: Clock, label: 'Pending' },
  accepted: { color: 'text-green-600 bg-green-50 border-green-200', icon: CheckCircle, label: 'Accepted' },
  declined: { color: 'text-red-600 bg-red-50 border-red-200', icon: XCircle, label: 'Declined' },
};

export default function InviteMembersPage() {
  const { user, organization, role } = useAuth();
  const fb = useFirebaseApi();

  const [invitations, setInvitations] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('manager');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const isOwner = role === 'owner';

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const invites = await fb.getInvitations();
      setInvitations(invites);
      // Members from organization
      setMembers(organization?.members || []);
    } catch (err) {
      setError('Failed to load team data.');
    } finally {
      setLoading(false);
    }
  }

  async function handleInvite(e) {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    setSending(true);
    setError('');
    setSuccess('');
    try {
      await fb.inviteMember(inviteEmail.trim().toLowerCase(), inviteRole);
      setSuccess(`Invitation sent to ${inviteEmail}! They'll see it when they sign up or log in.`);
      setInviteEmail('');
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to send invitation.');
    } finally {
      setSending(false);
    }
  }

  async function handleDeleteInvite(inviteId) {
    if (!window.confirm('Cancel this invitation?')) return;
    try {
      await fb.deleteInvitation(inviteId);
      setInvitations(prev => prev.filter(i => i.id !== inviteId));
    } catch (err) {
      setError('Failed to cancel invitation.');
    }
  }

  async function handleRemoveMember(memberUid) {
    if (!window.confirm('Remove this team member from your organization?')) return;
    try {
      await fb.removeOrgMember(memberUid);
      setMembers(prev => prev.filter(m => m.uid !== memberUid));
    } catch (err) {
      setError(err.message || 'Failed to remove member.');
    }
  }

  if (!isOwner) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-2">
          <Crown size={40} className="mx-auto text-[#c9a84c] opacity-50" />
          <p className="text-[#355b60] font-bold">Owner Access Only</p>
          <p className="text-xs text-[#6e8c90]">Only the organization owner can manage team invitations.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="font-['Manrope'] text-xl font-extrabold text-[#0b2e33] flex items-center gap-2">
          <Users size={22} className="text-[#3b7b82]" /> Team & Invitations
        </h1>
        <p className="text-xs text-[#6e8c90] mt-0.5">
          Invite managers, agents, or staff to collaborate on <b>{organization?.name}</b>
        </p>
      </div>

      {/* Invite Form */}
      <div className="bg-white rounded-3xl border border-[#e3eded] shadow-sm p-6">
        <h2 className="font-['Manrope'] font-bold text-sm text-[#0b2e33] mb-4 flex items-center gap-2">
          <UserPlus size={16} className="text-[#3b7b82]" /> Invite a Team Member
        </h2>

        {error && <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">{error}</div>}
        {success && <div className="mb-4 p-3 rounded-xl bg-green-50 border border-green-200 text-green-700 text-xs">{success}</div>}

        <form onSubmit={handleInvite} className="space-y-4">
          {/* Role selection */}
          <div className="grid grid-cols-2 gap-2">
            {ROLES.map(r => (
              <button
                key={r.id}
                type="button"
                onClick={() => setInviteRole(r.id)}
                className={`p-3 rounded-2xl border text-left transition ${
                  inviteRole === r.id
                    ? 'border-[#0b2e33] bg-[#eaf4f4]'
                    : 'border-[#dce6e7] hover:bg-[#f6fafa]'
                }`}
              >
                <span className="text-base">{r.emoji}</span>
                <span className="block text-xs font-bold text-[#0b2e33] mt-1">{r.label}</span>
                <span className="block text-[10px] text-[#6e8c90] leading-tight">{r.desc}</span>
              </button>
            ))}
          </div>

          {/* Email + Send */}
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Mail size={15} className="absolute left-3.5 top-3 text-[#79999c]" />
              <input
                type="email"
                required
                placeholder="colleague@email.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#dce6e7] text-xs text-[#0b2e33] outline-none focus:border-[#0b2e33]"
              />
            </div>
            <button
              type="submit"
              disabled={sending}
              className="px-5 py-2.5 rounded-xl bg-[#0b2e33] text-white font-bold text-xs hover:bg-[#15464c] transition disabled:opacity-50 whitespace-nowrap flex items-center gap-1.5"
            >
              <UserPlus size={14} /> {sending ? 'Sending...' : 'Send Invite'}
            </button>
          </div>

          <p className="text-[10px] text-[#9ab5b8]">
            💡 The person will be automatically added to your organization when they sign up or log in with this email.
          </p>
        </form>
      </div>

      {/* Sent Invitations */}
      <div className="bg-white rounded-3xl border border-[#e3eded] shadow-sm p-6">
        <h2 className="font-['Manrope'] font-bold text-sm text-[#0b2e33] mb-4">
          📨 Sent Invitations ({invitations.length})
        </h2>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="w-6 h-6 rounded-full border-2 border-[#0b2e33] border-t-transparent animate-spin" />
          </div>
        ) : invitations.length === 0 ? (
          <p className="text-xs text-[#9ab5b8] text-center py-6">No invitations sent yet</p>
        ) : (
          <div className="space-y-2.5">
            {invitations.map(invite => {
              const style = STATUS_STYLES[invite.status] || STATUS_STYLES.pending;
              const Icon = style.icon;
              const roleInfo = ROLES.find(r => r.id === invite.role);
              return (
                <div key={invite.id} className="flex items-center justify-between p-3.5 rounded-2xl border border-[#f0f5f5] bg-[#fafcfc]">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{roleInfo?.emoji || '👤'}</span>
                    <div>
                      <p className="text-xs font-bold text-[#0b2e33]">{invite.email}</p>
                      <p className="text-[10px] text-[#6e8c90]">{roleInfo?.label || invite.role}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`flex items-center gap-1 text-[10px] font-semibold px-2 py-1 rounded-full border ${style.color}`}>
                      <Icon size={11} /> {style.label}
                    </span>
                    {invite.status === 'pending' && (
                      <button
                        onClick={() => handleDeleteInvite(invite.id)}
                        className="p-1.5 rounded-lg text-red-400 hover:bg-red-50 transition"
                        title="Cancel invitation"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Current Team Members */}
      <div className="bg-white rounded-3xl border border-[#e3eded] shadow-sm p-6">
        <h2 className="font-['Manrope'] font-bold text-sm text-[#0b2e33] mb-4">
          👥 Current Team ({members.length})
        </h2>
        {members.length === 0 ? (
          <p className="text-xs text-[#9ab5b8] text-center py-6">No team members yet</p>
        ) : (
          <div className="space-y-2.5">
            {members.map(member => (
              <div key={member.uid} className="flex items-center justify-between p-3.5 rounded-2xl border border-[#f0f5f5] bg-[#fafcfc]">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#eaf4f4] flex items-center justify-center">
                    <span className="text-sm">
                      {member.role === 'owner' ? '👑' : member.role === 'manager' ? '🏢' : member.role === 'staff' ? '🔧' : '👤'}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#0b2e33]">{member.uid === user?.uid ? 'You (Owner)' : member.uid}</p>
                    <p className="text-[10px] text-[#6e8c90] capitalize">{member.role}</p>
                  </div>
                </div>
                {member.uid !== user?.uid && member.role !== 'owner' && (
                  <button
                    onClick={() => handleRemoveMember(member.uid)}
                    className="p-1.5 rounded-lg text-red-400 hover:bg-red-50 transition"
                    title="Remove member"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

import React, { useEffect, useState, useCallback } from 'react';
import { Users, UserPlus, Trophy, Send, Plus, LogIn, Check, X, Flag } from 'lucide-react';
import AppLayout from '../layouts/AppLayout';
import { categoryService, socialService } from '../services/domainServices';
import { useToast } from '../context/ToastContext';

export default function SocialPage() {
  const [tab, setTab] = useState('groups');
  const [friendsData, setFriendsData] = useState({ friends: [], pendingRequests: [] });
  const [searchQ, setSearchQ] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [categories, setCategories] = useState([]);
  const [newGroup, setNewGroup] = useState({ name: '', description: '', maxParticipants: 20 });
  const [joinCode, setJoinCode] = useState('');
  const [newChallenge, setNewChallenge] = useState({ name: '', objective: '', categoryId: '', dailyTarget: 2, durationDays: 90 });
  const [msgText, setMsgText] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [groupInvites, setGroupInvites] = useState([]);
  const { addToast } = useToast();

  const openGroup = useCallback(async (groupId) => {
    try {
      const [detail, invs] = await Promise.all([
        socialService.getGroupDetails(groupId),
        socialService.getGroupInvitations(groupId).catch(() => []),
      ]);
      setSelectedGroup(detail);
      setGroupInvites(invs || []);
    } catch {
      addToast('Failed to load group', 'error');
    }
  }, [addToast]);

  const loadAll = useCallback(async () => {
    try {
      const [fr, gr, cats] = await Promise.all([
        socialService.getFriends(),
        socialService.getGroups(),
        categoryService.getAll(),
      ]);
      setFriendsData(fr);
      setGroups(gr);
      setCategories(cats);
      if (cats.length > 0 && !newChallenge.categoryId) {
        setNewChallenge((c) => ({ ...c, categoryId: cats[0].id }));
      }
      if (gr.length > 0) {
        const requestedId = Number(new URLSearchParams(window.location.search).get('groupId'));
        const target = gr.find((g) => g.id === requestedId) || gr[0];
        setSelectedGroup((prev) => {
          if (!prev || (requestedId && prev.id !== requestedId)) {
            openGroup(target.id);
          }
          return prev;
        });
      }
    } catch {
      addToast('Failed to load social data', 'error');
    }
  }, [addToast, openGroup]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleInviteByEmail = async (e) => {
    e.preventDefault();
    if (!selectedGroup || !inviteEmail.trim()) return;
    try {
      await socialService.inviteByEmail(selectedGroup.id, inviteEmail.trim());
      addToast('Email invitation sent!');
      setInviteEmail('');
      const invs = await socialService.getGroupInvitations(selectedGroup.id);
      setGroupInvites(invs || []);
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not send invitation', 'error');
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (searchQ.trim().length < 2) return;
    const res = await socialService.searchUsers(searchQ);
    setSearchResults(res);
  };

  const handleAddFriend = async (username) => {
    try {
      await socialService.sendFriendRequest(username);
      addToast(`Friend request sent to @${username}`);
      loadAll();
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not send request', 'error');
    }
  };

  const handleFriendshipAction = async (id, action) => {
    await socialService.updateFriendship(id, action);
    addToast(`Updated request (${action})`);
    loadAll();
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    try {
      const created = await socialService.createGroup(newGroup);
      addToast(`Group created! Invite code: ${created.inviteCode}`);
      setNewGroup({ name: '', description: '', maxParticipants: 20 });
      await loadAll();
      openGroup(created.id);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to create group', 'error');
    }
  };

  const handleJoinGroup = async (e) => {
    e.preventDefault();
    try {
      const joined = await socialService.joinGroup(joinCode);
      addToast(`Joined ${joined.name}!`);
      setJoinCode('');
      await loadAll();
      openGroup(joined.id);
    } catch (err) {
      addToast(err.response?.data?.message || 'Invalid invite code', 'error');
    }
  };

  const handleCreateGroupChallenge = async (e) => {
    e.preventDefault();
    if (!selectedGroup) return;
    try {
      await socialService.createGroupChallenge(selectedGroup.id, newChallenge);
      addToast('Group challenge created!');
      setNewChallenge({ ...newChallenge, name: '', objective: '' });
      openGroup(selectedGroup.id);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to create challenge', 'error');
    }
  };

  const handleCheckIn = async (gc) => {
    try {
      await socialService.checkInGroupChallenge(gc.id, { tasksCompleted: gc.dailyTarget, isRestDay: false });
      addToast('Daily check-in recorded & leaderboard updated!');
      openGroup(selectedGroup.id);
    } catch (err) {
      addToast(err.response?.data?.message || 'Check-in failed', 'error');
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!msgText.trim() || !selectedGroup) return;
    await socialService.postGroupMessage(selectedGroup.id, msgText);
    setMsgText('');
    openGroup(selectedGroup.id);
  };

  return (
    <AppLayout title="Friends & Squads">
      <div className="d-flex flex-wrap gap-2 mb-4">
        <button type="button" onClick={() => setTab('groups')} className={`btn btn-sm ${tab === 'groups' ? 'btn-primary' : 'btn-outline-secondary'}`}>
          <Users size={16} /> Challenge Squads ({groups.length})
        </button>
        <button type="button" onClick={() => setTab('friends')} className={`btn btn-sm ${tab === 'friends' ? 'btn-primary' : 'btn-outline-secondary'}`}>
          <UserPlus size={16} /> Friends ({friendsData.friends.length})
        </button>
      </div>

      {tab === 'friends' ? (
        <div className="row g-4">
          <div className="col-12 col-lg-5">
            <div className="saas-card mb-4">
              <h6 className="fw-bold mb-3">Find Friends by Username</h6>
              <form onSubmit={handleSearch} className="d-flex gap-2 mb-3">
                <input className="form-control" placeholder="Search @username or name..." value={searchQ} onChange={(e) => setSearchQ(e.target.value)} />
                <button type="submit" className="btn btn-primary">Search</button>
              </form>
              <div className="d-flex flex-column gap-2">
                {searchResults.map((u) => (
                  <div key={u.id} className="p-2 rounded-3 d-flex justify-content-between align-items-center" style={{ background: 'var(--bg-surface-alt)' }}>
                    <div>
                      <div className="fw-semibold small">{u.fullName}</div>
                      <div className="small text-muted">@{u.username} • Lvl {u.levelNum}</div>
                    </div>
                    <button type="button" onClick={() => handleAddFriend(u.username)} className="btn btn-sm btn-primary">Add</button>
                  </div>
                ))}
              </div>
            </div>

            {friendsData.pendingRequests.length > 0 && (
              <div className="saas-card">
                <h6 className="fw-bold mb-3">Pending Requests</h6>
                <div className="d-flex flex-column gap-2">
                  {friendsData.pendingRequests.map((r) => (
                    <div key={r.friendshipId} className="p-2 rounded-3 d-flex justify-content-between align-items-center" style={{ background: 'var(--bg-surface-alt)' }}>
                      <div className="small fw-semibold">{r.fullName} (@{r.username})</div>
                      <div className="d-flex gap-1">
                        <button type="button" onClick={() => handleFriendshipAction(r.friendshipId, 'ACCEPT')} className="btn btn-sm btn-success"><Check size={14} /></button>
                        <button type="button" onClick={() => handleFriendshipAction(r.friendshipId, 'REMOVE')} className="btn btn-sm btn-outline-danger"><X size={14} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="col-12 col-lg-7">
            <div className="saas-card">
              <h6 className="fw-bold mb-3">Your Friends</h6>
              {friendsData.friends.length === 0 ? (
                <p className="small text-muted mb-0">Search for friends by username to start competing together.</p>
              ) : (
                <div className="row g-2">
                  {friendsData.friends.map((f) => (
                    <div key={f.id} className="col-12 col-sm-6">
                      <div className="p-3 rounded-3 d-flex justify-content-between align-items-center" style={{ background: 'var(--bg-surface-alt)' }}>
                        <div>
                          <div className="fw-bold small">{f.fullName}</div>
                          <div className="small text-muted">@{f.username} • {f.xpPoints} XP</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => socialService.report({ reportedUserId: f.id, reason: 'User report' }).then(() => addToast('Report submitted'))}
                          className="btn btn-sm btn-link text-muted p-1"
                          title="Report user"
                        >
                          <Flag size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="row g-4">
          <div className="col-12 col-lg-4">
            <div className="saas-card mb-3">
              <h6 className="fw-bold mb-2">Join Squad via Invite Code</h6>
              <form onSubmit={handleJoinGroup} className="d-flex gap-2">
                <input className="form-control" placeholder="90DC-XXXXXX" value={joinCode} onChange={(e) => setJoinCode(e.target.value)} required />
                <button type="submit" className="btn btn-primary"><LogIn size={16} /></button>
              </form>
            </div>

            <div className="saas-card mb-3">
              <h6 className="fw-bold mb-3">Your Squads</h6>
              <div className="d-flex flex-column gap-2">
                {groups.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => openGroup(g.id)}
                    className={`btn text-start ${selectedGroup?.id === g.id ? 'btn-primary' : 'btn-outline-secondary'}`}
                  >
                    <div className="w-100 d-flex justify-content-between align-items-center">
                      <span className="fw-bold">{g.name}</span>
                      <span className="small opacity-75">{g.memberCount}/{g.maxParticipants}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="saas-card">
              <h6 className="fw-bold mb-3">Create Private Squad</h6>
              <form onSubmit={handleCreateGroup} className="d-flex flex-column gap-2">
                <input className="form-control" placeholder="Squad name" value={newGroup.name} onChange={(e) => setNewGroup({ ...newGroup, name: e.target.value })} required />
                <input className="form-control" placeholder="Description" value={newGroup.description} onChange={(e) => setNewGroup({ ...newGroup, description: e.target.value })} />
                <button type="submit" className="btn btn-primary btn-sm"><Plus size={15} /> Create Squad</button>
              </form>
            </div>
          </div>

          <div className="col-12 col-lg-8">
            {!selectedGroup ? (
              <div className="saas-card text-center py-5 text-muted small">
                Select or create a squad to view group challenges, leaderboards, and chat.
              </div>
            ) : (
              <div className="d-flex flex-column gap-4">
                <div className="saas-card">
                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                    <h4 className="fw-bold mb-0">{selectedGroup.name}</h4>
                    <span className="badge rounded-pill bg-primary px-3 py-2 user-select-all">
                      Invite: {selectedGroup.inviteCode}
                    </span>
                  </div>
                  <p className="small text-muted mb-3">{selectedGroup.description || 'Private 90DC accountability squad'}</p>
                  <form onSubmit={handleInviteByEmail} className="d-flex flex-wrap gap-2 mb-2">
                    <input
                      type="email"
                      className="form-control form-control-sm"
                      style={{ maxWidth: 280 }}
                      placeholder="Invite friend by email..."
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      required
                    />
                    <button type="submit" className="btn btn-sm btn-outline-primary">Send Email Invite</button>
                  </form>
                  {groupInvites.length > 0 && (
                    <div className="d-flex flex-wrap gap-2 mt-2">
                      {groupInvites.slice(0, 5).map((inv) => (
                        <span key={inv.id} className="badge rounded-pill text-bg-light border text-dark">
                          {inv.inviteeEmail} • {inv.status}
                          {inv.status === 'PENDING' && (
                            <button
                              type="button"
                              className="btn btn-link btn-sm p-0 ms-2 text-primary text-decoration-none"
                              onClick={() => socialService.resendInvitation(inv.id).then(() => addToast('Invitation resent!')).catch((e) => addToast(e.response?.data?.message || 'Wait before resending', 'error'))}
                            >
                              Resend
                            </button>
                          )}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Group Challenges & Fair Leaderboard */}
                {selectedGroup.challenges.map((gc) => (
                  <div key={gc.id} className="saas-card">
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                      <div>
                        <span className="badge rounded-pill mb-1" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}>
                          {gc.categoryName} • Target {gc.dailyTarget}/day
                        </span>
                        <h5 className="fw-bold mb-0">{gc.name}</h5>
                      </div>
                      <button type="button" onClick={() => handleCheckIn(gc)} className="btn btn-success btn-sm">
                        <Check size={15} /> Daily Check-In
                      </button>
                    </div>

                    <h6 className="small fw-bold mb-2 d-flex align-items-center gap-1">
                      <Trophy size={15} color="#f59e0b" /> Normalized Fair Leaderboard
                    </h6>
                    <div className="table-responsive">
                      <table className="table table-sm align-middle mb-0" style={{ color: 'var(--text-primary)' }}>
                        <thead>
                          <tr className="small text-muted">
                            <th>Rank</th>
                            <th>Participant</th>
                            <th>Active Days</th>
                            <th>Fair Score</th>
                          </tr>
                        </thead>
                        <tbody>
                          {gc.leaderboard.map((row) => (
                            <tr key={row.userId}>
                              <td className="fw-bold">#{row.rank}</td>
                              <td>{row.fullName} <span className="small text-muted">@{row.username}</span></td>
                              <td>{row.activeDays}</td>
                              <td className="fw-bold text-success">{row.normalizedScore}%</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}

                {(!selectedGroup.challenges || selectedGroup.challenges.length === 0) && (
                  <div className="saas-card text-center py-4">
                    <div className="fw-semibold mb-1">No shared squad challenges yet</div>
                    <div className="small text-muted">
                      {selectedGroup.myRole === 'OWNER' || selectedGroup.myRole === 'MODERATOR'
                        ? 'Launch a shared challenge below so every squad member can track and check in together.'
                        : 'Once the squad owner launches a shared challenge, it will appear right here.'}
                    </div>
                  </div>
                )}

                {(selectedGroup.myRole === 'OWNER' || selectedGroup.myRole === 'MODERATOR') && (
                  <div className="saas-card">
                    <h6 className="fw-bold mb-3">Launch Shared Group Challenge</h6>
                    <form onSubmit={handleCreateGroupChallenge} className="row g-2">
                      <div className="col-12 col-md-5">
                        <input className="form-control" placeholder="Challenge name" value={newChallenge.name} onChange={(e) => setNewChallenge({ ...newChallenge, name: e.target.value })} required />
                      </div>
                      <div className="col-6 col-md-3">
                        <select className="form-select" value={newChallenge.categoryId} onChange={(e) => setNewChallenge({ ...newChallenge, categoryId: e.target.value })}>
                          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                      </div>
                      <div className="col-6 col-md-2">
                        <input type="number" min={1} max={10} className="form-control" value={newChallenge.dailyTarget} onChange={(e) => setNewChallenge({ ...newChallenge, dailyTarget: Number(e.target.value) })} title="Daily target" />
                      </div>
                      <div className="col-12 col-md-2">
                        <button type="submit" className="btn btn-primary w-100">Start</button>
                      </div>
                    </form>
                  </div>
                )}

                {/* Group Chat */}
                <div className="saas-card">
                  <h6 className="fw-bold mb-3">Squad Encouragement Feed</h6>
                  <form onSubmit={handleSendMessage} className="d-flex gap-2 mb-3">
                    <input className="form-control" placeholder="Encourage your squad..." value={msgText} onChange={(e) => setMsgText(e.target.value)} />
                    <button type="submit" className="btn btn-primary"><Send size={16} /></button>
                  </form>
                  <div className="d-flex flex-column gap-2">
                    {selectedGroup.messages.map((m) => (
                      <div key={m.id} className="p-2 rounded-3 small" style={{ background: 'var(--bg-surface-alt)' }}>
                        <strong>{m.fullName}</strong> <span className="text-muted">@{m.username}:</span> {m.content}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </AppLayout>
  );
}

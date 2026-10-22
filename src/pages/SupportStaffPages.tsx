import React, { useState } from 'react';
import { NavigationTab, SupportTicket, Staff, RolePermissions } from '../types';
import { MOCK_SUPPORT_TICKETS, MOCK_STAFF, INITIAL_ROLE_PERMISSIONS } from '../mock/sellData';
import { DataTable, Column } from '../components/common/DataTable';
import { StatusBadge } from '../components/common/StatusBadge';
import { SafeImage } from '../components/common/SafeImage';
import { HelpCircle, Users, ShieldAlert, MessageSquare, Send, CheckCircle2, Lock, ToggleLeft, ToggleRight, Eye, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

import { CreateAdminUserModal } from '../components/forms/ModuleForms';
import { ConfirmationModal } from '../components/forms/FormComponents';
import { storageService } from '../services/storageService';
import { EmptyState } from '../components/common/EmptyState';

interface SupportStaffPagesProps {
  setCurrentTab: (tab: NavigationTab) => void;
  selectedTicket: SupportTicket;
  setSelectedTicket: (t: SupportTicket) => void;
  selectedStaff: Staff;
  setSelectedStaff: (s: Staff) => void;
}

import { fetchSupportTicketsApi, updateTicketStatusApi, deleteTicketApi } from '../services/api';

export const SupportTicketsPage: React.FC<SupportStaffPagesProps> = ({ setCurrentTab, setSelectedTicket }) => {
  const [ticketList, setTicketList] = useState<SupportTicket[]>([]);

  React.useEffect(() => {
    fetchSupportTicketsApi().then((res) => {
      if (res && res.success && Array.isArray(res.data)) {
        const liveTickets = res.data.map((item: any) => {
          const roleStr = (item.role || item.senderType || item.reviewerRole || '').toLowerCase();
          const empId = (item.employeeId || '').toUpperCase();
          const reviewerName = (item.reviewerName || '').toLowerCase();

          // Check if it's explicitly Reviewer App ticket
          const isReviewer = 
            roleStr === 'reviewer' || 
            roleStr.includes('authenticator') || 
            empId.startsWith('REV-') || 
            reviewerName.includes('reviewer');

          // If role is explicitly 'seller' or not a reviewer ticket, mark as seller
          const isSeller = roleStr.includes('seller') || !isReviewer;
          const roleLabel = isSeller ? 'Seller' : 'Reviewer';
          
          const nameStr = isSeller ? (item.userName || item.name || 'Seller User') : (item.reviewerName || item.userName || 'Reviewer User');
          const rawCode = item.employeeId || item.sellerId || '';
          const codeStr = rawCode ? rawCode : (isSeller ? 'SELLER' : 'REV-9082');

          return {
            id: item.id || item.ticketId,
            ticketId: item.ticketId || item.id,
            roleLabel,
            isSeller,
            userName: `${nameStr} (${codeStr})`,
            userAvatar: item.userAvatar || item.reviewerAvatar || item.avatar || '',
            issue: item.subject || item.issue || item.message,
            priority: item.priority || 'high',
            status: item.status || 'open',
            date: item.date || 'Today',
            messages: [
              { id: 'm1', sender: 'user', text: item.message || item.issue || item.subject, timestamp: item.date || 'Today' }
            ]
          };
        });
        setTicketList(liveTickets);
      }
    }).catch(() => { });
  }, []);

  const [ticketModalItem, setTicketModalItem] = useState<SupportTicket | null>(null);
  const [modalReply, setModalReply] = useState('');

  const columns: Column<SupportTicket>[] = [
    {
      key: 'ticketId',
      header: 'Ticket ID',
      sortable: true,
      sortValue: (t) => t.ticketId,
      accessor: (t) => <span className="font-mono font-bold text-neutral-900 dark:text-white">{t.ticketId}</span>,
    },
    {
      key: 'roleLabel',
      header: 'Source App',
      filterValues: ['Seller', 'Reviewer'],
      filterFn: (t: any, val) => t.roleLabel === val,
      accessor: (t: any) => (
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wide border ${
          t.isSeller 
            ? 'bg-amber-500/10 text-amber-600 border-amber-500/20 dark:bg-amber-500/20 dark:text-amber-400' 
            : 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20 dark:bg-indigo-500/20 dark:text-indigo-400'
        }`}>
          {t.isSeller ? '🛍️ Seller App' : '🔍 Reviewer App'}
        </span>
      ),
    },
    {
      key: 'userName',
      header: 'User Name / Code',
      sortable: true,
      sortValue: (t) => t.userName,
      accessor: (t) => (
        <div className="flex items-center gap-2">
          <SafeImage src={t.userAvatar} alt={t.userName} fallbackType="avatar" className="w-7 h-7 rounded-full object-cover" />
          <span className="font-semibold text-xs">{t.userName}</span>
        </div>
      ),
    },
    {
      key: 'issue',
      header: 'Issue Subject & Message',
      accessor: (t) => <span className="font-serif text-xs text-neutral-800 dark:text-neutral-200 line-clamp-1">{t.issue}</span>,
    },
    {
      key: 'priority',
      header: 'Priority',
      filterValues: ['high', 'medium', 'low'],
      filterFn: (t, val) => t.priority === val,
      accessor: (t) => <StatusBadge status={t.priority} />,
    },
    {
      key: 'status',
      header: 'Status',
      filterValues: ['open', 'in_progress', 'resolved'],
      filterFn: (t, val) => t.status === val,
      accessor: (t) => <StatusBadge status={t.status} />,
    },
    {
      key: 'date',
      header: 'Created Date',
      sortable: true,
      sortValue: (t) => t.date,
      accessor: (t) => <span className="text-xs text-neutral-400 font-mono">{t.date}</span>,
    },
  ];

  const handleStatusChange = async (ticketId: string, newStatus: string) => {
    try {
      const res = await updateTicketStatusApi(ticketId, newStatus);
      if (res && res.success) {
        toast.success(`Ticket status updated to ${newStatus.toUpperCase()}`);
        setTicketList((prev) =>
          prev.map((t) => (t.id === ticketId || t.ticketId === ticketId ? { ...t, status: newStatus as any } : t))
        );
        if (ticketModalItem && (ticketModalItem.id === ticketId || ticketModalItem.ticketId === ticketId)) {
          setTicketModalItem((prev) => (prev ? { ...prev, status: newStatus as any } : null));
        }
      }
    } catch (e) {
      toast.error('Failed to update ticket status');
    }
  };

  const handleDeleteTicket = async (ticketId: string) => {
    if (!window.confirm('Are you sure you want to delete this support ticket?')) return;
    try {
      const res = await deleteTicketApi(ticketId);
      if (res && res.success) {
        toast.success('Support ticket deleted');
        setTicketList((prev) => prev.filter((t) => t.id !== ticketId && t.ticketId !== ticketId));
        if (ticketModalItem && (ticketModalItem.id === ticketId || ticketModalItem.ticketId === ticketId)) {
          setTicketModalItem(null);
        }
      }
    } catch (e) {
      toast.error('Failed to delete ticket');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Support Desk & Reviewer Queries</h1>
        <p className="text-xs text-neutral-500">Live support tickets raised from Reviewer Mobile App and Physical Curators.</p>
      </div>

      <DataTable
        data={ticketList}
        columns={columns}
        searchPlaceholder="Search reviewer support tickets..."
        searchField={(t) => `${t.ticketId} ${t.userName} ${t.issue}`}
        title="Support Tickets Desk"
        actions={(t) => (
          <div className="flex items-center gap-2 justify-end" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setTicketModalItem(t)}
              className="p-1.5 rounded-lg bg-neutral-100 dark:bg-zinc-800 text-neutral-700 dark:text-neutral-300 hover:text-gold-500 hover:bg-gold-500/10 transition-colors flex items-center gap-1.5 text-xs font-semibold px-2.5"
              title="View Ticket Details"
            >
              <Eye size={14} /> View
            </button>
            <button
              onClick={() => handleDeleteTicket(t.id || t.ticketId)}
              className="p-1.5 rounded-lg bg-rose-500/10 text-rose-600 hover:bg-rose-500 hover:text-white transition-colors"
              title="Delete Ticket"
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
      />

      {/* Ticket Details Popup Modal */}
      {ticketModalItem && (
        <div className="fixed inset-0 z-50 bg-neutral-900/40 dark:bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl max-w-2xl w-full p-6 border border-neutral-200 dark:border-zinc-800 shadow-2xl relative space-y-5 animate-in fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-zinc-800">
              <div className="flex items-center gap-3">
                <SafeImage src={ticketModalItem.userAvatar} alt={ticketModalItem.userName} fallbackType="avatar" className="w-10 h-10 rounded-full object-cover border border-gold-500/40" />
                <div>
                  <h3 className="text-base font-bold text-neutral-900 dark:text-white">Ticket #{ticketModalItem.ticketId}</h3>
                  <p className="text-xs text-neutral-400">User: {ticketModalItem.userName}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={ticketModalItem.status} size="md" />
                <button
                  onClick={() => handleDeleteTicket(ticketModalItem.id || ticketModalItem.ticketId)}
                  className="p-1.5 rounded-xl bg-rose-500/10 text-rose-600 hover:bg-rose-500 hover:text-white transition-colors text-xs flex items-center gap-1 px-2.5 font-bold"
                  title="Delete Ticket"
                >
                  <Trash2 size={13} /> Delete
                </button>
                <button
                  onClick={() => setTicketModalItem(null)}
                  className="p-1.5 rounded-xl bg-neutral-100 dark:bg-zinc-800 text-neutral-500 hover:text-neutral-900 dark:hover:text-white"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Status Change Control Buttons */}
            <div className="flex items-center gap-2 p-3 rounded-2xl bg-neutral-50 dark:bg-zinc-800/40 border border-neutral-100 dark:border-zinc-800 text-xs">
              <span className="font-bold text-neutral-500">Update Status:</span>
              <button
                onClick={() => handleStatusChange(ticketModalItem.id || ticketModalItem.ticketId, 'resolved')}
                className={`px-3 py-1 rounded-xl font-bold transition-all ${ticketModalItem.status === 'resolved'
                  ? 'bg-emerald-500 text-white'
                  : 'bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500 hover:text-white'
                  }`}
              >
                ✓ Approve / Resolve
              </button>
              <button
                onClick={() => handleStatusChange(ticketModalItem.id || ticketModalItem.ticketId, 'in_progress')}
                className={`px-3 py-1 rounded-xl font-bold transition-all ${ticketModalItem.status === 'in_progress'
                  ? 'bg-amber-500 text-white'
                  : 'bg-amber-500/10 text-amber-600 hover:bg-amber-500 hover:text-white'
                  }`}
              >
                ⏱ In Progress
              </button>
              <button
                onClick={() => handleStatusChange(ticketModalItem.id || ticketModalItem.ticketId, 'closed')}
                className={`px-3 py-1 rounded-xl font-bold transition-all ${ticketModalItem.status === 'closed'
                  ? 'bg-rose-500 text-white'
                  : 'bg-rose-500/10 text-rose-600 hover:bg-rose-500 hover:text-white'
                  }`}
              >
                ✕ Reject / Close
              </button>
            </div>

            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
              <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-zinc-800/60 border border-neutral-100 dark:border-zinc-800 text-xs">
                <p className="font-bold text-gold-600 dark:text-gold-400 mb-1">Issue Subject:</p>
                <p className="text-neutral-800 dark:text-neutral-200 font-semibold">{ticketModalItem.issue}</p>
              </div>

              <div className="space-y-3">
                {ticketModalItem.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`p-4 rounded-2xl text-xs space-y-1 ${m.sender === 'admin'
                      ? 'bg-gold-500/10 border border-gold-500/30 ml-6'
                      : 'bg-neutral-100 dark:bg-zinc-800/80 mr-6'
                      }`}
                  >
                    <p className="font-bold text-neutral-900 dark:text-white">
                      {m.sender === 'admin' ? 'SELL Support Admin' : ticketModalItem.userName} • {m.timestamp}
                    </p>
                    <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">{m.text}</p>
                  </div>
                ))}
              </div>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!modalReply.trim()) return;
                const ticketId = ticketModalItem.id || ticketModalItem.ticketId;
                const res = await updateTicketStatusApi(ticketId, undefined, modalReply);
                if (res && res.success && res.ticket) {
                  setTicketModalItem(res.ticket);
                } else {
                  setTicketModalItem((prev) =>
                    prev
                      ? {
                        ...prev,
                        messages: [
                          ...prev.messages,
                          { id: `m-${Date.now()}`, sender: 'admin', text: modalReply, timestamp: 'Just now' },
                        ],
                      }
                      : null
                  );
                }
                setModalReply('');
                toast.success('Reply dispatched to reviewer!');
              }}
              className="flex gap-2 pt-3 border-t border-neutral-100 dark:border-zinc-800"
            >
              <input
                type="text"
                value={modalReply}
                onChange={(e) => setModalReply(e.target.value)}
                placeholder="Write official support reply..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 text-xs text-neutral-900 dark:text-white focus:outline-none focus:border-gold-500"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center gap-1.5"
              >
                <Send size={14} /> Reply
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export const TicketDetailsPage: React.FC<SupportStaffPagesProps> = ({ selectedTicket, setCurrentTab }) => {
  const [reply, setReply] = useState('');
  const [messages, setMessages] = useState(selectedTicket.messages);

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reply.trim()) return;
    setMessages(prev => [...prev, { id: `m-${Date.now()}`, sender: 'admin', text: reply, timestamp: 'Just now' }]);
    setReply('');
    toast.success('Admin response dispatched to user!');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Ticket #{selectedTicket.ticketId}</h1>
          <p className="text-xs text-neutral-500">User: {selectedTicket.userName}</p>
        </div>

        <button onClick={() => setCurrentTab('support-tickets')} className="text-xs font-semibold text-gold-600 hover:underline">
          ← Back to Support Desk
        </button>
      </div>

      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-neutral-100 dark:border-zinc-800">
          <h3 className="text-base font-bold text-neutral-900 dark:text-white">{selectedTicket.issue}</h3>
          <StatusBadge status={selectedTicket.status} size="md" />
        </div>

        <div className="space-y-4">
          {messages.map((m) => (
            <div key={m.id} className={`p-4 rounded-2xl text-xs space-y-1 ${m.sender === 'admin' ? 'bg-gold-500/10 border border-gold-500/30 ml-8' : 'bg-neutral-50 dark:bg-zinc-800/50 mr-8'}`}>
              <p className="font-bold text-neutral-900 dark:text-white">{m.sender === 'admin' ? 'SELL Support Admin' : selectedTicket.userName} • {m.timestamp}</p>
              <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">{m.text}</p>
            </div>
          ))}
        </div>

        <form onSubmit={handleSendReply} className="flex gap-2 pt-4 border-t border-neutral-100 dark:border-zinc-800">
          <input
            type="text"
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            placeholder="Write official support reply..."
            className="flex-1 px-4 py-2.5 rounded-xl bg-neutral-50 dark:bg-zinc-800 border border-neutral-200 dark:border-zinc-700 text-xs text-neutral-900 dark:text-white focus:outline-none focus:border-gold-500"
          />
          <button type="submit" className="px-4 py-2.5 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center gap-1.5">
            <Send size={14} /> Send Reply
          </button>
        </form>
      </div>
    </div>
  );
};

export const StaffPage: React.FC<SupportStaffPagesProps> = ({ setCurrentTab, setSelectedStaff }) => {
  const [staffList, setStaffList] = useState<Staff[]>(() => storageService.getStaff());
  const [addStaffOpen, setAddStaffOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
  const [deletingStaff, setDeletingStaff] = useState<Staff | null>(null);

  const columns: Column<Staff>[] = [
    {
      key: 'name',
      header: 'Staff Member',
      sortable: true,
      sortValue: (s) => s.name,
      accessor: (s) => (
        <div className="flex items-center gap-3">
          <SafeImage src={s.avatar} alt={s.name} fallbackType="avatar" className="w-8 h-8 rounded-full object-cover border border-gold-500/50" />
          <div>
            <p className="font-bold text-neutral-900 dark:text-white">{s.name}</p>
            <p className="text-[11px] text-neutral-400">{s.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'Role Level',
      sortable: true,
      sortValue: (s) => s.role,
      accessor: (s) => <span className="font-semibold text-gold-600 dark:text-gold-400">{s.role}</span>,
    },
    {
      key: 'department',
      header: 'Department',
      accessor: (s) => <span className="text-xs text-neutral-600 dark:text-neutral-300">{s.department}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      filterValues: ['active', 'inactive'],
      filterFn: (s, val) => s.status === val,
      accessor: (s) => <StatusBadge status={s.status} />,
    },
    {
      key: 'lastActive',
      header: 'Last Active',
      accessor: (s) => <span className="text-xs text-neutral-400">{s.lastActive}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Admin Staff Directory</h1>
          <p className="text-xs text-neutral-500">Internal platform administrative staff and access hierarchy.</p>
        </div>

        <button
          onClick={() => setAddStaffOpen(true)}
          className="px-4 py-2 rounded-xl gold-gradient-bg text-white font-bold text-xs shadow-premium flex items-center gap-1.5"
        >
          <Users size={16} /> Add Support Staff Member Form
        </button>
      </div>

      <DataTable
        data={staffList}
        columns={columns}
        searchPlaceholder="Search staff..."
        searchField={(s) => `${s.name} ${s.email} ${s.role}`}
        title="Staff Directory"
        onRowClick={(s) => {
          setSelectedStaff(s);
          setCurrentTab('staff-details');
        }}
        actions={(s) => (
          <div className="flex items-center gap-2 justify-end" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => {
                setSelectedStaff(s);
                setCurrentTab('staff-details');
              }}
              className="p-1.5 rounded-lg bg-neutral-100 dark:bg-zinc-800 text-neutral-700 dark:text-neutral-300 hover:text-gold-500 transition-colors"
              title="View Staff Details"
            >
              <Eye size={14} />
            </button>
            <button
              onClick={() => setEditingStaff(s)}
              className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500 hover:text-white transition-colors"
              title="Edit Staff Member"
            >
              <Pencil size={14} />
            </button>
            <button
              onClick={() => setDeletingStaff(s)}
              className="p-1.5 rounded-lg bg-rose-500/10 text-rose-600 hover:bg-rose-500 hover:text-white transition-colors"
              title="Delete Staff Member"
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
        emptyState={
          <EmptyState
            icon={Users}
            title="No support staff members added yet"
            description="Onboard internal team members and assign administrative role permissions."
            actionLabel="Add Staff Member"
            onAction={() => setAddStaffOpen(true)}
          />
        }
      />

      <CreateAdminUserModal
        isOpen={addStaffOpen}
        onClose={() => setAddStaffOpen(false)}
        onCreate={(newUser) => {
          const created: Staff = {
            id: `STF-${Math.floor(100 + Math.random() * 900)}`,
            name: newUser.name || 'New Staff',
            email: newUser.email || 'staff@sellart.in',
            avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
            role: newUser.role || 'Senior Curator',
            department: 'Operations',
            status: newUser.status || 'active',
            lastActive: 'Just now',
            phone: '+91 9800000000'
          };
          const updated = storageService.addStaff(created);
          setStaffList(updated);
          toast.success('Staff member onboarded successfully.');
        }}
      />

      <CreateAdminUserModal
        isOpen={!!editingStaff}
        onClose={() => setEditingStaff(null)}
        onCreate={(updated) => {
          if (!editingStaff) return;
          const updatedList = storageService.updateStaff({ id: editingStaff.id, ...updated });
          setStaffList(updatedList);
          setEditingStaff(null);
          toast.success('Staff member updated successfully.');
        }}
      />

      <ConfirmationModal
        isOpen={!!deletingStaff}
        onClose={() => setDeletingStaff(null)}
        title="Delete Staff Member?"
        description={`Are you sure you want to delete staff member ${deletingStaff?.name || ''} (${deletingStaff?.email || ''})?\nThis action cannot be undone.`}
        confirmLabel="Delete"
        isDanger={true}
        onConfirm={() => {
          if (!deletingStaff) return;
          const updatedList = storageService.deleteStaff(deletingStaff.id);
          setStaffList(updatedList);
          setDeletingStaff(null);
          toast.success('Staff member deleted successfully.');
        }}
      />
    </div>
  );
};

export const StaffDetailsPage: React.FC<SupportStaffPagesProps> = ({ selectedStaff, setCurrentTab }) => {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Staff Profile</h1>
        <button onClick={() => setCurrentTab('staff')} className="text-xs font-semibold text-gold-600 hover:underline">
          ← Back to Staff List
        </button>
      </div>

      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft text-center space-y-4">
        <SafeImage src={selectedStaff.avatar} alt={selectedStaff.name} fallbackType="avatar" className="w-24 h-24 rounded-full object-cover mx-auto border-2 border-gold-500" />
        <div>
          <h3 className="text-xl font-bold text-neutral-900 dark:text-white font-serif">{selectedStaff.name}</h3>
          <p className="text-xs text-gold-600 font-bold mt-0.5">{selectedStaff.role} • {selectedStaff.department}</p>
          <p className="text-xs text-neutral-500 mt-1">{selectedStaff.email} • {selectedStaff.phone}</p>
        </div>
      </div>
    </div>
  );
};

export const RolesPermissionsPage: React.FC = () => {
  const [roles, setRoles] = useState<RolePermissions[]>(INITIAL_ROLE_PERMISSIONS);

  const togglePermission = (roleName: string, moduleName: string, permKey: keyof RolePermissions['permissions'][0]) => {
    if (permKey === 'module') return;
    setRoles(prev =>
      prev.map(r => {
        if (r.role === roleName) {
          return {
            ...r,
            permissions: r.permissions.map(p => {
              if (p.module === moduleName) {
                return { ...p, [permKey]: !p[permKey] };
              }
              return p;
            })
          };
        }
        return r;
      })
    );
    toast.success(`Updated ${roleName} permission for ${moduleName}!`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif font-bold text-2xl text-neutral-900 dark:text-white">Roles & Permission Matrix</h1>
        <p className="text-xs text-neutral-500">Interactive visual permission controls for Super Admin, Operations, Curator Manager, Finance, and Support.</p>
      </div>

      <div className="space-y-6">
        {roles.map((roleObj) => (
          <div key={roleObj.role} className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-neutral-200 dark:border-zinc-800 shadow-card-soft space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <ShieldAlert size={18} className="text-gold-500" />
                <h3 className="text-base font-bold text-neutral-900 dark:text-white font-serif">{roleObj.role} Role Permissions</h3>
              </div>
              <span className="text-[11px] text-neutral-400">Interactive Permission Toggles</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-200 dark:border-zinc-800 font-bold text-neutral-400 uppercase tracking-wider">
                    <th className="p-3">Module Name</th>
                    <th className="p-3 text-center">Create</th>
                    <th className="p-3 text-center">Read</th>
                    <th className="p-3 text-center">Update</th>
                    <th className="p-3 text-center">Delete</th>
                    <th className="p-3 text-center">Approve</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 dark:divide-zinc-800">
                  {roleObj.permissions.map((p) => (
                    <tr key={p.module}>
                      <td className="p-3 font-semibold text-neutral-900 dark:text-white">{p.module}</td>
                      {(['create', 'read', 'update', 'delete', 'approve'] as const).map(key => (
                        <td key={key} className="p-3 text-center">
                          <button
                            onClick={() => togglePermission(roleObj.role, p.module, key)}
                            className={`p-1.5 rounded-lg font-bold text-[11px] transition-all ${p[key]
                              ? 'bg-gold-500/10 text-gold-600 dark:text-gold-400 border border-gold-500/30'
                              : 'bg-neutral-100 dark:bg-zinc-800 text-neutral-400'
                              }`}
                          >
                            {p[key] ? 'ENABLED' : 'DISABLED'}
                          </button>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

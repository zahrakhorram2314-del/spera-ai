import React from 'react';
import type { User } from 'firebase/auth';
import {
  BookOpen,
  FileText,
  History,
  Lock,
  LogOut,
  MessageSquarePlus,
  Search,
  Settings,
  Shield,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { SperaLogo } from './SperaLogo';
import type { TranslationBundle } from '../i18n/translations';
import type { Conversation, Language, NavSection } from '../types/spera';

interface SidebarProps {
  t: TranslationBundle;
  language: Language;
  activeNav: NavSection;
  onSelectNav: (nav: NavSection) => void;
  onNewChat: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  conversations: Conversation[];
  activeConversationId: string;
  onSelectConversation: (id: string) => void;
  user: User | null;
  authLoading: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  saveHistoryEnabled: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  t,
  language,
  activeNav,
  onSelectNav,
  onNewChat,
  searchQuery,
  onSearchChange,
  conversations,
  activeConversationId,
  onSelectConversation,
  user,
  authLoading,
  onSignIn,
  onSignOut,
  saveHistoryEnabled,
  mobileOpen,
  onCloseMobile,
}) => {
  const navItems: Array<{ id: NavSection; label: string; icon: React.ReactNode }> = [
    { id: 'assistant', label: t.nav.assistant, icon: <Shield className="w-4 h-4 shrink-0" /> },
    { id: 'analysis', label: t.nav.analysis, icon: <ShieldCheck className="w-4 h-4 shrink-0" /> },
    { id: 'reports', label: t.nav.reports, icon: <FileText className="w-4 h-4 shrink-0" /> },
    { id: 'knowledge', label: t.nav.knowledge, icon: <BookOpen className="w-4 h-4 shrink-0" /> },
    { id: 'animation', label: t.nav.animation, icon: <Sparkles className="w-4 h-4 shrink-0" /> },
    { id: 'history', label: t.nav.history, icon: <History className="w-4 h-4 shrink-0" /> },
    { id: 'settings', label: t.nav.settings, icon: <Settings className="w-4 h-4 shrink-0" /> },
  ];

  const filteredConversations = conversations.filter((c) =>
    c.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-e border-slate-200 text-[#101426]">
      {/* Brand header */}
      <div className="flex items-center justify-between px-4 pt-5 pb-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <SperaLogo size="sm" />
          <div className="min-w-0">
            <div className="font-display text-base font-bold tracking-tight text-[#101426] leading-tight">
              Mana Guard
            </div>
            <div className="text-[11px] text-slate-500 truncate">{t.brandSubtitle}</div>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-[#A78BFA]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Primary New Chat + Search */}
      <div className="px-4 space-y-2.5 pb-4 border-b border-slate-100">
        <button
          type="button"
          onClick={() => {
            onNewChat();
            onCloseMobile();
          }}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#101426] text-white text-sm font-medium hover:bg-slate-800 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A78BFA]"
        >
          <MessageSquarePlus className="w-4 h-4 shrink-0" />
          <span className="whitespace-nowrap">{t.sidebar.newChat}</span>
        </button>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t.sidebar.searchPlaceholder}
            aria-label={t.sidebar.searchPlaceholder}
            className="w-full bg-[#F5F6FA] border border-slate-200 rounded-xl ps-8 pe-3 py-2 text-xs text-[#101426] placeholder:text-slate-400 focus:outline-none focus:border-[#A78BFA] focus:bg-white transition-colors"
          />
        </div>
      </div>

      {/* Navigation */}
      <nav aria-label="Main navigation" className="px-3 py-3 space-y-1">
        {navItems.map((item) => {
          const isActive = activeNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectNav(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors text-start focus-visible:outline-2 focus-visible:outline-[#A78BFA] ${
                isActive
                  ? 'bg-[#EDE9FE] text-[#101426]'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-[#101426]'
              }`}
            >
              <span className={isActive ? 'text-[#6D28D9]' : 'text-slate-400'}>{item.icon}</span>
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Recent Conversations */}
      <div className="flex-1 overflow-y-auto px-3 pt-2 pb-4 border-t border-slate-100">
        <div className="flex items-center justify-between px-2 py-1.5 text-[11px] font-medium text-slate-400">
          <span>{t.sidebar.recentConversations}</span>
          {(!user || !saveHistoryEnabled) && (
            <span className="text-slate-400">{t.sidebar.ephemeralBadge}</span>
          )}
        </div>
        {filteredConversations.length === 0 ? (
          <p className="px-2 py-2 text-xs text-slate-400">{t.sidebar.noConversations}</p>
        ) : (
          <ul className="space-y-1 mt-1">
            {filteredConversations.slice(0, 12).map((conv) => {
              const selected = conv.id === activeConversationId && activeNav === 'assistant';
              return (
                <li key={conv.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectConversation(conv.id);
                      onCloseMobile();
                    }}
                    className={`w-full text-start px-2.5 py-2 rounded-lg text-xs transition-colors truncate ${
                      selected
                        ? 'bg-slate-100 text-[#101426] font-medium'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-[#101426]'
                    }`}
                    title={conv.title}
                  >
                    {conv.title}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Bottom Profile & Privacy Links */}
      <div className="p-3 border-t border-slate-200 bg-[#F5F6FA]/60 space-y-2">
        {user ? (
          <div className="flex items-center justify-between gap-2 px-2 py-1.5">
            <div className="flex items-center gap-2.5 min-w-0">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'User'}
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-[#EDE9FE] text-[#101426] flex items-center justify-center text-xs font-semibold shrink-0">
                  {(user.displayName || user.email || 'U').slice(0, 1).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <div className="text-xs font-medium text-[#101426] truncate">
                  {user.displayName || 'Mana Guard User'}
                </div>
                <div className="text-[11px] text-slate-500 truncate">{user.email}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              title={t.sidebar.signOut}
              aria-label={t.sidebar.signOut}
              className="p-2 rounded-lg text-slate-500 hover:text-[#101426] hover:bg-white transition-colors shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="space-y-1.5">
            <div className="px-2 flex items-center justify-between text-[11px] text-slate-500">
              <span>{t.sidebar.guestUser}</span>
              <span>{t.sidebar.localSessionOnly}</span>
            </div>
            <button
              type="button"
              disabled={authLoading}
              onClick={onSignIn}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-medium text-[#101426] hover:bg-slate-50 transition-colors disabled:opacity-60"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#EA4335"
                  d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"
                />
                <path
                  fill="#4285F4"
                  d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.3 14.8c-.2-.8-.4-1.6-.4-2.5s.2-1.7.4-2.5L1.6 7C.6 8.9 0 11 0 13.3s.6 4.4 1.6 6.3l3.7-2.8z"
                />
                <path
                  fill="#34A853"
                  d="M12 23.5c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 20.9 7.4 23.5 12 23.5z"
                />
              </svg>
              <span>{t.sidebar.signInGoogle}</span>
            </button>
          </div>
        )}

        <div className="flex items-center justify-between pt-1 border-t border-slate-200/70 text-[11px] text-slate-500">
          <button
            type="button"
            onClick={() => {
              onSelectNav('settings');
              onCloseMobile();
            }}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md hover:bg-white hover:text-[#101426] transition-colors"
          >
            <Settings className="w-3 h-3" />
            <span>{t.sidebar.accountSettings}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onSelectNav('settings');
              onCloseMobile();
            }}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md hover:bg-white hover:text-[#101426] transition-colors"
          >
            <Lock className="w-3 h-3" />
            <span>{t.sidebar.privacyInfo}</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[272px] shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#101426]/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside
            dir={language === 'fa' ? 'rtl' : 'ltr'}
            className="relative w-[280px] max-w-[85vw] h-full z-10 shadow-xl"
          >
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};

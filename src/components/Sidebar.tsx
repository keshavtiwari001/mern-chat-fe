import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import type { User } from '../types';

interface Props {
  onlineIds: string[];
  selectedPeer: User | null;
  onSelectPeer: (u: User) => void;
}

export default function Sidebar({ onlineIds, selectedPeer, onSelectPeer }: Props) {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    api.get<User[]>('/users').then((res) => setUsers(res.data));
  }, []);

  return (
    <aside className="flex w-full sm:w-72 shrink-0 flex-col border-r border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
      <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-200 dark:border-neutral-800">
        <div>
          <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">{user?.username}</p>
          <p className="text-xs text-neutral-500">Online</p>
        </div>
        <div className="flex items-center gap-1">
          <select
            value={theme}
            onChange={(e) => setTheme(e.target.value as any)}
            className="text-xs rounded-md border border-neutral-300 dark:border-neutral-700 bg-transparent px-1.5 py-1 text-neutral-700 dark:text-neutral-300"
          >
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
          <button
            onClick={logout}
            className="text-xs text-neutral-500 hover:text-red-500 px-2 py-1"
          >
            Log out
          </button>
        </div>
      </div>

      <ul className="flex-1 overflow-y-auto">
        {users.map((u) => {
          const isOnline = onlineIds.includes(u._id);
          const isSelected = selectedPeer?._id === u._id;
          return (
            <li key={u._id}>
              <button
                onClick={() => onSelectPeer(u)}
                className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-colors ${
                  isSelected
                    ? 'bg-blue-50 dark:bg-blue-950'
                    : 'hover:bg-neutral-50 dark:hover:bg-neutral-800'
                }`}
              >
                <span className="relative shrink-0">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-200 dark:bg-neutral-700 text-sm font-medium text-neutral-700 dark:text-neutral-200">
                    {u.username.slice(0, 2).toUpperCase()}
                  </span>
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-white dark:ring-neutral-900 ${
                      isOnline ? 'bg-green-500' : 'bg-neutral-400'
                    }`}
                  />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-neutral-900 dark:text-neutral-100">
                    {u.username}
                  </span>
                  <span className="block text-xs text-neutral-500">{isOnline ? 'Online' : 'Offline'}</span>
                </span>
              </button>
            </li>
          );
        })}
        {users.length === 0 && (
          <p className="px-4 py-6 text-center text-sm text-neutral-500">No other users yet</p>
        )}
      </ul>
    </aside>
  );
}

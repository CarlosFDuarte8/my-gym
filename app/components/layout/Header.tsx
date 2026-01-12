'use client';

import React from 'react';
import { Bell, Search } from 'lucide-react';
import { useStore } from '../../store/useStore';

export const Header: React.FC = () => {
  const userProfile = useStore((state) => state.userProfile);

  return (
    <header className="bg-zinc-900/80 backdrop-blur-lg border-b border-zinc-800 sticky top-0 z-40">
      <div className="flex items-center justify-between px-4 lg:px-6 py-4">
        <div className="lg:hidden">
          <h1 className="text-xl font-bold text-green-500">MyGym</h1>
        </div>

        <div className="hidden lg:flex items-center gap-4 flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              placeholder="Buscar exercícios, treinos..."
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button 
            className="relative p-2 hover:bg-zinc-800 rounded-lg transition-colors"
            title="Notificações"
            aria-label="Ver notificações"
          >
            <Bell className="w-5 h-5 text-zinc-400" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-green-500 rounded-full" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
              {userProfile?.name?.charAt(0) || 'U'}
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-medium text-zinc-100">
                {userProfile?.name || 'Usuário'}
              </p>
              <p className="text-xs text-zinc-500">
                {userProfile?.gymName || 'Academia'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;

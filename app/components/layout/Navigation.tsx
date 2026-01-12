'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Dumbbell,
  BarChart2,
  User,
  Calendar,
  Settings,
  Target,
  Trophy,
  Droplets,
  Camera,
  History,
  FileText,
} from 'lucide-react';

const navItems = [
  { href: '/', icon: Home, label: 'Início' },
  { href: '/treino', icon: Dumbbell, label: 'Treino' },
  { href: '/planos', icon: Calendar, label: 'Planos' },
  { href: '/progresso', icon: BarChart2, label: 'Progresso' },
  { href: '/medidas', icon: Target, label: 'Medidas' },
];

const additionalNavItems = [
  { href: '/calendario', icon: Calendar, label: 'Calendário' },
  { href: '/agua', icon: Droplets, label: 'Hidratação' },
  { href: '/historico', icon: History, label: 'Histórico' },
  { href: '/relatorios', icon: FileText, label: 'Relatórios' },
  { href: '/fotos', icon: Camera, label: 'Fotos' },
  { href: '/conquistas', icon: Trophy, label: 'Conquistas' },
  { href: '/perfil', icon: User, label: 'Perfil' },
];

export const Sidebar: React.FC = () => {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex flex-col w-64 bg-zinc-900 border-r border-zinc-800 min-h-screen">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-green-500">MyGym</h1>
        <p className="text-xs text-zinc-500 mt-1">Controle de Treinos</p>
      </div>

      <nav className="flex-1 px-4 overflow-y-auto">
        <p className="text-xs text-zinc-600 uppercase tracking-wider mb-2 px-4">Principal</p>
        <ul className="space-y-1 mb-4">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                    isActive
                      ? 'bg-green-500/10 text-green-500 font-medium'
                      : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <p className="text-xs text-zinc-600 uppercase tracking-wider mb-2 px-4">Mais</p>
        <ul className="space-y-1">
          {additionalNavItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                    isActive
                      ? 'bg-green-500/10 text-green-500 font-medium'
                      : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-4 border-t border-zinc-800">
        <Link
          href="/configuracoes"
          className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
            pathname === '/configuracoes'
              ? 'bg-green-500/10 text-green-500 font-medium'
              : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800'
          }`}
        >
          <Settings className="w-5 h-5" />
          Configurações
        </Link>
      </div>
    </aside>
  );
};

export const BottomNav: React.FC = () => {
  const pathname = usePathname();

  const mobileNavItems = [
    { href: '/', icon: Home, label: 'Início' },
    { href: '/treino', icon: Dumbbell, label: 'Treino' },
    { href: '/agua', icon: Droplets, label: 'Água' },
    { href: '/progresso', icon: BarChart2, label: 'Progresso' },
    { href: '/perfil', icon: User, label: 'Perfil' },
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-zinc-900/95 backdrop-blur-lg border-t border-zinc-800 z-50">
      <ul className="flex justify-around items-center h-16">
        {mobileNavItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all ${
                  isActive
                    ? 'text-green-500'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="text-[10px] font-medium">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default Sidebar;

import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getMyAccounts } from '../../api/accountApi';
import { formatCurrency } from '../../utils/formatCurrency';

const pageTitles = {
  '/dashboard':    'Dashboard',
  '/transfer':     'Fund Transfer',
  '/transactions': 'Transaction History',
  '/profile':      'My Profile',
};

export default function Navbar({ onMenuClick }) {
  const location = useLocation();
  const title = pageTitles[location.pathname] || 'NexaBank';

  const { data: accounts } = useQuery({
    queryKey: ['accounts'],
    queryFn: () => getMyAccounts().then(r => r.data?.data || r.data),
  });

  const balance = accounts?.[0]?.balance;

  return (
    <header className="bg-white border-b border-gray-200 px-4 sm:px-6 py-4 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg hover:bg-gray-100 text-gray-600"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <h1 className="text-xl font-bold text-gray-800">{title}</h1>
      </div>

      <div className="flex items-center gap-4">
        {balance !== undefined && (
          <div className="hidden sm:flex flex-col items-end">
            <span className="text-xs text-gray-400">Available Balance</span>
            <span className="font-bold text-bank-accent text-lg leading-tight">
              {formatCurrency(balance)}
            </span>
          </div>
        )}
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-bank-blue to-bank-accent flex items-center justify-center">
          <span className="text-white text-xs font-bold">NX</span>
        </div>
      </div>
    </header>
  );
}

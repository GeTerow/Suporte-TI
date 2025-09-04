import React, { useState, useEffect, useRef } from 'react';
import { TicketStatus } from '../types';
import type { MainContentProps, TicketTableTab } from '../types';
import SummaryCard from './SummaryCard';
import TicketTable from './TicketTable';
import { PlusIcon, ComputerDesktopIcon, ExclamationTriangleIcon, ClockIcon, CheckCircleIcon, TrashIcon, Bars3Icon } from './icons';

const MainContent: React.FC<MainContentProps> = ({ user, tickets, totalTickets, isLoadingMore, navigateTo, onUpdateTicketStatus, onShowTicketDetail, currentUserRole, activeTab, setActiveTab, onDeleteTicket, onPruneByCount, onPruneByDate, onLoadMore, onMenuClick }) => {
  const [isActionMenuOpen, setIsActionMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  
  const abertos = tickets.filter(t => t.status === TicketStatus.Open).length;
  const emAndamento = tickets.filter(t => t.status === TicketStatus.InProgress).length;
  const resolvidos = tickets.filter(t => t.status === TicketStatus.Resolved).length;

  // Fecha o menu se clicar fora dele
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsActionMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [menuRef]);

  return (
    <div className="flex-1 p-4 sm:p-8 overflow-y-auto custom-scrollbar">
      <div className="flex justify-between items-start mb-8 gap-4">
        <div className="flex items-center gap-4">
            <button onClick={onMenuClick} className="lg:hidden text-gray-400 hover:text-white">
                <Bars3Icon className="h-7 w-7"/>
            </button>
            <div>
                <h1 className="text-2xl md:text-3xl font-extrabold text-white">Olá, {user.name.split(' ')[0]}!</h1>
                <p className="text-gray-400 mt-1 text-sm md:text-base">Bem-vindo ao seu painel de controle.</p>
            </div>
        </div>
        <div className="flex items-center gap-3">
            {currentUserRole === 'Administrador' && (
                <div className="relative" ref={menuRef}>
                    <button 
                        onClick={() => setIsActionMenuOpen(!isActionMenuOpen)} 
                        className="bg-gray-800 hover:bg-gray-700/60 border border-gray-700 text-gray-400 hover:text-white font-semibold p-2.5 rounded-lg flex items-center space-x-2 transition-colors" 
                        title="Ações de Administrador"
                    >
                        <TrashIcon className="h-5 w-5" />
                    </button>
                    {isActionMenuOpen && (
                        <div className="absolute top-full right-0 mt-2 w-64 bg-gray-800 border border-gray-700 rounded-xl shadow-2xl z-20 animate-fade-in-down">
                            <div className="p-2">
                                <p className="px-3 py-1.5 text-xs font-semibold text-gray-400 uppercase">Limpeza de Chamados</p>
                                <button onClick={() => { onPruneByCount(); setIsActionMenuOpen(false); }} className="w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-300 hover:bg-red-500/10 hover:text-red-300 transition-colors">
                                    <TrashIcon className="h-5 w-5" />
                                    <span>Limpar por Contagem</span>
                                </button>
                                <button onClick={() => { onPruneByDate(); setIsActionMenuOpen(false); }} className="w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-300 hover:bg-red-500/10 hover:text-red-300 transition-colors">
                                    <TrashIcon className="h-5 w-5" />
                                    <span>Limpar por Data</span>
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}
            <button 
                onClick={() => navigateTo('newTicket')}
                className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold py-2 px-4 rounded-lg flex items-center space-x-2 transition-all shadow-lg shadow-orange-600/20 transform hover:scale-105"
            >
                <PlusIcon className="h-5 w-5" />
                <span className="hidden sm:inline">Novo Chamado</span>
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
        <SummaryCard title="Total" count={totalTickets} icon={ComputerDesktopIcon} color="blue" />
        <SummaryCard title="Abertos" count={abertos} icon={ExclamationTriangleIcon} color="yellow" />
        <SummaryCard title="Em Andamento" count={emAndamento} icon={ClockIcon} color="purple" />
        <SummaryCard title="Resolvidos" count={resolvidos} icon={CheckCircleIcon} color="green" />
      </div>

      <TicketTable 
        tickets={tickets} 
        totalTickets={totalTickets}
        isLoadingMore={isLoadingMore}
        onUpdateTicketStatus={onUpdateTicketStatus}
        onShowTicketDetail={onShowTicketDetail}
        currentUserRole={currentUserRole}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onDeleteTicket={onDeleteTicket}
        onLoadMore={onLoadMore}
      />
    </div>
  );
};

export default MainContent;

import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { Venda } from '../types';
import { formatCurrency, formatDate } from '../utils/formatters';
import { useNotification } from '../hooks/useNotification';
import Spinner from '../components/Spinner';
import Modal from '../components/Modal';

const Vendas = () => {
    const [vendas, setVendas] = useState<Venda[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedVenda, setSelectedVenda] = useState<Venda | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const { addNotification } = useNotification();

    const fetchVendas = useCallback(async () => {
        try {
            setLoading(true);
            const response = await api.get<Venda[]>('/vendas');
            setVendas(response.data);
        } catch (error: any) {
            const mensagem = error?.response?.data?.erro || error?.response?.data?.message || error?.response?.data?.mensagem || error?.message || 'Não foi possível carregar o histórico de vendas. Verifique sua conexão.';
            addNotification(mensagem, 'error');
        } finally {
            setLoading(false);
        }
    }, [addNotification]);

    useEffect(() => {
        fetchVendas();
    }, [fetchVendas]);

    const filteredVendas = vendas.filter(v =>
        v.cliente.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
        v.id.toString().includes(searchTerm)
    );

    const handleViewDetails = (venda: Venda) => {
        setSelectedVenda(venda);
        setIsModalOpen(true);
    };

    if (loading) return <Spinner />;

    return (
        <div className="space-y-4 sm:space-y-6 px-2 sm:px-0">
            {/* Header com gradiente */}
            <div className="flex flex-col gap-3 sm:gap-4 bg-gradient-to-r from-slate-800 to-slate-900 dark:from-gray-900 dark:to-black p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-xl">
                <div>
                    <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-red-500 to-cyan-400 text-transparent bg-clip-text mb-1 sm:mb-2">Vendas</h1>
                    <p className="text-gray-400 text-xs sm:text-sm">Histórico de vendas realizadas</p>
                </div>
                <Link 
                    to="/vendas/nova" 
                    className="w-full sm:w-auto px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-cyan-400 to-cyan-500 text-white font-semibold rounded-lg sm:rounded-xl hover:shadow-lg hover:scale-105 transform transition-all duration-200 flex items-center justify-center gap-2 text-sm sm:text-base"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                    </svg>
                    Registrar Nova Venda
                </Link>
            </div>

            {/* Barra de busca estilizada */}
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 sm:pl-4 flex items-center pointer-events-none">
                    <svg className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </div>
                <input
                    type="text"
                    placeholder="Buscar venda por cliente ou ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full sm:w-auto sm:min-w-[300px] md:w-96 pl-10 sm:pl-12 pr-3 sm:pr-4 py-2.5 sm:py-3 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-lg sm:rounded-xl focus:outline-none focus:border-cyan-400 transition-colors text-gray-800 dark:text-white shadow-sm text-sm sm:text-base"
                />
            </div>

            {/* Tabela moderna */}
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 dark:from-gray-900 dark:to-black rounded-xl sm:rounded-2xl shadow-2xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[700px]">
                        <thead>
                            <tr className="bg-gradient-to-r from-gray-700 to-gray-800">
                                <th className="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">ID Venda</th>
                                <th className="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">Cliente</th>
                                <th className="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">Data</th>
                                <th className="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">Hora</th>
                                <th className="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">Total</th>
                                <th className="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">Itens</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700">
                            {filteredVendas.map((v, index) => (
                                <tr 
                                    key={v.id} 
                                    className="group hover:bg-gray-800 transition-colors duration-150"
                                    style={{ 
                                        animation: `fadeIn 0.3s ease-in ${index * 0.05}s both`
                                    }}
                                >
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="text-cyan-400 font-mono font-semibold">{v.id}</span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <button 
                                            onClick={() => handleViewDetails(v)}
                                            className="flex items-center group/button hover:scale-105 transition-transform"
                                        >
                                            <div className="w-2 h-2 rounded-full bg-cyan-400 mr-3 group-hover/button:animate-pulse"></div>
                                            <span className="font-semibold text-cyan-400 hover:text-cyan-300 text-base underline decoration-transparent hover:decoration-cyan-400 transition-all">
                                                {v.cliente.nome}
                                            </span>
                                        </button>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-gray-300">{v.data?.split(' ')[0] || '—'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-gray-300 font-mono">{v.data?.split(' ')[1] || '—'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="text-green-400 font-semibold">{formatCurrency(v.total)}</span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-700 text-gray-300">
                                            {v.itens.length}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <style>{`
                @keyframes fadeIn {
                    from {
                        opacity: 0;
                        transform: translateY(10px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
            `}</style>

            {selectedVenda && (
                <Modal 
                    isOpen={isModalOpen} 
                    onClose={() => setIsModalOpen(false)} 
                    title={`Detalhes da Venda #${selectedVenda.id}`}
                >
                    <div className="space-y-6">
                        <div className="border-b border-gray-700 pb-4">
                            <h3 className="font-bold text-xl text-white mb-3">Cliente: {selectedVenda.cliente.nome}</h3>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <p className="text-sm text-gray-400">Data</p>
                                    <p className="text-base text-gray-200 font-semibold">{selectedVenda.data}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-400">Total</p>
                                    <p className="text-base text-green-400 font-semibold">{formatCurrency(selectedVenda.total)}</p>
                                </div>
                            </div>
                        </div>

                        <div>
                            <h4 className="font-bold text-lg text-white mb-4 flex items-center gap-2">
                                <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                                Itens da Venda
                            </h4>
                            <div className="space-y-3">
                                {selectedVenda.itens.map((item, index) => {
                                    const subtotal = item.quantidade * item.precoUnitario;
                                    return (
                                        <div key={index} className="flex justify-between items-center p-4 bg-gray-700 rounded-xl hover:bg-gray-600 transition-colors">
                                            <div className="flex-1">
                                                <p className="font-semibold text-white text-base">{item.medicamento?.nome || 'Medicamento'}</p>
                                                <p className="text-sm text-gray-300 mt-1">
                                                    <span className="font-medium">{item.quantidade}</span> x <span className="text-green-400">{formatCurrency(item.precoUnitario)}</span>
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-bold text-lg text-green-400">{formatCurrency(subtotal)}</p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="border-t border-gray-700 pt-4">
                            <div className="flex justify-between items-center bg-gradient-to-r from-gray-700 to-gray-800 p-4 rounded-xl">
                                <span className="font-bold text-xl text-white">Total:</span>
                                <span className="font-extrabold text-2xl text-green-400">{formatCurrency(selectedVenda.total)}</span>
                            </div>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default Vendas;

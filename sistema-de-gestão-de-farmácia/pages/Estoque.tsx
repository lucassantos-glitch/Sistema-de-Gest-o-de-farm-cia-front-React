
import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Medicamento, EstoqueHistorico } from '../types';
import { useNotification } from '../hooks/useNotification';
import Spinner from '../components/Spinner';
import { formatDate } from '../utils/formatters';

const Estoque = () => {
    const [medicamentos, setMedicamentos] = useState<Medicamento[]>([]);
    const [selectedMedicamentoId, setSelectedMedicamentoId] = useState('');
    const [quantidade, setQuantidade] = useState(1);
    const [historico, setHistorico] = useState<EstoqueHistorico[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadingHistorico, setLoadingHistorico] = useState(false);
    const { addNotification } = useNotification();

    const fetchHistoricoByPaths = async (id: string) => {
        const paths = [
            `/estoque/historico/${id}`,
            `/api/estoque/historico/${id}`,
        ];

        let lastError: any = null;
        for (const path of paths) {
            try {
                const response = await api.get<EstoqueHistorico[]>(path);
                return response.data;
            } catch (error: any) {
                lastError = error;
            }
        }

        const status = lastError?.response?.status;
        const msg = lastError?.response?.data?.mensagem || lastError?.message || 'Erro desconhecido';
        throw new Error(`(${status || 'erro'}) ${msg}`);
    };

    useEffect(() => {
        const fetchMedicamentos = async () => {
            try {
                const response = await api.get<Medicamento[]>('/medicamentos');
                setMedicamentos(response.data);
            } catch (error: any) {
                const mensagem = error?.response?.data?.erro || error?.response?.data?.message || error?.response?.data?.mensagem || error?.message || 'Não foi possível carregar a lista de medicamentos. Verifique sua conexão.';
                addNotification(mensagem, 'error');
            } finally {
                setLoading(false);
            }
        };
        fetchMedicamentos();
    }, [addNotification]);

    useEffect(() => {
        const fetchHistorico = async () => {
            if (!selectedMedicamentoId) {
                setHistorico([]);
                return;
            }
            try {
                setLoadingHistorico(true);
                const data = await fetchHistoricoByPaths(selectedMedicamentoId);
                setHistorico(data);
            } catch (error: any) {
                setHistorico([]);
                addNotification(`Erro ao carregar histórico ${error?.message ?? ''}`, 'error');
            } finally {
                setLoadingHistorico(false);
            }
        };
        fetchHistorico();
    }, [selectedMedicamentoId, addNotification]);

    const handleMovimentacao = async (tipo: 'adicionar' | 'remover') => {
        if (!selectedMedicamentoId || quantidade <= 0) {
            addNotification('Selecione um medicamento e informe uma quantidade válida.', 'error');
            return;
        }

        // Buscar o medicamento completo
        const medicamento = medicamentos.find(m => m.id === Number(selectedMedicamentoId));
        
        if (!medicamento) {
            addNotification('Medicamento não encontrado.', 'error');
            return;
        }

        const endpoint = tipo === 'adicionar' ? '/estoque/entrada' : '/estoque/saida';
        
        const payload = {
            medicamento: {
                id: medicamento.id,
                nome: medicamento.nome,
                descricao: medicamento.descricao || '',
                preco: medicamento.preco,
                quantidadeEstoque: medicamento.quantidadeEstoque,
                categoria: medicamento.categoria
            },
            quantidade: Number(quantidade),
            tipo: tipo.toUpperCase() // ENTRADA ou SAIDA
        };

        try {
            await api.post(endpoint, payload);
            addNotification(`Estoque ${tipo === 'adicionar' ? 'adicionado' : 'removido'} com sucesso!`, 'success');
            // Refresh history usando helper centralizado
            const data = await fetchHistoricoByPaths(selectedMedicamentoId);
            setHistorico(data);
        } catch (error: any) {
            const status = error?.response?.status;
            const msg = error?.response?.data?.mensagem || error?.response?.data?.erro || error?.message || 'Erro ao processar movimentação de estoque.';
            addNotification(`Não foi possível processar a movimentação. ${msg}`, 'error');
        }
    };
    
    if (loading) return <Spinner />;

    return (
        <div className="space-y-4 sm:space-y-6 px-2 sm:px-0">
            {/* Header com gradiente */}
            <div className="bg-gradient-to-r from-slate-800 to-slate-900 dark:from-gray-900 dark:to-black p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-xl">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-red-500 to-cyan-400 text-transparent bg-clip-text mb-1 sm:mb-2">Controle de Estoque</h1>
                <p className="text-gray-400 text-xs sm:text-sm">Gerencie entradas e saídas de medicamentos</p>
            </div>

            {/* Movimentar Estoque */}
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 dark:from-gray-900 dark:to-black rounded-xl sm:rounded-2xl shadow-2xl p-4 sm:p-6 lg:p-8">
                <h2 className="text-xl sm:text-2xl font-bold text-white mb-4 sm:mb-6 flex items-center gap-2">
                    <svg className="w-5 h-5 sm:w-6 sm:h-6 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                    </svg>
                    Movimentar Estoque
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 sm:gap-6 items-end">
                    <div className="sm:col-span-2 lg:col-span-5">
                        <label className="block mb-2 text-xs sm:text-sm font-semibold text-gray-200">Medicamento</label>
                        <select
                            value={selectedMedicamentoId}
                            onChange={(e) => setSelectedMedicamentoId(e.target.value)}
                            className="w-full px-3 sm:px-4 py-2.5 sm:py-3 bg-gray-700 border-2 border-gray-600 rounded-lg sm:rounded-xl text-white focus:outline-none focus:border-cyan-400 transition-colors text-sm sm:text-base"
                        >
                            <option value="" className="bg-gray-800">Selecione...</option>
                            {medicamentos.map(m => <option key={m.id} value={m.id} className="bg-gray-800">{m.nome}</option>)}
                        </select>
                    </div>
                    <div className="lg:col-span-3">
                        <label className="block mb-2 text-xs sm:text-sm font-semibold text-gray-200">Quantidade</label>
                        <input
                            type="number"
                            min="1"
                            value={quantidade}
                            onChange={(e) => setQuantidade(Number(e.target.value))}
                            className="w-full px-3 sm:px-4 py-2.5 sm:py-3 bg-gray-700 border-2 border-gray-600 rounded-lg sm:rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition-colors text-sm sm:text-base"
                            placeholder="0"
                        />
                    </div>
                    <div className="sm:col-span-2 lg:col-span-4 flex gap-2 sm:gap-3">
                        <button 
                            onClick={() => handleMovimentacao('adicionar')} 
                            className="flex-1 px-3 sm:px-4 py-2.5 sm:py-3 bg-green-600 text-white font-semibold rounded-lg sm:rounded-xl hover:bg-green-700 hover:scale-105 transform transition-all duration-200 flex items-center justify-center gap-1 sm:gap-2 text-sm sm:text-base"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                            </svg>
                            Adicionar
                        </button>
                        <button 
                            onClick={() => handleMovimentacao('remover')} 
                            className="flex-1 px-4 py-3 bg-red-600 text-white font-semibold rounded-xl hover:bg-red-700 hover:scale-105 transform transition-all duration-200 flex items-center justify-center gap-2"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 12H4" />
                            </svg>
                            Remover
                        </button>
                    </div>
                </div>
            </div>

            {/* Histórico de Movimentações */}
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 dark:from-gray-900 dark:to-black rounded-2xl shadow-2xl overflow-hidden">
                <div className="p-6 border-b border-gray-700">
                    <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                        <svg className="w-6 h-6 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Histórico de Movimentações
                    </h2>
                </div>
                {loadingHistorico ? (
                    <div className="p-12">
                        <Spinner/>
                    </div>
                ) : (
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-gradient-to-r from-gray-700 to-gray-800">
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">Data</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">Tipo</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">Quantidade</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">Estoque Atual</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700">
                            {historico.length > 0 ? historico.map((h, index) => {
                                const dataRaw = h.dataMovimentacao || (h as any).data || (h as any).dataHora || (h as any).createdAt;
                                const dataSemHora = dataRaw ? String(dataRaw).split(' ')[0] : 'Sem data';
                                
                                const saldoAtual = h.saldoAtual ?? (h as any).saldo ?? (h as any).estoqueAtual ?? (h as any).quantidadeAtual;
                                const medicamentoAtual = medicamentos.find(m => m.id === Number(selectedMedicamentoId));
                                const estoqueAtual = saldoAtual !== undefined ? saldoAtual : (medicamentoAtual?.quantidadeEstoque ?? '—');
                                
                                return (
                                <tr 
                                    key={h.id} 
                                    className="group hover:bg-gray-800 transition-colors duration-150"
                                    style={{ 
                                        animation: `fadeIn 0.3s ease-in ${index * 0.05}s both`
                                    }}
                                >
                                    <td className="px-6 py-4 whitespace-nowrap text-gray-300">{dataSemHora}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                                            h.tipo === 'ENTRADA' 
                                                ? 'bg-green-500 bg-opacity-20 text-green-400 border border-green-500' 
                                                : 'bg-red-500 bg-opacity-20 text-red-400 border border-red-500'
                                        }`}>
                                            {h.tipo === 'ENTRADA' ? '↑ ENTRADA' : '↓ SAÍDA'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="text-white font-semibold">{h.quantidade}</span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-cyan-500 bg-opacity-20 text-cyan-400 border border-cyan-500">
                                            {estoqueAtual}
                                        </span>
                                    </td>
                                </tr>
                            );
                            }) : (
                                <tr>
                                    <td colSpan={4} className="text-center py-12">
                                        <div className="text-gray-400">
                                            <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                            </svg>
                                            <p className="text-lg">Selecione um medicamento para ver o histórico.</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                )}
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
        </div>
    );
};

export default Estoque;


import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Cliente, Medicamento } from '../types';
import { useNotification } from '../hooks/useNotification';
import { formatCurrency } from '../utils/formatters';
import Spinner from '../components/Spinner';

interface VendaItemForm {
    medicamentoId: string;
    quantidade: number;
    nome: string;
    preco: number;
    estoque: number;
}

const NovaVenda = () => {
    const [clientes, setClientes] = useState<Cliente[]>([]);
    const [medicamentos, setMedicamentos] = useState<Medicamento[]>([]);
    const [selectedClienteId, setSelectedClienteId] = useState('');
    const [itensVenda, setItensVenda] = useState<VendaItemForm[]>([]);
    const [loading, setLoading] = useState(true);
    const { addNotification } = useNotification();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                const [clientesRes, medicamentosRes] = await Promise.all([
                    api.get<Cliente[]>('/clientes'),
                    api.get<Medicamento[]>('/medicamentos')
                ]);
                setClientes(clientesRes.data);
                setMedicamentos(medicamentosRes.data.filter(m => m.ativo && m.quantidade > 0));
            } catch (error: any) {
                const mensagemErro = error?.response?.data?.erro || error?.response?.data?.message || error?.message || 'Não foi possível carregar clientes e medicamentos. Verifique sua conexão.';
                addNotification(mensagemErro, 'error');
            } finally {
                setLoading(false);
            }
        };
        fetchInitialData();
    }, [addNotification]);
    
    const handleAddItem = () => {
        setItensVenda([...itensVenda, { medicamentoId: '', quantidade: 1, nome: '', preco: 0, estoque: 0 }]);
    };

    const handleItemChange = (index: number, field: keyof VendaItemForm, value: string | number) => {
        const newItems = [...itensVenda];
        const currentItem = newItems[index];

        if (field === 'medicamentoId') {
            const selectedMedicamento = medicamentos.find(m => m.id === Number(value));
            if (selectedMedicamento) {
                currentItem.medicamentoId = String(selectedMedicamento.id);
                currentItem.nome = selectedMedicamento.nome;
                currentItem.preco = selectedMedicamento.preco;
                currentItem.estoque = selectedMedicamento.quantidade;
                 if (currentItem.quantidade > selectedMedicamento.quantidade) {
                    currentItem.quantidade = selectedMedicamento.quantidade; // Adjust quantity if it exceeds stock
                }
            }
        } else if (field === 'quantidade') {
           const newQuantity = Number(value);
            if (newQuantity <= currentItem.estoque) {
                currentItem.quantidade = newQuantity;
            } else {
                currentItem.quantidade = currentItem.estoque;
                addNotification(`Estoque insuficiente! Máximo disponível para ${currentItem.nome} é ${currentItem.estoque} unidade(s).`, 'warning');
            }
        }
        setItensVenda(newItems);
    };

    const handleRemoveItem = (index: number) => {
        setItensVenda(itensVenda.filter((_, i) => i !== index));
    };

    const totalVenda = useMemo(() => {
        return itensVenda.reduce((acc, item) => acc + item.preco * item.quantidade, 0);
    }, [itensVenda]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedClienteId || itensVenda.length === 0) {
            addNotification('Por favor, selecione um cliente e adicione pelo menos um item antes de finalizar a venda.', 'error');
            return;
        }

        const payload = {
            clienteId: Number(selectedClienteId),
            itens: itensVenda.map(item => ({
                medicamentoId: Number(item.medicamentoId),
                quantidade: item.quantidade
            }))
        };
        
        try {
            await api.post('/vendas', payload);
            addNotification('Venda registrada com sucesso!', 'success');
            navigate('/vendas');
        } catch (error: any) {
            const mensagemErro = error?.response?.data?.erro || error?.response?.data?.message || error?.response?.data?.mensagem || 'Não foi possível registrar a venda. Verifique se há estoque suficiente para todos os itens.';
            addNotification(mensagemErro, 'error');
        }
    };

    if (loading) return <Spinner />;

    return (
        <div className="space-y-4 sm:space-y-6 px-2 sm:px-0">
            {/* Header com gradiente */}
            <div className="bg-gradient-to-r from-slate-800 to-slate-900 dark:from-gray-900 dark:to-black p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-xl">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-red-500 to-cyan-400 text-transparent bg-clip-text">Registrar Nova Venda</h1>
                <p className="text-gray-400 text-xs sm:text-sm mt-2">Adicione os itens e finalize a venda</p>
            </div>

            {/* Formulário */}
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 dark:from-gray-900 dark:to-black rounded-xl sm:rounded-2xl shadow-2xl p-4 sm:p-6 lg:p-8">
                <form onSubmit={handleSubmit} className="space-y-6 sm:space-y-8">
                    {/* Seleção de Cliente */}
                    <div>
                        <label className="block mb-2 sm:mb-3 text-xs sm:text-sm font-semibold text-gray-200">Cliente</label>
                        <select
                            value={selectedClienteId}
                            onChange={(e) => setSelectedClienteId(e.target.value)}
                            className="w-full px-3 sm:px-4 py-2.5 sm:py-3 bg-gray-700 border-2 border-gray-600 rounded-lg sm:rounded-xl text-white focus:outline-none focus:border-cyan-400 transition-colors text-sm sm:text-base"
                            required
                        >
                            <option value="" className="bg-gray-800">Selecione um cliente...</option>
                            {clientes.map(c => <option key={c.id} value={c.id} className="bg-gray-800">{c.nome}</option>)}
                        </select>
                    </div>

                    {/* Itens da Venda */}
                    <div>
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0 mb-4">
                            <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                                <svg className="w-5 h-5 sm:w-6 sm:h-6 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                                Itens da Venda
                            </h2>
                            <button 
                                type="button" 
                                onClick={handleAddItem} 
                                className="w-full sm:w-auto px-3 sm:px-4 py-2 bg-gradient-to-r from-cyan-400 to-cyan-500 text-white font-semibold rounded-lg sm:rounded-xl hover:shadow-lg hover:scale-105 transform transition-all duration-200 flex items-center justify-center gap-2 text-sm sm:text-base"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                                </svg>
                                Adicionar Item
                            </button>
                        </div>

                        <div className="space-y-4">
                            {itensVenda.map((item, index) => (
                                <div key={index} className="bg-gray-700 p-4 sm:p-5 rounded-lg sm:rounded-xl border-2 border-gray-600 hover:border-cyan-400 transition-colors">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 sm:gap-4 items-end">
                                        <div className="md:col-span-5">
                                            <label className="block mb-2 text-xs font-semibold text-gray-300">Medicamento</label>
                                            <select
                                                value={item.medicamentoId}
                                                onChange={(e) => handleItemChange(index, 'medicamentoId', e.target.value)}
                                                className="w-full px-3 py-2 bg-gray-600 border-2 border-gray-500 rounded-lg text-white focus:outline-none focus:border-cyan-400 transition-colors text-sm"
                                                required
                                            >
                                                <option value="" className="bg-gray-800">Selecione...</option>
                                                {medicamentos.map(m => (
                                                    <option key={m.id} value={m.id} className="bg-gray-800">
                                                        {m.nome} (Estoque: {m.quantidade})
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="md:col-span-2">
                                            <label className="block mb-2 text-xs font-semibold text-gray-300">Quantidade</label>
                                            <input
                                                type="number"
                                                min="1"
                                                max={item.estoque}
                                                value={item.quantidade}
                                                onChange={(e) => handleItemChange(index, 'quantidade', e.target.value)}
                                                className="w-full px-3 py-2 bg-gray-600 border-2 border-gray-500 rounded-lg text-white focus:outline-none focus:border-cyan-400 transition-colors text-sm"
                                                required
                                            />
                                        </div>
                                        <div className="md:col-span-3">
                                            <label className="block mb-2 text-xs font-semibold text-gray-300">Subtotal</label>
                                            <div className="px-3 py-2 bg-gray-600 border-2 border-gray-500 rounded-lg text-green-400 font-bold text-sm">
                                                {formatCurrency(item.preco * item.quantidade)}
                                            </div>
                                        </div>
                                        <div className="md:col-span-2 flex items-end">
                                            <button 
                                                type="button" 
                                                onClick={() => handleRemoveItem(index)} 
                                                className="w-full px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-semibold text-sm flex items-center justify-center gap-2"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                                Remover
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {itensVenda.length === 0 && (
                                <div className="text-center py-12 text-gray-400">
                                    <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                                    </svg>
                                    <p className="text-lg">Nenhum item adicionado</p>
                                    <p className="text-sm">Clique em "Adicionar Item" para começar</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Total */}
                    <div className="bg-gradient-to-r from-gray-700 to-gray-800 p-6 rounded-xl border-2 border-cyan-400">
                        <div className="flex justify-between items-center">
                            <span className="text-2xl font-bold text-white">Total:</span>
                            <span className="text-3xl font-extrabold text-green-400">{formatCurrency(totalVenda)}</span>
                        </div>
                    </div>

                    {/* Botões de Ação */}
                    <div className="flex justify-end space-x-4 pt-4 border-t border-gray-700">
                        <button 
                            type="button" 
                            onClick={() => navigate('/vendas')} 
                            className="px-6 py-3 bg-gray-700 text-gray-200 font-semibold rounded-xl hover:bg-gray-600 transition-colors"
                        >
                            Cancelar
                        </button>
                        <button 
                            type="submit" 
                            className="px-6 py-3 bg-gradient-to-r from-cyan-400 to-cyan-500 text-white font-semibold rounded-xl hover:shadow-lg hover:scale-105 transform transition-all duration-200"
                        >
                            Finalizar Venda
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default NovaVenda;

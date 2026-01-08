
import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { Medicamento, Categoria, ApiValidationError } from '../types';
import { formatCurrency, formatDate, maskDate, formatInputDateToISO, formatISOToInputDate } from '../utils/formatters';
import { useNotification } from '../hooks/useNotification';
import Spinner from '../components/Spinner';
import Modal from '../components/Modal';

const Medicamentos = () => {
    const [medicamentos, setMedicamentos] = useState<Medicamento[]>([]);
    const [categorias, setCategorias] = useState<Categoria[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingMedicamento, setEditingMedicamento] = useState<Medicamento | null>(null);
    const [formState, setFormState] = useState({
        nome: '',
        preco: '',
        quantidade: '',
        validade: '',
        categoriaId: '',
        ativo: true
    });
    const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
    const [searchTerm, setSearchTerm] = useState('');

    const { addNotification } = useNotification();

    const fetchMedicamentos = useCallback(async () => {
        try {
            const response = await api.get<Medicamento[]>('/medicamentos');
            setMedicamentos(response.data);
        } catch (error: any) {
            const mensagemErro = error?.response?.data?.erro || error?.response?.data?.message || error?.message || 'Não foi possível carregar a lista de medicamentos. Verifique sua conexão.';
            addNotification(mensagemErro, 'error');
        } finally {
            setLoading(false);
        }
    }, [addNotification]);

    useEffect(() => {
        const fetchInitialData = async () => {
            setLoading(true);
            try {
                const catResponse = await api.get<Categoria[]>('/categorias');
                setCategorias(catResponse.data);
                await fetchMedicamentos();
            } catch (error: any) {
                const mensagemErro = error?.response?.data?.erro || error?.response?.data?.message || error?.message || 'Não foi possível carregar as categorias. Verifique sua conexão.';
                addNotification(mensagemErro, 'error');
            }
        };
        fetchInitialData();
    }, [fetchMedicamentos, addNotification]);
    
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        if (type === 'checkbox') {
            const { checked } = e.target as HTMLInputElement;
            setFormState(prev => ({ ...prev, [name]: checked }));
        } else if (name === 'validade') {
            setFormState(prev => ({ ...prev, [name]: maskDate(value) }));
        } else {
            setFormState(prev => ({ ...prev, [name]: value }));
        }
    };

    const resetForm = () => {
        setFormState({ nome: '', preco: '', quantidade: '', validade: '', categoriaId: '', ativo: true });
        setFormErrors({});
        setEditingMedicamento(null);
    };

    const openModalForNew = () => {
        resetForm();
        setIsModalOpen(true);
    };

    const openModalForEdit = (medicamento: Medicamento) => {
        setEditingMedicamento(medicamento);
        setFormState({
            nome: medicamento.nome,
            preco: String(medicamento.preco),
            quantidade: String(medicamento.quantidade),
            validade: formatISOToInputDate(medicamento.validade),
            categoriaId: String(medicamento.categoria.id),
            ativo: medicamento.ativo
        });
        setFormErrors({});
        setIsModalOpen(true);
    };

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormErrors({});

        const payload = {
            nome: formState.nome,
            preco: parseFloat(formState.preco),
            quantidade: parseInt(formState.quantidade, 10),
            validade: formatInputDateToISO(formState.validade),
            ativo: formState.ativo,
            categoria: { id: parseInt(formState.categoriaId, 10) }
        };

        try {
            if (editingMedicamento) {
                await api.put(`/medicamentos/${editingMedicamento.id}`, payload);
                addNotification('Medicamento atualizado com sucesso!', 'success');
            } else {
                await api.post('/medicamentos', payload);
                addNotification('Medicamento criado com sucesso!', 'success');
            }
            fetchMedicamentos();
            setIsModalOpen(false);
        } catch (error: any) {
            console.error('Erro ao salvar medicamento:', error.response?.data || error.message);
            
            if (error.response && error.response.data && error.response.data.campos) {
                const apiError = error.response.data as ApiValidationError;
                setFormErrors(apiError.campos);
                console.log('Erros de campos:', apiError.campos);
                
                // Criar mensagem detalhada listando todos os campos com erro
                const camposErro = Object.entries(apiError.campos);
                if (camposErro.length > 0) {
                    const mensagens = camposErro.map(([campo, mensagem]) => {
                        const campoFormatado = campo.charAt(0).toUpperCase() + campo.slice(1);
                        return `${campoFormatado}: ${mensagem}`;
                    }).join(' • ');
                    addNotification(`Por favor, corrija os seguintes campos: ${mensagens}`, 'error');
                } else {
                    addNotification(apiError.erro || 'Erro de validação. Verifique os campos em destaque.', 'error');
                }
            } else {
                const mensagemErro = error?.response?.data?.mensagem || error?.response?.data?.erro || error?.response?.data?.message || 'Ocorreu um erro ao salvar o medicamento';
                
                // Se a mensagem é sobre quantidade, mostrar erro no campo específico
                if (mensagemErro.toLowerCase().includes('quantidade')) {
                    setFormErrors({ quantidade: mensagemErro });
                }
                
                addNotification(mensagemErro, 'error');
            }
        }
    };

    const handleDelete = async (id: number) => {
        if (window.confirm('Tem certeza que deseja deletar este medicamento?')) {
            try {
                await api.delete(`/medicamentos/${id}`);
                addNotification('Medicamento deletado com sucesso!', 'success');
                fetchMedicamentos();
            } catch (error: any) {
                const mensagemErro = error?.response?.data?.erro || error?.response?.data?.message || error?.response?.data?.mensagem || 'Não foi possível deletar o medicamento. Verifique se não há vendas associadas a ele.';
                addNotification(mensagemErro, 'error');
            }
        }
    };
    
    const toggleStatus = async (medicamento: Medicamento) => {
        try {
            await api.patch(`/medicamentos/${medicamento.id}/status?ativo=${!medicamento.ativo}`);
            addNotification('Status alterado com sucesso!', 'success');
            fetchMedicamentos();
        } catch (error: any) {
            const mensagemErro = error?.response?.data?.erro || error?.response?.data?.message || error?.response?.data?.mensagem || 'Não foi possível alterar o status do medicamento.';
            addNotification(mensagemErro, 'error');
        }
    };

    const filteredMedicamentos = medicamentos.filter(m => 
        m.nome.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <Spinner />;

    return (
        <div className="space-y-4 sm:space-y-6 px-2 sm:px-0">
            {/* Header com gradiente */}
            <div className="flex flex-col gap-3 sm:gap-4 bg-gradient-to-r from-slate-800 to-slate-900 dark:from-gray-900 dark:to-black p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-xl">
                <div>
                    <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-red-500 to-cyan-400 text-transparent bg-clip-text mb-1 sm:mb-2">Medicamentos</h1>
                    <p className="text-gray-400 text-xs sm:text-sm">Gerencie o catálogo de medicamentos</p>
                </div>
                <button 
                    onClick={openModalForNew} 
                    className="w-full sm:w-auto px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-cyan-400 to-cyan-500 text-white font-semibold rounded-lg sm:rounded-xl hover:shadow-lg hover:scale-105 transform transition-all duration-200 flex items-center justify-center gap-2 text-sm sm:text-base"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                    </svg>
                    Novo Medicamento
                </button>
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
                    placeholder="Buscar por nome..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full sm:w-auto sm:min-w-[300px] md:w-96 pl-10 sm:pl-12 pr-3 sm:pr-4 py-2.5 sm:py-3 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-lg sm:rounded-xl focus:outline-none focus:border-cyan-400 transition-colors text-gray-800 dark:text-white shadow-sm text-sm sm:text-base"
                />
            </div>

            {/* Tabela moderna com cards em mobile */}
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 dark:from-gray-900 dark:to-black rounded-xl sm:rounded-2xl shadow-2xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[800px]">
                        <thead>
                            <tr className="bg-gradient-to-r from-gray-700 to-gray-800">
                                <th className="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">ID</th>
                                <th className="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">Nome</th>
                                <th className="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">Preço</th>
                                <th className="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">Estoque</th>
                                <th className="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">Validade</th>
                                <th className="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">Categoria</th>
                                <th className="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-4 text-right text-xs font-bold text-gray-300 uppercase tracking-wider">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700">
                            {filteredMedicamentos.map((m, index) => (
                                <tr 
                                    key={m.id} 
                                    className="group hover:bg-gray-800 transition-colors duration-150"
                                    style={{ 
                                        animation: `fadeIn 0.3s ease-in ${index * 0.05}s both`
                                    }}
                                >
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="text-cyan-400 font-mono font-semibold">{m.id}</span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center">
                                            <div className="w-2 h-2 rounded-full bg-cyan-400 mr-3 group-hover:animate-pulse"></div>
                                            <span className="font-semibold text-white text-base">{m.nome}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="text-green-400 font-semibold">{formatCurrency(m.preco)}</span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                                            m.quantidade > 15 ? 'bg-green-900 bg-opacity-30 text-green-400' : 
                                            m.quantidade > 5 ? 'bg-yellow-900 bg-opacity-30 text-yellow-400' : 
                                            'bg-red-900 bg-opacity-30 text-red-400'
                                        }`}>
                                            {m.quantidade}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-gray-300">{formatDate(m.validade)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="px-3 py-1 bg-gray-700 text-gray-300 rounded-lg text-sm">{m.categoria.nome}</span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <button
                                            onClick={() => toggleStatus(m)}
                                            className={`px-3 py-1 rounded-full text-xs font-bold transition-all duration-200 hover:scale-105 ${
                                                m.ativo 
                                                    ? 'bg-green-500 bg-opacity-20 text-green-400 border border-green-500 hover:bg-opacity-30' 
                                                    : 'bg-red-500 bg-opacity-20 text-red-400 border border-red-500 hover:bg-opacity-30'
                                            }`}
                                        >
                                            {m.ativo ? 'Ativo' : 'Inativo'}
                                        </button>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right space-x-3">
                                        <button 
                                            onClick={() => openModalForEdit(m)} 
                                            className="font-semibold text-cyan-400 hover:text-cyan-300 transition-colors"
                                        >
                                            Editar
                                        </button>
                                        <button 
                                            onClick={() => handleDelete(m.id)} 
                                            className="font-semibold text-red-500 hover:text-red-400 transition-colors"
                                        >
                                            Deletar
                                        </button>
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

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingMedicamento ? 'Editar Medicamento' : 'Novo Medicamento'}>
                <form onSubmit={handleFormSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block mb-2 text-sm font-semibold text-gray-200">Nome</label>
                            <input 
                                type="text" 
                                name="nome" 
                                value={formState.nome} 
                                onChange={handleInputChange} 
                                className="w-full px-4 py-3 bg-gray-700 border-2 border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition-colors" 
                                placeholder="Digite o nome do medicamento"
                                required 
                            />
                            {formErrors.nome && <p className="text-red-400 text-xs mt-2 flex items-center gap-1">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                                {formErrors.nome}
                            </p>}
                        </div>
                        <div>
                            <label className="block mb-2 text-sm font-semibold text-gray-200">Categoria</label>
                            <select 
                                name="categoriaId" 
                                value={formState.categoriaId} 
                                onChange={handleInputChange} 
                                className="w-full px-4 py-3 bg-gray-700 border-2 border-gray-600 rounded-xl text-white focus:outline-none focus:border-cyan-400 transition-colors cursor-pointer" 
                                required
                            >
                                <option value="" className="bg-gray-800">Selecione...</option>
                                {categorias.map(c => <option key={c.id} value={c.id} className="bg-gray-800">{c.nome}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block mb-2 text-sm font-semibold text-gray-200">Preço</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-green-400 font-semibold">R$</span>
                                <input 
                                    type="number" 
                                    name="preco" 
                                    step="0.01" 
                                    value={formState.preco} 
                                    onChange={handleInputChange} 
                                    className="w-full pl-12 pr-4 py-3 bg-gray-700 border-2 border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition-colors" 
                                    placeholder="0.00"
                                    required 
                                />
                            </div>
                            {formErrors.preco && <p className="text-red-400 text-xs mt-2 flex items-center gap-1">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                                {formErrors.preco}
                            </p>}
                        </div>
                        <div>
                            <label className="block mb-2 text-sm font-semibold text-gray-200">Quantidade</label>
                            <input 
                                type="number" 
                                name="quantidade" 
                                value={formState.quantidade} 
                                onChange={handleInputChange} 
                                className="w-full px-4 py-3 bg-gray-700 border-2 border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition-colors" 
                                placeholder="0"
                                required 
                            />
                            {formErrors.quantidade && <p className="text-red-400 text-xs mt-2 flex items-center gap-1">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                                {formErrors.quantidade}
                            </p>}
                        </div>
                         <div>
                            <label className="block mb-2 text-sm font-semibold text-gray-200">Validade (DD/MM/AAAA)</label>
                            <input 
                                type="text" 
                                name="validade" 
                                value={formState.validade} 
                                onChange={handleInputChange} 
                                className="w-full px-4 py-3 bg-gray-700 border-2 border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition-colors" 
                                placeholder="31/12/2026"
                                required 
                            />
                        </div>
                        <div className="flex items-center pt-8">
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input 
                                    type="checkbox" 
                                    id="ativo" 
                                    name="ativo" 
                                    checked={formState.ativo} 
                                    onChange={handleInputChange} 
                                    className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-cyan-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-400"></div>
                                <span className="ml-3 text-sm font-semibold text-gray-200">Medicamento Ativo</span>
                            </label>
                        </div>
                    </div>
                    <div className="flex justify-end space-x-4 pt-4 border-t border-gray-700">
                        <button 
                            type="button" 
                            onClick={() => setIsModalOpen(false)} 
                            className="px-6 py-3 bg-gray-700 text-gray-200 font-semibold rounded-xl hover:bg-gray-600 transition-colors"
                        >
                            Cancelar
                        </button>
                        <button 
                            type="submit" 
                            className="px-6 py-3 bg-gradient-to-r from-cyan-400 to-cyan-500 text-white font-semibold rounded-xl hover:shadow-lg hover:scale-105 transform transition-all duration-200"
                        >
                            Salvar
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Medicamentos;

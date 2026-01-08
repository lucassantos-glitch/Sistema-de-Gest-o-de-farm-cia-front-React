
import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { Categoria, ApiValidationError } from '../types';
import { useNotification } from '../hooks/useNotification';
import Spinner from '../components/Spinner';
import Modal from '../components/Modal';

const Categorias = () => {
    const [categorias, setCategorias] = useState<Categoria[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCategoria, setEditingCategoria] = useState<Categoria | null>(null);
    const [formState, setFormState] = useState({ nome: '' });
    const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
    const [searchTerm, setSearchTerm] = useState('');
    const { addNotification } = useNotification();

    const fetchCategorias = useCallback(async () => {
        try {
            const response = await api.get<Categoria[]>('/categorias');
            setCategorias(response.data);
        } catch (error: any) {
            const mensagemErro = error?.response?.data?.erro || error?.response?.data?.message || error?.message || 'Não foi possível carregar a lista de categorias. Verifique sua conexão.';
            addNotification(mensagemErro, 'error');
        } finally {
            setLoading(false);
        }
    }, [addNotification]);

    useEffect(() => {
        fetchCategorias();
    }, [fetchCategorias]);

    const resetForm = () => {
        setFormState({ nome: '' });
        setFormErrors({});
        setEditingCategoria(null);
    };

    const openModalForNew = () => {
        resetForm();
        setIsModalOpen(true);
    };

    const openModalForEdit = (categoria: Categoria) => {
        setEditingCategoria(categoria);
        setFormState({ nome: categoria.nome });
        setFormErrors({});
        setIsModalOpen(true);
    };

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormErrors({});
        try {
            if (editingCategoria) {
                await api.put(`/categorias/${editingCategoria.id}`, formState);
                addNotification('Categoria atualizada com sucesso!', 'success');
            } else {
                await api.post('/categorias', formState);
                addNotification('Categoria criada com sucesso!', 'success');
            }
            fetchCategorias();
            setIsModalOpen(false);
        } catch (error: any) {
            if (error.response && error.response.data && error.response.data.campos) {
                const apiError = error.response.data as ApiValidationError;
                setFormErrors(apiError.campos);
                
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
                const mensagemErro = error?.response?.data?.mensagem || error?.response?.data?.erro || error?.response?.data?.message || 'Ocorreu um erro ao salvar a categoria';
                
                // Detecta erro de categoria duplicada
                if (mensagemErro.toLowerCase().includes('já existe') || 
                    mensagemErro.toLowerCase().includes('duplicad') || 
                    mensagemErro.toLowerCase().includes('unique') ||
                    error?.response?.status === 409) {
                    addNotification(`Já existe uma categoria com o nome "${formState.nome}". Por favor, escolha outro nome.`, 'error');
                    setFormErrors({ nome: 'Esta categoria já existe' });
                } else {
                    addNotification(mensagemErro, 'error');
                }
            }
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm('Tem certeza que deseja excluir esta categoria?')) return;
        try {
            // Verifica se há medicamentos vinculados à categoria
            const medicamentosResponse = await api.get('/medicamentos');
            const medicamentosVinculados = medicamentosResponse.data.filter(
                (med: any) => {
                    const catId = med.categoria?.id || med.categoriaId || med.idCategoria;
                    return catId === id || String(catId) === String(id);
                }
            );

            if (medicamentosVinculados.length > 0) {
                addNotification(
                    `Não é possível excluir esta categoria. Existem ${medicamentosVinculados.length} medicamento(s) vinculado(s) a ela.`,
                    'error'
                );
                return;
            }

            await api.delete(`/categorias/${id}`);
            addNotification('Categoria excluída com sucesso!', 'success');
            fetchCategorias();
        } catch (error: any) {
            console.error('Erro ao excluir categoria:', error.response?.data || error.message);
            
            // Trata erros de vinculação retornados pelo backend
            if (error.response?.status === 400 || error.response?.status === 409) {
                const mensagem = error.response?.data?.erro || error.response?.data?.message;
                if (mensagem && (mensagem.includes('vinculad') || mensagem.includes('associad') || mensagem.includes('medicamento'))) {
                    addNotification('Não é possível excluir esta categoria pois existem medicamentos vinculados a ela.', 'error');
                } else {
                    addNotification(mensagem || 'Não é possível excluir esta categoria.', 'error');
                }
            } else if (error.response?.status === 500) {
                // Erro 500 indica problema no servidor (provavelmente constraint ou erro interno)
                const backendMessage = error.response?.data?.erro || error.response?.data?.message || error.response?.data?.error;
                addNotification(
                    backendMessage || 'Erro no servidor ao excluir categoria. Verifique se não há restrições no banco de dados.',
                    'error'
                );
            } else {
                const mensagem = error.response?.data?.erro || error.response?.data?.message || 'Erro ao excluir categoria.';
                addNotification(mensagem, 'error');
            }
        }
    };

    const filteredCategorias = categorias.filter(c =>
        c.nome.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <Spinner />;

    return (
        <div className="space-y-4 sm:space-y-6 px-2 sm:px-0">
            {/* Header com gradiente */}
            <div className="flex flex-col gap-3 sm:gap-4 bg-gradient-to-r from-slate-800 to-slate-900 dark:from-gray-900 dark:to-black p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-xl">
                <div>
                    <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-red-500 to-cyan-400 text-transparent bg-clip-text mb-1 sm:mb-2">Categorias</h1>
                    <p className="text-gray-400 text-xs sm:text-sm">Gerencie as categorias de medicamentos</p>
                </div>
                <button 
                    onClick={openModalForNew} 
                    className="w-full sm:w-auto px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-cyan-400 to-cyan-500 text-white font-semibold rounded-lg sm:rounded-xl hover:shadow-lg hover:scale-105 transform transition-all duration-200 flex items-center justify-center gap-2 text-sm sm:text-base"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                    </svg>
                    Nova Categoria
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
                    placeholder="Buscar categoria..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full sm:w-auto sm:min-w-[300px] md:w-96 pl-10 sm:pl-12 pr-3 sm:pr-4 py-2.5 sm:py-3 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-lg sm:rounded-xl focus:outline-none focus:border-cyan-400 transition-colors text-gray-800 dark:text-white shadow-sm text-sm sm:text-base"
                />
            </div>

            {/* Tabela moderna */}
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 dark:from-gray-900 dark:to-black rounded-xl sm:rounded-2xl shadow-2xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-gradient-to-r from-gray-700 to-gray-800">
                                <th className="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">ID</th>
                                <th className="px-3 sm:px-6 py-3 sm:py-4 text-left text-xs font-bold text-gray-300 uppercase tracking-wider">Nome</th>
                                <th className="px-3 sm:px-6 py-3 sm:py-4 text-right text-xs font-bold text-gray-300 uppercase tracking-wider">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700">
                            {filteredCategorias.map((c, index) => (
                                <tr 
                                    key={c.id} 
                                    className="group hover:bg-gray-800 transition-colors duration-150"
                                    style={{ 
                                        animation: `fadeIn 0.3s ease-in ${index * 0.05}s both`
                                    }}
                                >
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="text-cyan-400 font-mono font-semibold">{c.id}</span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center">
                                            <div className="w-2 h-2 rounded-full bg-cyan-400 mr-3 group-hover:animate-pulse"></div>
                                            <span className="font-semibold text-white text-base">{c.nome}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right space-x-3">
                                        <button 
                                            onClick={() => openModalForEdit(c)} 
                                            className="font-semibold text-cyan-400 hover:text-cyan-300 transition-colors"
                                        >
                                            Editar
                                        </button>
                                        <button 
                                            onClick={() => handleDelete(c.id)} 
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

            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingCategoria ? 'Editar Categoria' : 'Nova Categoria'}>
                <form onSubmit={handleFormSubmit} className="space-y-6">
                    <div>
                        <label htmlFor="nome" className="block mb-2 text-sm font-semibold text-gray-200">Nome</label>
                        <input
                            type="text"
                            id="nome"
                            name="nome"
                            value={formState.nome}
                            onChange={(e) => setFormState({ nome: e.target.value })}
                            className="w-full px-4 py-3 bg-gray-700 border-2 border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 transition-colors"
                            placeholder="Digite o nome da categoria"
                            required
                        />
                         {formErrors.nome && <p className="text-red-400 text-xs mt-2 flex items-center gap-1">
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                            {formErrors.nome}
                        </p>}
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

export default Categorias;

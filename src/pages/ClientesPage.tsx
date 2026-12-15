import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { api, extractList, formatDate } from '../services/api';
import type { Cliente } from '../types/api';
import { Modal } from '../components/Modal';

const emptyForm: Cliente = {
  nomeCliente: '',
  cpf: '',
  telefone: '',
  email: '',
  dtNascimento: '',
};

export function ClientesPage() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Cliente>(emptyForm);
  const [saving, setSaving] = useState(false);

  async function fetchClientes() {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get('/clientes');
      setClientes(extractList<Cliente>(data));
    } catch {
      setError('Erro ao carregar a lista de clientes.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchClientes();
  }, []);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(cliente: Cliente) {
    setEditingId(cliente.id ?? null);
    setForm({
      nomeCliente: cliente.nomeCliente ?? '',
      cpf: cliente.cpf ?? '',
      telefone: cliente.telefone ?? '',
      email: cliente.email ?? '',
      dtNascimento: cliente.dtNascimento
        ? cliente.dtNascimento.split('T')[0]
        : '',
    });
    setModalOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload: Cliente = {
      nomeCliente: form.nomeCliente,
      cpf: form.cpf.replace(/\D/g, ''),
      telefone: form.telefone.replace(/\D/g, ''),
      email: form.email,
      dtNascimento: form.dtNascimento || undefined,
    };

    try {
      if (editingId) {
        await api.put(`/clientes/${editingId}`, payload);
      } else {
        await api.post('/clientes', payload);
      }
      setModalOpen(false);
      await fetchClientes();
    } catch {
      setError(
        'Não foi possível salvar o cliente. Confira se o CPF tem 11 dígitos e o telefone de 10 a 12 dígitos.'
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id?: number) {
    if (!id) return;
    if (!window.confirm('Tem certeza que deseja excluir este cliente?')) return;

    try {
      await api.delete(`/clientes/${id}`);
      await fetchClientes();
    } catch {
      setError(
        'Não foi possível excluir o cliente (pode haver locações vinculadas).'
      );
    }
  }

  const termo = search.toLowerCase();
  const filtered = clientes.filter((cliente) => {
    if (!cliente || typeof cliente !== 'object') return false;

    const nome = String(cliente.nomeCliente ?? '').toLowerCase();
    const cpf = String(cliente.cpf ?? '');
    const email = String(cliente.email ?? '').toLowerCase();

    return nome.includes(termo) || cpf.includes(search) || email.includes(termo);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Clientes</h1>
          <p className="text-sm text-slate-500 mt-1">
            Gerencie o cadastro de clientes e inquilinos
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Novo Cliente
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-700">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="relative max-w-md">
        <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nome, CPF ou e-mail..."
          className="w-full rounded-xl bg-white border border-slate-200 pl-10 pr-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        />
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Carregando clientes...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="h-10 w-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-700">
              Nenhum cliente encontrado
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Cadastre um novo cliente para começar.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3.5">Nome</th>
                  <th className="px-6 py-3.5">CPF</th>
                  <th className="px-6 py-3.5">Telefone</th>
                  <th className="px-6 py-3.5">E-mail</th>
                  <th className="px-6 py-3.5">Nascimento</th>
                  <th className="px-6 py-3.5 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((cliente) => (
                  <tr key={cliente.id} className="hover:bg-slate-50/80">
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {cliente.nomeCliente}
                    </td>
                    <td className="px-6 py-4 text-slate-600">{cliente.cpf}</td>
                    <td className="px-6 py-4 text-slate-600">
                      {cliente.telefone || '—'}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {cliente.email || '—'}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {formatDate(cliente.dtNascimento)}
                    </td>
                    <td className="px-6 py-4 text-right space-x-1">
                      <button
                        type="button"
                        onClick={() => openEdit(cliente)}
                        className="inline-flex rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 transition-colors cursor-pointer"
                        title="Editar"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(cliente.id)}
                        className="inline-flex rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                        title="Excluir"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Editar Cliente' : 'Novo Cliente'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Nome Completo *
            </label>
            <input
              type="text"
              required
              value={form.nomeCliente}
              onChange={(e) =>
                setForm({ ...form, nomeCliente: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                CPF (11 números) *
              </label>
              <input
                type="text"
                required
                maxLength={11}
                value={form.cpf}
                onChange={(e) =>
                  setForm({ ...form, cpf: e.target.value.replace(/\D/g, '') })
                }
                placeholder="00000000000"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Telefone (DDD + número)
              </label>
              <input
                type="text"
                maxLength={12}
                value={form.telefone}
                onChange={(e) =>
                  setForm({
                    ...form,
                    telefone: e.target.value.replace(/\D/g, ''),
                  })
                }
                placeholder="98999999999"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                E-mail
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Data de Nascimento
              </label>
              <input
                type="date"
                value={form.dtNascimento ?? ''}
                onChange={(e) =>
                  setForm({ ...form, dtNascimento: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
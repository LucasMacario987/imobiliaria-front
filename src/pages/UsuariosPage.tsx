import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { api, extractList } from '../services/api';
import type {
  Usuario,
  UsuarioCreatePayload,
  UsuarioUpdatePayload,
} from '../types/api';
import { Modal } from '../components/Modal';

export function UsuariosPage() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [nome, setNome] = useState('');
  const [login, setLogin] = useState('');
  const [senha, setSenha] = useState('');
  const [ativo, setAtivo] = useState(true);
  const [perfil, setPerfil] = useState('ADMIN');
  const [saving, setSaving] = useState(false);

  async function fetchUsuarios() {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get('/usuarios');
      setUsuarios(extractList<Usuario>(data));
    } catch {
      setError('Erro ao carregar usuários (verifique se possui perfil ADMIN).');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchUsuarios();
  }, []);

  function openCreate() {
    setEditingId(null);
    setNome('');
    setLogin('');
    setSenha('');
    setAtivo(true);
    setPerfil('ATENDENTE');
    setModalOpen(true);
  }

  function openEdit(u: Usuario) {
    setEditingId(u.id ?? null);
    setNome(u.nome ?? '');
    setLogin(u.login ?? '');
    setSenha('');
    setAtivo(u.ativo);
    setPerfil(u.perfis?.[0] ?? 'ATENDENTE');
    setModalOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      if (editingId) {
        const payload: UsuarioUpdatePayload = {
          nome,
          senha: senha || undefined,
          ativo,
          perfis: [perfil],
        };
        await api.put(`/usuarios/${editingId}`, payload);
      } else {
        const payload: UsuarioCreatePayload = {
          nome,
          login,
          senha,
          perfis: [perfil],
        };
        await api.post('/usuarios', payload);
      }
      setModalOpen(false);
      await fetchUsuarios();
    } catch {
      setError(
        'Não foi possível salvar o usuário (senha mínima de 6 caracteres).'
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id?: number) {
    if (!id) return;
    if (!window.confirm('Tem certeza que deseja excluir este usuário?')) return;

    try {
      await api.delete(`/usuarios/${id}`);
      await fetchUsuarios();
    } catch {
      setError('Não foi possível excluir o usuário.');
    }
  }

  const termo = search.toLowerCase();
  const filtered = usuarios.filter(
    (u) =>
      (u.nome ?? '').toLowerCase().includes(termo) ||
      (u.login ?? '').toLowerCase().includes(termo)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Usuários</h1>
          <p className="text-sm text-slate-500 mt-1">
            Gerenciamento de contas e perfis de acesso ao sistema
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Novo Usuário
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
          placeholder="Buscar por nome ou login..."
          className="w-full rounded-xl bg-white border border-slate-200 pl-10 pr-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
        />
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Carregando usuários...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <ShieldCheck className="h-10 w-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-700">
              Nenhum usuário encontrado
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3.5">Nome</th>
                  <th className="px-6 py-3.5">Login</th>
                  <th className="px-6 py-3.5">Perfis</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/80">
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {u.nome}
                    </td>
                    <td className="px-6 py-4 text-slate-600">{u.login}</td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {(u.perfis ?? []).map((p) => (
                          <span
                            key={p}
                            className="inline-flex rounded-lg bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700"
                          >
                            {p}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          u.ativo
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {u.ativo ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-1">
                      <button
                        type="button"
                        onClick={() => openEdit(u)}
                        className="inline-flex rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer"
                        title="Editar"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(u.id)}
                        className="inline-flex rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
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
        title={editingId ? 'Editar Usuário' : 'Novo Usuário'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Nome *
            </label>
            <input
              type="text"
              required
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </div>

          {!editingId && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Login *
              </label>
              <input
                type="text"
                required
                minLength={3}
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Senha {editingId ? '(opcional)' : '*'}
              </label>
              <input
                type="password"
                required={!editingId}
                minLength={6}
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Perfil *
              </label>
              <select
                value={perfil}
                onChange={(e) => setPerfil(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              >
                <option value="ADMIN">ADMIN</option>
                <option value="ATENDENTE">ATENDENTE</option>
                <option value="CLIENTE">CLIENTE</option>
              </select>
            </div>
          </div>

          {editingId && (
            <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={ativo}
                onChange={(e) => setAtivo(e.target.checked)}
                className="rounded border-slate-300 text-indigo-600"
              />
              Usuário ativo
            </label>
          )}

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
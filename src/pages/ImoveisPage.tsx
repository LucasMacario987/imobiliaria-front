import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Bath,
  BedDouble,
  Building2,
  Maximize2,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { api, extractList, formatCurrency } from '../services/api';
import type { Imovel } from '../types/api';
import { Modal } from '../components/Modal';

const emptyForm: Imovel = {
  tipoImovel: 'Apartamento',
  endereco: '',
  cidade: 'São Luís',
  cep: '',
  dormitorios: 2,
  banheiros: 1,
  suites: 0,
  metragem: 60,
  valorAluguelSug: 1500,
  valorDiaria: 100,
  obs: '',
};

export function ImoveisPage() {
  const [imoveis, setImoveis] = useState<Imovel[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<Imovel>(emptyForm);
  const [saving, setSaving] = useState(false);

  async function fetchImoveis() {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get('/imoveis');
      setImoveis(extractList<Imovel>(data));
    } catch {
      setError('Erro ao carregar a lista de imóveis.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchImoveis();
  }, []);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(imovel: Imovel) {
    setEditingId(imovel.id ?? null);
    setForm({
      tipoImovel: imovel.tipoImovel ?? 'Apartamento',
      endereco: imovel.endereco ?? '',
      cidade: imovel.cidade ?? '',
      cep: imovel.cep ?? '',
      dormitorios: imovel.dormitorios ?? 0,
      banheiros: imovel.banheiros ?? 0,
      suites: imovel.suites ?? 0,
      metragem: imovel.metragem ?? 1,
      valorAluguelSug: imovel.valorAluguelSug ?? 0,
      valorDiaria: imovel.valorDiaria ?? 0,
      obs: imovel.obs ?? '',
    });
    setModalOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      if (editingId) {
        await api.put(`/imoveis/${editingId}`, form);
      } else {
        await api.post('/imoveis', form);
      }
      setModalOpen(false);
      await fetchImoveis();
    } catch {
      setError('Não foi possível salvar o imóvel. Verifique os dados.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id?: number) {
    if (!id) return;
    if (!window.confirm('Tem certeza que deseja excluir este imóvel?')) return;

    try {
      await api.delete(`/imoveis/${id}`);
      await fetchImoveis();
    } catch {
      setError('Não foi possível excluir o imóvel.');
    }
  }

  const termo = search.toLowerCase();
  const filtered = imoveis.filter(
    (i) =>
      (i.endereco ?? '').toLowerCase().includes(termo) ||
      (i.cidade ?? '').toLowerCase().includes(termo) ||
      (i.tipoImovel ?? '').toLowerCase().includes(termo)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Imóveis</h1>
          <p className="text-sm text-slate-500 mt-1">
            Catálogo de propriedades disponíveis para locação
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Novo Imóvel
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
          placeholder="Buscar por endereço, cidade ou tipo..."
          className="w-full rounded-xl bg-white border border-slate-200 pl-10 pr-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
        />
      </div>

      {loading ? (
        <div className="p-8 text-center text-sm text-slate-500">
          Carregando imóveis...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center">
          <Building2 className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-medium text-slate-700">
            Nenhum imóvel encontrado
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((imovel) => (
            <div
              key={imovel.id}
              className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs flex flex-col justify-between hover:border-indigo-200 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                    {imovel.tipoImovel}
                  </span>
                  <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                    {imovel.cidade}
                  </span>
                </div>

                <h3 className="font-semibold text-slate-900 line-clamp-1">
                  {imovel.endereco}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  CEP {imovel.cep}
                </p>

                <div className="grid grid-cols-4 gap-2 my-4 py-3 border-y border-slate-100 text-xs text-slate-600">
                  <div className="flex items-center gap-1" title="Metragem">
                    <Maximize2 className="h-3.5 w-3.5 text-slate-400" />
                    <span>{imovel.metragem}m²</span>
                  </div>
                  <div className="flex items-center gap-1" title="Dormitórios">
                    <BedDouble className="h-3.5 w-3.5 text-slate-400" />
                    <span>{imovel.dormitorios} qts</span>
                  </div>
                  <div className="flex items-center gap-1" title="Banheiros">
                    <Bath className="h-3.5 w-3.5 text-slate-400" />
                    <span>{imovel.banheiros} ban</span>
                  </div>
                  <div className="flex items-center gap-1" title="Suítes">
                    <span>{imovel.suites} suítes</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div>
                  <p className="text-[11px] uppercase tracking-wide text-slate-400">
                    Aluguel Sugerido / Diária
                  </p>
                  <p className="text-base font-bold text-slate-900">
                    {formatCurrency(imovel.valorAluguelSug)}{' '}
                    <span className="text-xs font-normal text-slate-500">
                      ({formatCurrency(imovel.valorDiaria)}/dia)
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(imovel)}
                    className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 transition-colors cursor-pointer"
                    title="Editar"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(imovel.id)}
                    className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
                    title="Excluir"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Editar Imóvel' : 'Novo Imóvel'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Tipo do Imóvel *
              </label>
              <select
                value={form.tipoImovel}
                onChange={(e) =>
                  setForm({ ...form, tipoImovel: e.target.value })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              >
                <option value="Apartamento">Apartamento</option>
                <option value="Casa">Casa</option>
                <option value="Kitnet">Kitnet</option>
                <option value="Cobertura">Cobertura</option>
                <option value="Flat">Flat</option>
                <option value="Sala Comercial">Sala Comercial</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Cidade *
              </label>
              <input
                type="text"
                required
                value={form.cidade}
                onChange={(e) => setForm({ ...form, cidade: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Endereço *
              </label>
              <input
                type="text"
                required
                value={form.endereco}
                onChange={(e) => setForm({ ...form, endereco: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                CEP *
              </label>
              <input
                type="text"
                required
                value={form.cep}
                onChange={(e) => setForm({ ...form, cep: e.target.value })}
                placeholder="65000-000"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Metragem (m²) *
              </label>
              <input
                type="number"
                min={1}
                required
                value={form.metragem}
                onChange={(e) =>
                  setForm({ ...form, metragem: Number(e.target.value) })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Dormitórios *
              </label>
              <input
                type="number"
                min={0}
                required
                value={form.dormitorios}
                onChange={(e) =>
                  setForm({ ...form, dormitorios: Number(e.target.value) })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Banheiros *
              </label>
              <input
                type="number"
                min={0}
                required
                value={form.banheiros}
                onChange={(e) =>
                  setForm({ ...form, banheiros: Number(e.target.value) })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Suítes *
              </label>
              <input
                type="number"
                min={0}
                required
                value={form.suites}
                onChange={(e) =>
                  setForm({ ...form, suites: Number(e.target.value) })
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Aluguel Sugerido (R$) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={form.valorAluguelSug}
                onChange={(e) =>
                  setForm({
                    ...form,
                    valorAluguelSug: Number(e.target.value),
                  })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Valor da Diária (R$) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={form.valorDiaria}
                onChange={(e) =>
                  setForm({ ...form, valorDiaria: Number(e.target.value) })
                }
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Observações
            </label>
            <textarea
              rows={2}
              value={form.obs ?? ''}
              onChange={(e) => setForm({ ...form, obs: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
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
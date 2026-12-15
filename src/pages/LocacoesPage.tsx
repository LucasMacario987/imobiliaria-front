import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  FileSignature,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { api, extractList, formatCurrency, formatDate } from '../services/api';
import type { Cliente, Imovel, Locacao, LocacaoPayload } from '../types/api';
import { Modal } from '../components/Modal';

export function LocacoesPage() {
  const [locacoes, setLocacoes] = useState<Locacao[]>([]);
  const [imoveis, setImoveis] = useState<Imovel[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [idImovel, setIdImovel] = useState<number>(0);
  const [idInquilino, setIdInquilino] = useState<number>(0);
  const [ativo, setAtivo] = useState(true);
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [diaVencimento, setDiaVencimento] = useState(10);
  const [percMulta, setPercMulta] = useState(2);
  const [obs, setObs] = useState('');
  const [saving, setSaving] = useState(false);

  async function fetchData() {
    setLoading(true);
    setError(null);
    try {
      const [resLoc, resImo, resCli] = await Promise.all([
        api.get('/locacoes'),
        api.get('/imoveis'),
        api.get('/clientes'),
      ]);
      setLocacoes(extractList<Locacao>(resLoc.data));
      setImoveis(extractList<Imovel>(resImo.data));
      setClientes(extractList<Cliente>(resCli.data));
    } catch {
      setError('Erro ao carregar locações.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
  }, []);

  function openCreate() {
    setEditingId(null);
    setIdImovel(imoveis[0]?.id ?? 0);
    setIdInquilino(clientes[0]?.id ?? 0);
    setAtivo(true);
    setDataInicio(new Date().toISOString().split('T')[0]);
    setDataFim('');
    setDiaVencimento(10);
    setPercMulta(2);
    setObs('');
    setModalOpen(true);
  }

  function openEdit(loc: Locacao) {
    setEditingId(loc.id ?? null);
    setIdImovel(loc.imovel?.id ?? 0);
    setIdInquilino(loc.inquilino?.id ?? 0);
    setAtivo(loc.ativo);
    setDataInicio(loc.dataInicio ? loc.dataInicio.split('T')[0] : '');
    setDataFim(loc.dataFim ? loc.dataFim.split('T')[0] : '');
    setDiaVencimento(loc.diaVencimento ?? 10);
    setPercMulta(loc.percMulta ?? 0);
    setObs(loc.obs ?? '');
    setModalOpen(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload: LocacaoPayload = {
      idImovel,
      idInquilino,
      ativo,
      dataInicio,
      dataFim,
      diaVencimento,
      percMulta,
      obs: obs || undefined,
    };

    try {
      if (editingId) {
        await api.put(`/locacoes/${editingId}`, payload);
      } else {
        await api.post('/locacoes', payload);
      }
      setModalOpen(false);
      await fetchData();
    } catch {
      setError(
        'Não foi possível salvar a locação. Verifique se o imóvel já não está ocupado neste período.'
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id?: number) {
    if (!id) return;
    if (!window.confirm('Tem certeza que deseja excluir esta locação?')) return;

    try {
      await api.delete(`/locacoes/${id}`);
      await fetchData();
    } catch {
      setError('Não foi possível excluir a locação.');
    }
  }

  const termo = search.toLowerCase();
  const filtered = locacoes.filter((loc) => {
    if (!loc || typeof loc !== 'object') return false;

    const end = String(loc.imovel?.endereco ?? '').toLowerCase();
    const nome = String(loc.inquilino?.nomeCliente ?? '').toLowerCase();
    return (
      end.includes(termo) ||
      nome.includes(termo) ||
      String(loc.id ?? '').includes(termo)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Locações</h1>
          <p className="text-sm text-slate-500 mt-1">
            Contratos de locação ativos e encerrados
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Nova Locação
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
          placeholder="Buscar por imóvel, inquilino ou nº contrato..."
          className="w-full rounded-xl bg-white border border-slate-200 pl-10 pr-4 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
        />
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Carregando locações...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <FileSignature className="h-10 w-10 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-700">
              Nenhuma locação encontrada
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3.5">Imóvel</th>
                  <th className="px-6 py-3.5">Inquilino</th>
                  <th className="px-6 py-3.5">Período</th>
                  <th className="px-6 py-3.5">Diárias / Total</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((loc) => (
                  <tr key={loc.id} className="hover:bg-slate-50/80">
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {loc.imovel
                        ? `${loc.imovel.tipoImovel} - ${loc.imovel.endereco}`
                        : '—'}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {loc.inquilino?.nomeCliente ?? '—'}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {formatDate(loc.dataInicio)} até{' '}
                      {formatDate(loc.dataFim)}
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-900">
                      {formatCurrency(loc.valorTotal)}{' '}
                      <span className="text-xs font-normal text-slate-500">
                        ({loc.qtdDiarias ?? 0} diárias)
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          loc.ativo
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {loc.ativo ? 'Ativa' : 'Inativa'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-1">
                      <button
                        type="button"
                        onClick={() => openEdit(loc)}
                        className="inline-flex rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 cursor-pointer"
                        title="Editar"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(loc.id)}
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
        title={editingId ? 'Editar Locação' : 'Nova Locação'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Imóvel *
            </label>
            <select
              required
              value={idImovel}
              onChange={(e) => setIdImovel(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            >
              <option value={0} disabled>
                Selecione um imóvel...
              </option>
              {imoveis.map((i) => (
                <option key={i.id} value={i.id}>
                  #{i.id} - {i.tipoImovel} ({i.endereco}) —{' '}
                  {formatCurrency(i.valorDiaria)}/dia
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Inquilino *
            </label>
            <select
              required
              value={idInquilino}
              onChange={(e) => setIdInquilino(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            >
              <option value={0} disabled>
                Selecione um cliente...
              </option>
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nomeCliente} ({c.cpf})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Data Início *
              </label>
              <input
                type="date"
                required
                value={dataInicio}
                onChange={(e) => setDataInicio(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Data Fim *
              </label>
              <input
                type="date"
                required
                value={dataFim}
                onChange={(e) => setDataFim(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Dia Vencimento (1-31) *
              </label>
              <input
                type="number"
                min={1}
                max={31}
                required
                value={diaVencimento}
                onChange={(e) => setDiaVencimento(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Multa (%) *
              </label>
              <input
                type="number"
                step="0.1"
                min={0}
                max={100}
                required
                value={percMulta}
                onChange={(e) => setPercMulta(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={ativo}
              onChange={(e) => setAtivo(e.target.checked)}
              className="rounded border-slate-300 text-indigo-600"
            />
            Locação ativa (confirma e bloqueia o período para o imóvel)
          </label>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Observações
            </label>
            <textarea
              rows={2}
              value={obs}
              onChange={(e) => setObs(e.target.value)}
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
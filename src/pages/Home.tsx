import { useEffect, useState } from "react";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, Share2, Search, Plus, Edit2, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { GoogleSheetsSync } from "@/components/GoogleSheetsSync";
import { DateRangeFilter } from "@/components/DateRangeFilter";

interface Lead {
  id: number;
  nome: string;
  segmento: string;
  subsegmento?: string | null;
  estado: string;
  email: string;
  telefone: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export default function Home() {
  const [filteredLeads, setFilteredLeads] = useState<Lead[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [leadsPerState, setLeadsPerState] = useState<any[]>([]);
  const [leadsPerSegment, setLeadsPerSegment] = useState<any[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [dateFilterStart, setDateFilterStart] = useState<Date | null>(null);
  const [dateFilterEnd, setDateFilterEnd] = useState<Date | null>(null);
  const [formData, setFormData] = useState({
    nome: "",
    segmento: "",
    subsegmento: "",
    estado: "",
    email: "",
    telefone: "",
  });

  // Fetch leads from API
  const { data: leads = [], isLoading, refetch } = trpc.leads.list.useQuery();
  const createMutation = trpc.leads.create.useMutation();
  const updateMutation = trpc.leads.update.useMutation();
  const deleteMutation = trpc.leads.delete.useMutation();

  useEffect(() => {
    if (leads && leads.length > 0) {
      setFilteredLeads(leads);
      processData(leads);
    }
  }, [leads]);

  const processData = (data: Lead[]) => {
    const stateCount: Record<string, number> = {};
    const segmentCount: Record<string, number> = {};

    data.forEach((lead) => {
      stateCount[lead.estado] = (stateCount[lead.estado] || 0) + 1;
      segmentCount[lead.segmento] = (segmentCount[lead.segmento] || 0) + 1;
    });

    setLeadsPerState(
      Object.entries(stateCount).map(([estado, count]) => ({
        name: estado,
        value: count,
      }))
    );

    setLeadsPerSegment(
      Object.entries(segmentCount).map(([segmento, count]) => ({
        name: segmento,
        value: count,
      }))
    );
  };

  const applyFilters = (search: string, start: Date | null, end: Date | null) => {
    if (!leads) return;
    const filtered = leads.filter((lead) => {
      const matchesSearch =
        lead.nome.toLowerCase().includes(search.toLowerCase()) ||
        lead.segmento.toLowerCase().includes(search.toLowerCase()) ||
        lead.estado.toLowerCase().includes(search.toLowerCase());

      if (start && end) {
        const leadDate = new Date(lead.createdAt || new Date());
        const matchesDate = leadDate >= start && leadDate <= end;
        return matchesSearch && matchesDate;
      }

      return matchesSearch;
    });
    setFilteredLeads(filtered);
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    applyFilters(value, dateFilterStart, dateFilterEnd);
  };

  const handleDateRangeChange = (startDate: Date, endDate: Date) => {
    setDateFilterStart(startDate);
    setDateFilterEnd(endDate);
    applyFilters(searchTerm, startDate, endDate);
  };

  const handleAddLead = async () => {
    if (!formData.nome || !formData.email || !formData.telefone) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }

    try {
      await createMutation.mutateAsync({
        nome: formData.nome,
        segmento: formData.segmento,
        subsegmento: formData.subsegmento || undefined,
        estado: formData.estado,
        email: formData.email,
        telefone: formData.telefone,
      });

      setFormData({
        nome: "",
        segmento: "",
        subsegmento: "",
        estado: "",
        email: "",
        telefone: "",
      });
      setIsAddDialogOpen(false);
      toast.success("Lead adicionado com sucesso!");
      refetch();
    } catch (error) {
      toast.error("Erro ao adicionar lead");
      console.error(error);
    }
  };

  const handleEditLead = (lead: Lead) => {
    setEditingLead(lead);
    setFormData({
      nome: lead.nome,
      segmento: lead.segmento,
      subsegmento: lead.subsegmento || "",
      estado: lead.estado,
      email: lead.email,
      telefone: lead.telefone,
    });
    setIsAddDialogOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!editingLead) return;

    try {
      await updateMutation.mutateAsync({
        id: editingLead.id,
        nome: formData.nome,
        segmento: formData.segmento,
        subsegmento: formData.subsegmento || undefined,
        estado: formData.estado,
        email: formData.email,
        telefone: formData.telefone,
      });

      setEditingLead(null);
      setFormData({
        nome: "",
        segmento: "",
        subsegmento: "",
        estado: "",
        email: "",
        telefone: "",
      });
      setIsAddDialogOpen(false);
      toast.success("Lead atualizado com sucesso!");
      refetch();
    } catch (error) {
      toast.error("Erro ao atualizar lead");
      console.error(error);
    }
  };

  const handleDeleteLead = async (id: number) => {
    try {
      await deleteMutation.mutateAsync({ id });
      toast.success("Lead deletado com sucesso!");
      refetch();
    } catch (error) {
      toast.error("Erro ao deletar lead");
      console.error(error);
    }
  };

  const handleDownloadCSV = () => {
    const csv = [
      ["Nome", "Segmento", "Subsegmento", "Estado", "Email", "Telefone"],
      ...filteredLeads.map((lead) => [
        lead.nome,
        lead.segmento,
        lead.subsegmento || "",
        lead.estado,
        lead.email,
        lead.telefone,
      ]),
    ]
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "leads.csv";
    a.click();
  };

  const handleShare = () => {
    const text = `Confira minha lista de ${filteredLeads.length} leads de indústrias artesanais! Dashboard: ${window.location.href}`;
    if (navigator.share) {
      navigator.share({
        title: "Dashboard de Leads",
        text: text,
      });
    } else {
      alert("Compartilhamento não disponível neste navegador");
    }
  };

  const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <p className="text-slate-600">Carregando leads...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-slate-900">Base de Leads</h1>
          <p className="text-slate-600 mt-2">Pequenas e Médias Indústrias - Região Sudeste</p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Total de Leads</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-slate-900">{filteredLeads.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Estados Representados</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-slate-900">{leadsPerState.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Segmentos</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-slate-900">{leadsPerSegment.length}</p>
            </CardContent>
          </Card>
        </div>

        {/* Date Range Filter */}
        <div className="mb-8">
          <DateRangeFilter onRangeChange={handleDateRangeChange} />
        </div>

        {/* Search and Actions */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 text-slate-400 w-5 h-5" />
            <Input
              placeholder="Buscar por nome, segmento ou estado..."
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <GoogleSheetsSync />
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                Adicionar Lead
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingLead ? "Editar Lead" : "Adicionar Novo Lead"}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Nome da empresa"
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                />
                <input
                  type="text"
                  placeholder="Segmento"
                  value={formData.segmento}
                  onChange={(e) => setFormData({ ...formData, segmento: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                />
                <input
                  type="text"
                  placeholder="Subsegmento"
                  value={formData.subsegmento}
                  onChange={(e) => setFormData({ ...formData, subsegmento: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                />
                <input
                  type="text"
                  placeholder="Estado (RJ, SP, ES)"
                  value={formData.estado}
                  onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                />
                <input
                  type="tel"
                  placeholder="Telefone"
                  value={formData.telefone}
                  onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                />
                <div className="flex gap-2">
                  <Button
                    onClick={editingLead ? handleSaveEdit : handleAddLead}
                    className="flex-1"
                    disabled={createMutation.isPending || updateMutation.isPending}
                  >
                    {editingLead ? "Salvar Alterações" : "Adicionar"}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsAddDialogOpen(false);
                      setEditingLead(null);
                      setFormData({
                        nome: "",
                        segmento: "",
                        subsegmento: "",
                        estado: "",
                        email: "",
                        telefone: "",
                      });
                    }}
                    className="flex-1"
                  >
                    Cancelar
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
          <Button onClick={handleDownloadCSV} variant="outline" className="gap-2">
            <Download className="w-4 h-4" />
            Baixar CSV
          </Button>
          <Button onClick={handleShare} variant="outline" className="gap-2">
            <Share2 className="w-4 h-4" />
            Compartilhar
          </Button>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Leads por Estado */}
          <Card>
            <CardHeader>
              <CardTitle>Distribuição por Estado</CardTitle>
              <CardDescription>Quantidade de leads em cada estado</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={leadsPerState}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Leads por Segmento */}
          <Card>
            <CardHeader>
              <CardTitle>Distribuição por Segmento</CardTitle>
              <CardDescription>Proporção de leads por segmento</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={leadsPerSegment}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {leadsPerSegment.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Tabela de Leads */}
        <Card>
          <CardHeader>
            <CardTitle>Lista de Leads</CardTitle>
            <CardDescription>Informações de contato e detalhes dos leads</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-slate-200">
                  <tr>
                    <th className="text-left py-3 px-4 font-semibold text-slate-700">Nome</th>
                    <th className="text-left py-3 px-4 font-semibold text-slate-700">Segmento</th>
                    <th className="text-left py-3 px-4 font-semibold text-slate-700">Estado</th>
                    <th className="text-left py-3 px-4 font-semibold text-slate-700">Email</th>
                    <th className="text-left py-3 px-4 font-semibold text-slate-700">Telefone</th>
                    <th className="text-left py-3 px-4 font-semibold text-slate-700">Data</th>
                    <th className="text-left py-3 px-4 font-semibold text-slate-700">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLeads.map((lead) => (
                    <tr key={lead.id} className="border-b border-slate-100 hover:bg-slate-50 transition">
                      <td className="py-3 px-4 text-slate-900 font-medium">{lead.nome}</td>
                      <td className="py-3 px-4 text-slate-600">{lead.segmento}</td>
                      <td className="py-3 px-4">
                        <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-semibold">
                          {lead.estado}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 break-all">{lead.email}</td>
                      <td className="py-3 px-4 text-slate-600">{lead.telefone}</td>
                      <td className="py-3 px-4 text-slate-600 text-xs">{lead.createdAt ? new Date(lead.createdAt).toLocaleDateString('pt-BR') : '-'}</td>
                      <td className="py-3 px-4 flex gap-2">
                        <button
                          onClick={() => handleEditLead(lead)}
                          className="p-1 hover:bg-blue-100 rounded-md transition"
                          title="Editar"
                        >
                          <Edit2 className="w-4 h-4 text-blue-600" />
                        </button>
                        <button
                          onClick={() => handleDeleteLead(lead.id)}
                          className="p-1 hover:bg-red-100 rounded-md transition"
                          title="Deletar"
                          disabled={deleteMutation.isPending}
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filteredLeads.length === 0 && (
              <div className="text-center py-8 text-slate-500">
                Nenhum lead encontrado com os critérios de busca.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Benefícios */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <Card className="bg-blue-50 border-blue-200">
            <CardHeader>
              <CardTitle className="text-blue-900">Explorar Dados</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-blue-800">
                Navegue facilmente pela lista de leads com filtros de busca intuitivos e visualizações claras.
              </p>
            </CardContent>
          </Card>
          <Card className="bg-green-50 border-green-200">
            <CardHeader>
              <CardTitle className="text-green-900">Compreender Tendências</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-green-800">
                Veja gráficos interativos que mostram a distribuição de leads por estado e segmento.
              </p>
            </CardContent>
          </Card>
          <Card className="bg-purple-50 border-purple-200">
            <CardHeader>
              <CardTitle className="text-purple-900">Salvar e Compartilhar</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-purple-800">
                Baixe os dados em CSV ou compartilhe o dashboard com sua equipe facilmente.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 py-6 mt-12">
        <div className="container mx-auto px-4 text-center">
          <p>&copy; 2025 Dashboard de Leads. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}

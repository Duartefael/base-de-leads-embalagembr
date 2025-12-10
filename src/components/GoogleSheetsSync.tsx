import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, Upload, RefreshCw } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export function GoogleSheetsSync() {
  const [csvData, setCsvData] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const syncMutation = trpc.googleSheets.sync.useMutation();

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setCsvData(content);
    };
    reader.readAsText(file);
  };

  const handleSync = async () => {
    if (!csvData.trim()) {
      toast.error("Por favor, selecione um arquivo CSV");
      return;
    }

    setIsLoading(true);
    try {
      const result = await syncMutation.mutateAsync({ csvData });
      toast.success(
        `Sincronização concluída! ${result.created} novos leads, ${result.updated} atualizados`
      );
      if (result.errors.length > 0) {
        toast.error(`Erros durante sincronização: ${result.errors.join(", ")}`);
      }
      setCsvData("");
      setIsOpen(false);
    } catch (error) {
      toast.error("Erro ao sincronizar com Google Sheets");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <RefreshCw className="w-4 h-4" />
          Sincronizar Google Sheets
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Sincronizar com Google Sheets</DialogTitle>
          <DialogDescription>
            Importe leads do seu Google Sheets para a Base de Leads
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Instructions Card */}
          <Card className="bg-blue-50 border-blue-200">
            <CardHeader>
              <CardTitle className="text-sm">Como sincronizar:</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-slate-700 space-y-2">
              <p>
                1. Abra seu Google Sheets em{" "}
                <a
                  href="https://docs.google.com/spreadsheets"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 underline"
                >
                  docs.google.com/spreadsheets
                </a>
              </p>
              <p>2. Clique em "Arquivo" → "Fazer download" → "CSV (.csv, valores separados por vírgulas)"</p>
              <p>3. Selecione o arquivo CSV abaixo</p>
              <p>4. Clique em "Sincronizar"</p>
            </CardContent>
          </Card>

          {/* File Upload */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Selecionar arquivo CSV</label>
            <input
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              className="w-full px-3 py-2 border border-slate-300 rounded-md"
            />
            {csvData && (
              <p className="text-sm text-green-600">✓ Arquivo carregado ({csvData.length} caracteres)</p>
            )}
          </div>

          {/* Expected Format */}
          <Card className="bg-slate-50">
            <CardHeader>
              <CardTitle className="text-sm">Formato esperado:</CardTitle>
            </CardHeader>
            <CardContent className="text-sm font-mono text-slate-700">
              <p>Nome,Segmento,Subsegmento,Estado,Email,Telefone</p>
              <p className="text-slate-500 mt-2">
                Exemplo: Empresa XYZ,Alimentos,Doces,RJ,contato@xyz.com,(21) 9999-1111
              </p>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-2 justify-end">
            <Button
              variant="outline"
              onClick={() => {
                setIsOpen(false);
                setCsvData("");
              }}
            >
              Cancelar
            </Button>
            <Button onClick={handleSync} disabled={isLoading || !csvData}>
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin mr-2" />
                  Sincronizando...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Sincronizar
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

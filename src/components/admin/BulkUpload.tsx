import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Upload, FileSpreadsheet, Download, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '../ui/alert';
import { Progress } from '../ui/progress';
import { Badge } from '../ui/badge';

interface UploadResult {
  total: number;
  success: number;
  errors: number;
  warnings: number;
  details: Array<{
    row: number;
    status: 'success' | 'error' | 'warning';
    message: string;
  }>;
}

export function BulkUpload() {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadResult, setUploadResult] = useState<UploadResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  const handleFileUpload = (file: File) => {
    // Simulación de carga de archivo
    setIsProcessing(true);
    setUploadProgress(0);

    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsProcessing(false);
            // Simulación de resultados
            setUploadResult({
              total: 50,
              success: 45,
              errors: 3,
              warnings: 2,
              details: [
                { row: 5, status: 'error', message: 'Documento duplicado' },
                { row: 12, status: 'error', message: 'Email inválido' },
                { row: 23, status: 'warning', message: 'Campo empresa vacío' },
                { row: 34, status: 'error', message: 'Formato de fecha incorrecto' },
                { row: 41, status: 'warning', message: 'Número de teléfono faltante' },
              ]
            });
          }, 500);
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl">Carga Masiva de Datos</h2>
        <p className="text-gray-500 mt-1">
          Importe múltiples usuarios desde un archivo Excel
        </p>
      </div>

      <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Subir Archivo Excel</CardTitle>
              <CardDescription>
                Arrastre y suelte un archivo .xlsx o .xls, o haga clic para seleccionar
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
                  isDragging
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <Upload className={`w-16 h-16 mx-auto mb-4 ${
                  isDragging ? 'text-blue-500' : 'text-gray-400'
                }`} />
                <h3 className="text-lg mb-2">
                  {isDragging ? 'Suelte el archivo aquí' : 'Arrastre su archivo aquí'}
                </h3>
                <p className="text-gray-500 mb-4">
                  o haga clic en el botón para seleccionar
                </p>
                <input
                  type="file"
                  id="file-upload"
                  accept=".xlsx,.xls"
                  className="hidden"
                  onChange={handleFileSelect}
                />
                <Button
                  onClick={() => document.getElementById('file-upload')?.click()}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Seleccionar Archivo
                </Button>
                <p className="text-xs text-gray-400 mt-4">
                  Formatos soportados: .xlsx, .xls (Máximo 10 MB)
                </p>
              </div>

              {isProcessing && (
                <div className="mt-6 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Procesando archivo...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <Progress value={uploadProgress} className="h-2" />
                </div>
              )}
            </CardContent>
          </Card>

          {uploadResult && (
            <Card>
              <CardHeader>
                <CardTitle>Resultado de la Importación</CardTitle>
                <CardDescription>
                  Resumen del proceso de carga masiva
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
                    <p className="text-sm text-blue-600">Total</p>
                    <p className="text-2xl text-blue-900">{uploadResult.total}</p>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4 border border-green-100">
                    <p className="text-sm text-green-600">Exitosos</p>
                    <p className="text-2xl text-green-900">{uploadResult.success}</p>
                  </div>
                  <div className="bg-red-50 rounded-lg p-4 border border-red-100">
                    <p className="text-sm text-red-600">Errores</p>
                    <p className="text-2xl text-red-900">{uploadResult.errors}</p>
                  </div>
                  <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-100">
                    <p className="text-sm text-yellow-600">Advertencias</p>
                    <p className="text-2xl text-yellow-900">{uploadResult.warnings}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-sm">Detalles</h4>
                  <div className="border rounded-lg divide-y max-h-64 overflow-y-auto">
                    {uploadResult.details.map((detail, index) => (
                      <div key={index} className="p-3 flex items-start gap-3">
                        {detail.status === 'success' && (
                          <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        )}
                        {detail.status === 'error' && (
                          <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                        )}
                        {detail.status === 'warning' && (
                          <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                        )}
                        <div className="flex-1">
                          <p className="text-sm">Fila {detail.row}: {detail.message}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <Button className="w-full gap-2" variant="outline">
                  <Download className="w-4 h-4" />
                  Descargar Reporte Completo
                </Button>
              </CardContent>
            </Card>
          )}
      </div>
    </div>
  );
}

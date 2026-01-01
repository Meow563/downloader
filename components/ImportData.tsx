import React, { useState } from 'react';
import { Upload, FileText, CheckCircle, XCircle, Loader } from 'lucide-react';
import { importProfileCards, parseCSV } from '../lib/importService';
import { ProfileCard } from '../types';

interface ImportDataProps {
  onImportComplete?: (count: number) => void;
}

const ImportData: React.FC<ImportDataProps> = ({ onImportComplete }) => {
  const [importType, setImportType] = useState<'json' | 'csv' | 'manual'>('json');
  const [jsonInput, setJsonInput] = useState('');
  const [csvInput, setCsvInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ success: number; errors: any[] } | null>(null);

  const handleJsonImport = async () => {
    try {
      setLoading(true);
      const data = JSON.parse(jsonInput);
      const items = Array.isArray(data) ? data : [data];
      
      const result = await importProfileCards(items as Partial<ProfileCard>[]);
      setResult(result);
      if (onImportComplete) onImportComplete(result.success);
    } catch (error: any) {
      setResult({ success: 0, errors: [{ error: error.message }] });
    } finally {
      setLoading(false);
    }
  };

  const handleCsvImport = async () => {
    try {
      setLoading(true);
      const items = parseCSV(csvInput);
      
      if (items.length === 0) {
        setResult({ success: 0, errors: [{ error: 'No valid data found in CSV' }] });
        return;
      }
      
      const result = await importProfileCards(items);
      setResult(result);
      if (onImportComplete) onImportComplete(result.success);
    } catch (error: any) {
      setResult({ success: 0, errors: [{ error: error.message }] });
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (file.name.endsWith('.csv')) {
        setCsvInput(content);
        setImportType('csv');
      } else if (file.name.endsWith('.json')) {
        setJsonInput(content);
        setImportType('json');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="bg-white rounded-3xl shadow-soft border border-slate-100 p-6">
      <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
        <Upload size={20} /> Import Data
      </h3>

      {/* Import Type Selector */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setImportType('json')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            importType === 'json' ? 'bg-primary text-white' : 'bg-slate-100 text-slate-700'
          }`}
        >
          JSON
        </button>
        <button
          onClick={() => setImportType('csv')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            importType === 'csv' ? 'bg-primary text-white' : 'bg-slate-100 text-slate-700'
          }`}
        >
          CSV
        </button>
        <button
          onClick={() => setImportType('manual')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            importType === 'manual' ? 'bg-primary text-white' : 'bg-slate-100 text-slate-700'
          }`}
        >
          Manual Entry
        </button>
      </div>

      {/* File Upload */}
      <div className="mb-4">
        <label className="block mb-2 text-sm font-medium text-slate-700">
          Or upload a file:
        </label>
        <input
          type="file"
          accept=".json,.csv"
          onChange={handleFileUpload}
          className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-white hover:file:bg-primary-hover"
        />
      </div>

      {/* JSON Input */}
      {importType === 'json' && (
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700">
            JSON Data (array or single object):
          </label>
          <textarea
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            placeholder={`[\n  {\n    "type": "JOB",\n    "title": "Job Title",\n    "subtitle": "Company",\n    "description": "Description",\n    "tags": ["Tag1", "Tag2"],\n    "rateOrBudget": "$50/hr",\n    "location": "Remote"\n  }\n]`}
            className="w-full h-48 p-3 border border-slate-200 rounded-lg font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <button
            onClick={handleJsonImport}
            disabled={loading || !jsonInput.trim()}
            className="w-full py-3 bg-primary text-white rounded-lg font-bold hover:bg-primary-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? <Loader className="animate-spin" size={18} /> : <FileText size={18} />}
            Import JSON
          </button>
        </div>
      )}

      {/* CSV Input */}
      {importType === 'csv' && (
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-700">
            CSV Data (with headers: type, title, subtitle, description, tags, rateOrBudget, location):
          </label>
          <textarea
            value={csvInput}
            onChange={(e) => setCsvInput(e.target.value)}
            placeholder="type,title,subtitle,description,tags,rateOrBudget,location\nJOB,Web Developer,Acme Corp,Looking for a developer,React,Node,$50/hr,Remote"
            className="w-full h-48 p-3 border border-slate-200 rounded-lg font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <button
            onClick={handleCsvImport}
            disabled={loading || !csvInput.trim()}
            className="w-full py-3 bg-primary text-white rounded-lg font-bold hover:bg-primary-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? <Loader className="animate-spin" size={18} /> : <FileText size={18} />}
            Import CSV
          </button>
        </div>
      )}

      {/* Manual Entry */}
      {importType === 'manual' && (
        <div className="text-center py-8 text-slate-500">
          <p className="mb-4">Use the API endpoints for programmatic imports:</p>
          <code className="block bg-slate-50 p-3 rounded-lg text-sm text-left">
            POST /api/import/json<br />
            POST /api/import/csv<br />
            POST /api/batch
          </code>
        </div>
      )}

      {/* Results */}
      {result && (
        <div className={`mt-4 p-4 rounded-lg ${result.success > 0 ? 'bg-success-light' : 'bg-destructive-light'}`}>
          <div className="flex items-center gap-2 mb-2">
            {result.success > 0 ? (
              <CheckCircle className="text-success" size={20} />
            ) : (
              <XCircle className="text-destructive" size={20} />
            )}
            <span className="font-bold">
              {result.success} items imported successfully
            </span>
          </div>
          {result.errors.length > 0 && (
            <div className="mt-2 text-sm">
              <p className="font-medium mb-1">Errors:</p>
              <ul className="list-disc list-inside space-y-1">
                {result.errors.slice(0, 5).map((err, i) => (
                  <li key={i} className="text-slate-600">{err.error}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ImportData;


import { useState, useEffect } from 'react';
import DocumentRow from '../components/DocumentRow';
import UploadZone from '../components/UploadZone';
import api from '../api/client';

export default function Documents() {
  const [documents, setDocuments] = useState([]);
  const [showUrlModal, setShowUrlModal] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [uploadStatus, setUploadStatus] = useState(''); // '', 'uploading', 'success', 'error'

  // Fetch real documents on load
  useEffect(() => {
    fetchDocs();
  }, []);

  const fetchDocs = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/api/documents');
      setDocuments(response.data.documents || []);
    } catch (err) {
      console.error('Failed to fetch documents:', err);
      setError(err.userMessage || 'Failed to load documents. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (file) => {
    setUploading(true);
    setUploadStatus('uploading');
    setError(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await api.post('/api/documents/upload-pdf', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 120000, // 2 min for large PDFs
      });
      setDocuments(prev => [response.data.document, ...prev]);
      setUploadStatus('success');
      setTimeout(() => setUploadStatus(''), 3000);
    } catch (err) {
      console.error('Upload failed:', err);
      setUploadStatus('error');
      setError(err.userMessage || 'Upload failed. Check if backend is connected to Database.');
      setTimeout(() => setUploadStatus(''), 5000);
    } finally {
      setUploading(false);
    }
  };

  const handleAddUrl = async () => {
    if (!urlInput.trim()) return;
    setError(null);
    setUploadStatus('uploading');
    try {
      const response = await api.post('/api/documents/add-url', { url: urlInput });
      setDocuments(prev => [response.data.document, ...prev]);
      setUrlInput('');
      setShowUrlModal(false);
      setUploadStatus('success');
      setTimeout(() => setUploadStatus(''), 3000);
    } catch (err) {
      console.error('Failed to add URL:', err);
      const errorMsg = err.userMessage || err.response?.data?.error || err.message;
      setError(`Failed to add URL: ${errorMsg}`);
      setUploadStatus('error');
      setTimeout(() => setUploadStatus(''), 5000);
    }
  };

  const handleDelete = (docId) => {
    setShowConfirmDelete(docId);
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/api/documents/${showConfirmDelete}`);
      setDocuments(prev => prev.filter(d => d.id !== showConfirmDelete));
    } catch (err) {
      console.error('Delete failed:', err);
      setError(err.userMessage || 'Failed to delete document.');
    } finally {
      setShowConfirmDelete(null);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Documents</h1>
          <p className="text-sm text-gray-500 mt-1">Manage your AI's knowledge base</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={fetchDocs}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-all duration-200"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182" />
            </svg>
            Refresh
          </button>
          <button
            onClick={() => setShowUrlModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-brand-500 text-white text-sm font-semibold rounded-xl hover:bg-brand-600 shadow-lg shadow-brand-500/25 transition-all duration-200 hover:-translate-y-0.5"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Add URL
          </button>
        </div>
      </div>

      {/* Status Messages */}
      {error && (
        <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl flex items-center gap-2">
          <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
          {error}
          <button onClick={() => setError(null)} className="ml-auto text-red-400 hover:text-red-600">✕</button>
        </div>
      )}

      {uploadStatus === 'success' && (
        <div className="mb-4 px-4 py-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-xl">
          ✅ Document processed and stored in Supabase successfully!
        </div>
      )}

      <div className="mb-6">
        <UploadZone onFileSelect={handleUpload} isUploading={uploading} />
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Document Name</th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Chunks</th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Date Added</th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-gray-400 text-sm">
                    <div className="flex items-center justify-center gap-2">
                      <svg className="w-5 h-5 animate-spin text-brand-500" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                      </svg>
                      Loading documents from Supabase...
                    </div>
                  </td>
                </tr>
              ) : documents.map(doc => (
                <DocumentRow
                  key={doc.id}
                  doc={doc}
                  onDelete={handleDelete}
                />
              ))}
              {!loading && documents.length === 0 && !error && (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center">
                    <p className="text-gray-400 text-sm">No documents yet. Upload a PDF or add a URL to get started.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showUrlModal && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowUrlModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-fade-in" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-gray-900 mb-1">Add URL</h2>
            <p className="text-sm text-gray-500 mb-4">Enter a webpage URL to scrape and add to your knowledge base</p>
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddUrl()}
              placeholder="https://docs.example.com"
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm mb-5 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400"
              autoFocus
            />
            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowUrlModal(false)} className="px-4 py-2 hover:bg-gray-100 rounded-xl text-sm font-medium">Cancel</button>
              <button 
                onClick={handleAddUrl} 
                disabled={!urlInput.trim() || uploadStatus === 'uploading'}
                className="px-5 py-2 bg-brand-500 text-white rounded-xl text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-brand-600 transition-colors"
              >
                {uploadStatus === 'uploading' ? 'Processing...' : 'Add'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showConfirmDelete && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowConfirmDelete(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-center mb-6">Delete this document?</h3>
            <div className="flex gap-3">
              <button onClick={() => setShowConfirmDelete(null)} className="flex-1 py-2.5 bg-gray-100 rounded-xl text-sm font-medium">Cancel</button>
              <button onClick={confirmDelete} className="flex-1 py-2.5 bg-red-500 text-white rounded-xl text-sm font-semibold">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

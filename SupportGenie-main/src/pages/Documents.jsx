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

  // Fetch real documents on load
  useEffect(() => {
    const fetchDocs = async () => {
      try {
        setLoading(true);
        const response = await api.get('/api/documents');
        setDocuments(response.data.documents || []);
      } catch (err) {
        console.error('Failed to fetch documents:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDocs();
  }, []);

  const handleUpload = async (file) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const response = await api.post('/api/documents/upload-pdf', formData);
      setDocuments(prev => [response.data.document, ...prev]);
    } catch (err) {
      console.error('Upload failed:', err);
      alert('Upload failed. Check if backend is connected to Database.');
    } finally {
      setUploading(false);
    }
  };

  const handleAddUrl = async () => {
    if (!urlInput.trim()) return;
    try {
      const response = await api.post('/api/documents/add-url', { url: urlInput });
      setDocuments(prev => [response.data.document, ...prev]);
      setUrlInput('');
      setShowUrlModal(false);
    } catch (err) {
      console.error('Failed to add URL:', err);
      alert('Failed to add URL. Check if backend is connected to Database.');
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
                  <td colSpan={6} className="px-5 py-12 text-center text-gray-400 text-sm">Loading documents...</td>
                </tr>
              ) : documents.map(doc => (
                <DocumentRow
                  key={doc.id}
                  doc={doc}
                  onDelete={handleDelete}
                />
              ))}
              {!loading && documents.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center">
                    <p className="text-gray-400 text-sm">No documents found in Supabase. Your local connection might be blocked.</p>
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
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://docs.example.com"
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm mt-4 mb-5"
            />
            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowUrlModal(false)} className="px-4 py-2 hover:bg-gray-100 rounded-xl">Cancel</button>
              <button onClick={handleAddUrl} className="px-5 py-2 bg-brand-500 text-white rounded-xl">Add</button>
            </div>
          </div>
        </div>
      )}

      {showConfirmDelete && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowConfirmDelete(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-center mb-6">Delete this document?</h3>
            <div className="flex gap-3">
              <button onClick={() => setShowConfirmDelete(null)} className="flex-1 py-2.5 bg-gray-100 rounded-xl">Cancel</button>
              <button onClick={confirmDelete} className="flex-1 py-2.5 bg-red-500 text-white rounded-xl">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

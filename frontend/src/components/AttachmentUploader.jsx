import { useState, useEffect, useRef } from 'react';
import { Paperclip, Upload, X, Download, Image, FileText, File } from 'lucide-react';
import api from '../api/axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function FileIcon({ mimeType }) {
  if (mimeType?.startsWith('image/')) return <Image size={16} color="var(--blue)" />;
  if (mimeType === 'application/pdf') return <FileText size={16} color="var(--red)" />;
  return <File size={16} color="var(--text-muted)" />;
}

function formatSize(bytes) {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
}

/**
 * AttachmentUploader — drag & drop file upload + list for any entity
 * Props: entityType ('expense'|'daily_log'|'measurement'|'project'), entityId, compact (bool)
 */
export default function AttachmentUploader({ entityType, entityId, compact = false }) {
  const [attachments, setAttachments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef(null);

  const load = () => {
    if (!entityId) { setLoading(false); return; }
    api.get(`/attachments?entity_type=${entityType}&entity_id=${entityId}`)
      .then(r => setAttachments(r.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(load, [entityId, entityType]);

  const upload = async (file) => {
    if (!file || !entityId) return;
    setUploading(true);
    const form = new FormData();
    form.append('file', file);
    form.append('entity_type', entityType);
    form.append('entity_id', entityId);
    try {
      await api.post('/attachments/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } });
      load();
    } catch (err) {
      alert('Upload failed: ' + (err.response?.data?.error || err.message));
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) upload(file);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this attachment?')) return;
    try {
      await api.delete(`/attachments/${id}`);
      load();
    } catch (err) {
      alert('Delete failed: ' + (err.response?.data?.error || err.message));
    }
  };

  const token = localStorage.getItem('billx_token');

  return (
    <div>
      {/* Drop zone */}
      <div
        style={{
          border: `2px dashed ${dragOver ? 'var(--amber)' : 'var(--border-dark)'}`,
          borderRadius: 10, padding: compact ? '10px 14px' : '16px 20px',
          textAlign: 'center', cursor: 'pointer', transition: 'var(--transition)',
          background: dragOver ? 'rgba(245,158,11,0.06)' : 'var(--surface-dark)',
        }}
        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input ref={inputRef} type="file" style={{ display: 'none' }}
          accept=".jpg,.jpeg,.png,.gif,.pdf,.xlsx,.xls,.doc,.docx"
          onChange={e => { if (e.target.files[0]) upload(e.target.files[0]); e.target.value = ''; }} />
        {uploading ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, color: 'var(--amber)', fontSize: 12 }}>
            <div className="loader" style={{ width: 16, height: 16, borderWidth: 2 }} /> Uploading...
          </div>
        ) : (
          <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>
            <Upload size={16} style={{ marginBottom: 4 }} />
            <div>{compact ? 'Click or drop file' : 'Click or drag & drop a file here'}</div>
            {!compact && <div style={{ fontSize: 10, marginTop: 4 }}>Images, PDF, Excel, Word — max 20MB</div>}
          </div>
        )}
      </div>

      {/* Attachment list */}
      {!loading && attachments.length > 0 && (
        <div style={{ marginTop: 10 }}>
          {attachments.map(att => (
            <div key={att.attachment_id} style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '6px 10px', borderRadius: 6, marginBottom: 4,
              background: 'var(--surface-dark)', border: '1px solid var(--border-dark)',
            }}>
              <FileIcon mimeType={att.mime_type} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {att.file_name}
                </div>
                {att.file_size && (
                  <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{formatSize(att.file_size)}</div>
                )}
              </div>
              <a
                href={`${API_BASE}/attachments/${att.attachment_id}/download?token=${token}`}
                download={att.file_name}
                style={{ color: 'var(--teal)', display: 'flex' }}
                title="Download"
                onClick={e => e.stopPropagation()}
              >
                <Download size={14} />
              </a>
              <button
                onClick={() => handleDelete(att.attachment_id)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--red)', display: 'flex' }}
                title="Delete"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Icon badge when compact and has attachments */}
      {compact && attachments.length > 0 && (
        <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
          <Paperclip size={10} /> {attachments.length} attachment{attachments.length > 1 ? 's' : ''}
        </div>
      )}
    </div>
  );
}

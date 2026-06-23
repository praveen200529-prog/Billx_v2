import React, { useEffect, useState } from 'react';
import { useToast } from '../context/ToastContext';
import { CheckCircle, AlertTriangle, XCircle, Info, X } from 'lucide-react';

const Toast = ({ toast, onRemove }) => {
  const [isRemoving, setIsRemoving] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsRemoving(true);
      setTimeout(() => onRemove(toast.id), 200); // Wait for exit animation
    }, 4000);
    return () => clearTimeout(timer);
  }, [toast.id, onRemove]);

  const handleManualRemove = () => {
    setIsRemoving(true);
    setTimeout(() => onRemove(toast.id), 200);
  };

  const icons = {
    success: <CheckCircle className="toast-icon success" size={18} />,
    warning: <AlertTriangle className="toast-icon warning" size={18} />,
    error: <XCircle className="toast-icon error" size={18} />,
    info: <Info className="toast-icon info" size={18} />
  };

  return (
    <div className={`toast ${isRemoving ? 'toast-exit' : ''}`}>
      <div className="toast-content">
        {icons[toast.type]}
        <span className="toast-message">{toast.message}</span>
        <button className="toast-close" onClick={handleManualRemove}>
          <X size={14} />
        </button>
      </div>
      <div className={`toast-progress ${toast.type}`} />
    </div>
  );
};

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onRemove={removeToast} />
      ))}
    </div>
  );
}

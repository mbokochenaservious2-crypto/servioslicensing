import React from 'react';
import { useToastContext, ToastMessage, ToastType } from '../contexts/ToastContext';
import { CheckCircleIcon, XCircleIcon, AlertTriangleIcon, InfoIcon, XIcon } from './icons/Icons';

const toastIcons: Record<ToastType, React.ReactNode> = {
    success: <CheckCircleIcon className="w-6 h-6 text-green-600" />,
    error: <XCircleIcon className="w-6 h-6 text-red-600" />,
    warning: <AlertTriangleIcon className="w-6 h-6 text-amber-500" />,
    info: <InfoIcon className="w-6 h-6 text-blue-600" />,
};

const toastStyles: Record<ToastType, { bg: string; border: string }> = {
    success: { bg: 'bg-green-100', border: 'border-green-400' },
    error: { bg: 'bg-red-100', border: 'border-red-400' },
    warning: { bg: 'bg-amber-100', border: 'border-amber-400' },
    info: { bg: 'bg-blue-100', border: 'border-blue-400' },
};

const Toast: React.FC<{ toast: ToastMessage; onDismiss: (id: number) => void }> = ({ toast, onDismiss }) => {
    const { type, message, id } = toast;
    const styles = toastStyles[type];

    return (
        <div 
            role="alert"
            className={`flex items-start w-full max-w-sm p-4 rounded-lg shadow-2xl border ${styles.bg} ${styles.border} animate-fade-in-right`}
        >
            <div className="flex-shrink-0">
                {toastIcons[type]}
            </div>
            <div className="ml-3 flex-1 pt-0.5">
                <p className="text-sm font-medium text-slate-800">
                    {message}
                </p>
            </div>
            <div className="ml-4 flex-shrink-0 flex">
                <button
                    onClick={() => onDismiss(id)}
                    className="inline-flex rounded-md p-1.5 text-slate-500 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    aria-label="Dismiss"
                >
                    <XIcon className="h-5 w-5" />
                </button>
            </div>
        </div>
    );
};

const ToastContainer: React.FC = () => {
    const { toasts, removeToast } = useToastContext();

    return (
        <div aria-live="assertive" className="fixed top-6 right-6 z-[100] space-y-3 w-full max-w-sm">
            {toasts.map((toast) => (
                <Toast key={toast.id} toast={toast} onDismiss={removeToast} />
            ))}
        </div>
    );
};

export default ToastContainer;

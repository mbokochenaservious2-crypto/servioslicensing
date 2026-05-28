import React, { useState } from 'react';
import { adjustFees } from '../services/licenseService';
import { DollarSignIcon } from './icons/Icons';
import { useToast } from '../contexts/ToastContext';

interface FeeAdjustmentCardProps {
    onAdjustmentSuccess: () => void;
}

const FeeAdjustmentCard: React.FC<FeeAdjustmentCardProps> = ({ onAdjustmentSuccess }) => {
    const [percentage, setPercentage] = useState<number | ''>('');
    const [loading, setLoading] = useState(false);
    const { addToast } = useToast();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (percentage === '' || percentage <= 0) {
            addToast('Please enter a valid positive percentage.', 'warning');
            return;
        }

        setLoading(true);

        try {
            const response = await adjustFees(Number(percentage));
            addToast(response.message || 'Fees adjusted successfully!', 'success');
            setPercentage('');
            onAdjustmentSuccess();
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
            addToast(errorMessage, 'error');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };
    
    return (
        <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center">
                <DollarSignIcon className="mr-2 text-slate-500" />
                Adjust Application Fees
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="percentage" className="block text-sm font-medium text-slate-700">Adjustment Percentage</label>
                    <div className="mt-1 relative rounded-md shadow-sm">
                        <input
                            type="number"
                            name="percentage"
                            id="percentage"
                            className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-4 pr-12 sm:text-sm border-slate-300 rounded-md"
                            placeholder="e.g., 5.5"
                            value={percentage}
                            onChange={(e) => setPercentage(e.target.value === '' ? '' : parseFloat(e.target.value))}
                            step="0.1"
                            min="0"
                            aria-describedby="percentage-unit"
                        />
                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                            <span id="percentage-unit" className="text-slate-500 sm:text-sm">%</span>
                        </div>
                    </div>
                </div>
                <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-slate-400"
                >
                    {loading ? 'Adjusting...' : 'Apply Adjustment'}
                </button>
            </form>
        </div>
    );
};

export default FeeAdjustmentCard;

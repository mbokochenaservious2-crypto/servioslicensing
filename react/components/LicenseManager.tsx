import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { getLicenses, deleteLicense } from '../services/licenseService';
import { License, LicenseType } from '../types';
import LicenseForm from './LicenseForm';
import ComparisonModal from './ComparisonModal';
import { EditIcon, TrashIcon, PlusIcon, SearchIcon, CompareIcon } from './icons/Icons';
import { useToast } from '../contexts/ToastContext';

const LicenseManager: React.FC = () => {
    const [licenses, setLicenses] = useState<License[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingLicense, setEditingLicense] = useState<License | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedLicenses, setSelectedLicenses] = useState<string[]>([]);
    const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
    const { addToast } = useToast();

    const fetchLicenses = useCallback(async () => {
        try {
            setLoading(true);
            const data = await getLicenses();
            setLicenses(data);
        } catch (err) {
            console.error("LicenseManager fetch error:", err);
            addToast("Failed to connect to the server. Please ensure the backend is running and CORS is configured.", "error");
        } finally {
            setLoading(false);
        }
    }, [addToast]);

    useEffect(() => {
        fetchLicenses();
    }, [fetchLicenses]);

    const handleSelectLicense = (id: string) => {
        setSelectedLicenses(prev => {
            if (prev.includes(id)) {
                return prev.filter(licenseId => licenseId !== id);
            }
            if (prev.length < 2) {
                return [...prev, id];
            }
            return prev; // Don't add more than 2
        });
    };

    const handleAdd = () => {
        setEditingLicense(null);
        setIsFormOpen(true);
    };

    const handleEdit = (license: License) => {
        setEditingLicense(license);
        setIsFormOpen(true);
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this license?')) {
            try {
                await deleteLicense(id);
                addToast("License deleted successfully.", "success");
                fetchLicenses();
            } catch (err) {
                console.error("Failed to delete license:", err);
                addToast("Failed to delete license. The server might be down or the request was denied.", "error");
            }
        }
    };

    const handleFormSave = () => {
        setIsFormOpen(false);
        fetchLicenses();
    };

    const filteredLicenses = useMemo(() =>
        licenses.filter(license =>
            license.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            license.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            license.licenseType.toLowerCase().includes(searchTerm.toLowerCase())
        ),
        [licenses, searchTerm]
    );
    
    const getYearsToExpiry = (license: License) => {
        const validity = license.licenseType === LicenseType.CTL ? 15 : license.validityPeriodYears || 0;
        if (validity === 0) return 'N/A';
        const expiryDate = new Date(new Date(license.issueDate).setFullYear(new Date(license.issueDate).getFullYear() + validity));
        const diffTime = expiryDate.getTime() - new Date().getTime();
        
        if (diffTime < 0) return <span className="text-red-600 font-bold">Expired</span>;

        const diffYears = diffTime / (1000 * 60 * 60 * 24 * 365.25);
        return diffYears.toFixed(2);
    };
    
    const licensesToCompare = useMemo(() => {
        if (selectedLicenses.length !== 2) return null;
        const lic1 = licenses.find(l => l.id === selectedLicenses[0]);
        const lic2 = licenses.find(l => l.id === selectedLicenses[1]);
        if (lic1 && lic2) {
            return [lic1, lic2] as [License, License];
        }
        return null;
    }, [selectedLicenses, licenses]);


    return (
        <div className="bg-white p-6 rounded-lg shadow-lg">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-slate-900">License Registry</h2>
                <div className="flex items-center space-x-2">
                     <button
                        onClick={() => setIsCompareModalOpen(true)}
                        disabled={selectedLicenses.length !== 2}
                        className="flex items-center bg-slate-700 text-white px-4 py-2 rounded-lg shadow hover:bg-slate-800 transition-colors duration-200 disabled:bg-slate-400 disabled:cursor-not-allowed"
                    >
                        <CompareIcon className="mr-2" /> Compare Selected
                    </button>
                    <button
                        onClick={handleAdd}
                        className="flex items-center bg-blue-600 text-white px-4 py-2 rounded-lg shadow hover:bg-blue-700 transition-colors duration-200"
                    >
                       <PlusIcon className="mr-2" /> Add License
                    </button>
                </div>
            </div>

            <div className="relative mb-4">
                <input
                    type="text"
                    placeholder="Search by company, email, or type..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
            </div>

            {loading ? <p>Loading licenses...</p> : (
                <div className="overflow-x-auto">
                    <table className="min-w-full bg-white">
                        <thead className="bg-slate-100">
                            <tr>
                                <th className="py-3 px-4"></th>
                                <th className="text-left py-3 px-4 uppercase font-semibold text-sm">Company</th>
                                <th className="text-left py-3 px-4 uppercase font-semibold text-sm">Type</th>
                                <th className="text-left py-3 px-4 uppercase font-semibold text-sm">Issue Date</th>
                                <th className="text-right py-3 px-4 uppercase font-semibold text-sm">App Fee Paid</th>
                                <th className="text-left py-3 px-4 uppercase font-semibold text-sm">Years to Expiry</th>
                                <th className="text-left py-3 px-4 uppercase font-semibold text-sm">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="text-slate-800">
                            {filteredLicenses.map(license => (
                                <tr key={license.id} className="border-b border-slate-200 hover:bg-slate-50">
                                    <td className="py-3 px-4">
                                        <input
                                            type="checkbox"
                                            checked={selectedLicenses.includes(license.id)}
                                            onChange={() => handleSelectLicense(license.id)}
                                            disabled={selectedLicenses.length >= 2 && !selectedLicenses.includes(license.id)}
                                            className="h-5 w-5 text-blue-600 border-slate-300 rounded focus:ring-blue-500 cursor-pointer disabled:cursor-not-allowed"
                                        />
                                    </td>
                                    <td className="py-3 px-4">{license.companyName}</td>
                                    <td className="py-3 px-4">
                                        <span className="px-2 py-1 rounded-full text-xs font-semibold bg-slate-200 text-slate-800">
                                            {license.licenseType}
                                        </span>
                                    </td>
                                    <td className="py-3 px-4">{license.issueDate}</td>
                                    <td className="py-3 px-4 text-right">${license.applicationFeePaid.toLocaleString()}</td>
                                    <td className="py-3 px-4 text-center">{getYearsToExpiry(license)}</td>
                                    <td className="py-3 px-4">
                                        <button onClick={() => handleEdit(license)} className="text-slate-500 hover:text-slate-800 mr-2"><EditIcon /></button>
                                        <button onClick={() => handleDelete(license.id)} className="text-slate-500 hover:text-slate-800"><TrashIcon /></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            {isFormOpen && <LicenseForm license={editingLicense} onClose={() => setIsFormOpen(false)} onSave={handleFormSave} />}
            {isCompareModalOpen && licensesToCompare && (
                <ComparisonModal 
                    licensesToCompare={licensesToCompare} 
                    onClose={() => {
                        setIsCompareModalOpen(false);
                        setSelectedLicenses([]);
                    }} 
                />
            )}
        </div>
    );
};

export default LicenseManager;
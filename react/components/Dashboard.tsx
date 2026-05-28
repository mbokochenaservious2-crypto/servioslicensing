import React, { useState, useEffect, useCallback } from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, Legend, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getLicenses, sendExpiryNotifications } from '../services/licenseService';
import { License, LicenseType } from '../types';
import { FileTextIcon, RadioTowerIcon, AlertTriangleIcon, BellIcon } from './icons/Icons';
import { useToast } from '../contexts/ToastContext';

const COLORS = ['#2563eb', '#64748b', '#f59e0b'];

// FIX: Correctly type the `icon` prop to allow cloning with a `className`.
const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactElement<{ className?: string }>; bgColor: string }> = ({ title, value, icon, bgColor }) => (
    <div className={`relative overflow-hidden ${bgColor} p-6 rounded-xl shadow-lg text-white transform hover:scale-105 transition-transform duration-300`}>
        <div className="relative z-10">
            <p className="text-sm font-medium uppercase tracking-wider">{title}</p>
            <p className="text-4xl font-bold mt-2">{value}</p>
        </div>
        <div className="absolute -right-4 -bottom-4 opacity-20 z-0">
            {React.cloneElement(icon, { className: "w-24 h-24" })}
        </div>
    </div>
);

const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-slate-800 text-white p-3 rounded-lg shadow-xl border border-slate-700">
                <p className="font-bold">{`${payload[0].name}`}</p>
                <p className="text-sm">{`Licenses: ${payload[0].value}`}</p>
            </div>
        );
    }
    return null;
};


const Dashboard: React.FC = () => {
    const [licenses, setLicenses] = useState<License[]>([]);
    const [loading, setLoading] = useState(true);
    const { addToast } = useToast();

    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            const data = await getLicenses();
            setLicenses(data);
        } catch (err) {
            console.error("Dashboard fetch error:", err);
            addToast("Failed to connect to the server. Please ensure the backend is running and CORS is configured.", "error");
        } finally {
            setLoading(false);
        }
    }, [addToast]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);
    
    const handleSendNotifications = async () => {
        if (confirm('Are you sure you want to send expiry notifications to all eligible companies?')) {
            try {
                const response = await sendExpiryNotifications();
                addToast(response.message || 'Notification process started successfully.', 'success');
            } catch (err) {
                const errorMessage = err instanceof Error ? err.message : 'Unknown error';
                addToast(`Failed to send notifications: ${errorMessage}`, 'error');
            }
        }
    };

    const ctlCount = licenses.filter(l => l.licenseType === LicenseType.CTL).length;
    const prslCount = licenses.filter(l => l.licenseType === LicenseType.PRSL).length;

    const getExpiryDate = (license: License): Date => {
        const issueDate = new Date(license.issueDate);
        const validity = license.licenseType === LicenseType.CTL ? 15 : license.validityPeriodYears || 0;
        const expiryDate = new Date(issueDate);
        expiryDate.setFullYear(expiryDate.getFullYear() + validity);
        return expiryDate;
    };
    
    const getYearsToExpiry = (license: License) => {
        const expiryDate = getExpiryDate(license);
        const diffTime = expiryDate.getTime() - new Date().getTime();
        return diffTime / (1000 * 60 * 60 * 24 * 365.25);
    };
    
    const expiringSoonLicenses = licenses.filter(l => {
        const yearsLeft = getYearsToExpiry(l);
        return yearsLeft > 0 && yearsLeft < 1;
    });

    const expiringSoonCount = expiringSoonLicenses.length;

    const top3Expiring = expiringSoonLicenses
        .sort((a, b) => getExpiryDate(a).getTime() - getExpiryDate(b).getTime())
        .slice(0, 3);


    const licenseTypeData = [
        { name: 'CTL', value: ctlCount },
        { name: 'PRSL', value: prslCount },
    ];
    
    const licensesByYear = licenses.reduce((acc, license) => {
        const year = new Date(license.issueDate).getFullYear();
        acc[year] = (acc[year] || 0) + 1;
        return acc;
    }, {} as Record<number, number>);

    const yearlyData = Object.keys(licensesByYear).map(year => ({
        year,
        count: licensesByYear[Number(year)]
    })).sort((a, b) => Number(a.year) - Number(b.year));


    if (loading) {
        return <div className="text-center p-10">Loading dashboard data...</div>;
    }

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-slate-800">Dashboard Overview</h1>
                <p className="text-slate-600 mt-1">Here's a summary of the current license activity.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard title="Total CTL Licenses" value={ctlCount} icon={<FileTextIcon />} bgColor="bg-blue-600" />
                <StatCard title="Total PRSL Licenses" value={prslCount} icon={<RadioTowerIcon />} bgColor="bg-slate-700" />
                <div className="bg-white p-6 rounded-xl shadow-lg md:col-span-2 lg:col-span-1">
                     <div className="flex items-center mb-3">
                       <div className="p-3 bg-amber-100 rounded-full mr-4">
                            <AlertTriangleIcon className="text-amber-500" />
                        </div>
                        <div>
                            <p className="text-sm text-slate-600 font-medium">Expiring in &lt;1 Year</p>
                            <p className="text-2xl font-bold text-slate-900">{expiringSoonCount}</p>
                        </div>
                    </div>
                     <>
                        {expiringSoonCount > 0 ? (
                            <div className="text-sm mb-4">
                                <p className="font-semibold text-slate-700 mb-2">Soonest to Expire:</p>
                                <ul className="space-y-1.5">
                                    {top3Expiring.map(license => (
                                        <li key={license.id} className="flex justify-between items-center text-slate-600 hover:bg-slate-50 p-1 rounded">
                                            <span className="truncate pr-2">{license.companyName}</span>
                                            <span className="font-medium text-slate-800 flex-shrink-0">
                                                {getExpiryDate(license).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ) : (
                            <p className="text-sm text-slate-500 text-center my-6">No licenses expiring soon.</p>
                        )}
                        <button 
                            onClick={handleSendNotifications}
                            disabled={expiringSoonCount === 0}
                            className="w-full flex items-center justify-center text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg py-2.5 px-3 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors"
                        >
                            <BellIcon className="w-5 h-5 mr-2" /> Send Notifications
                        </button>
                    </>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-3 bg-white p-6 rounded-xl shadow-lg">
                    <h3 className="text-lg font-semibold text-slate-900 mb-4">Licenses Issued Per Year</h3>
                    <ResponsiveContainer width="100%" height={350}>
                         <BarChart 
                            data={yearlyData}
                            margin={{ top: 10, right: 20, left: -10, bottom: 0 }}
                        >
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false}/>
                            <XAxis dataKey="year" stroke="#94a3b8" fontSize={12} />
                            <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                            <Tooltip 
                                content={<CustomTooltip />}
                                cursor={{fill: 'rgba(37, 99, 235, 0.1)'}}
                            />
                            <Bar dataKey="count" name="Licenses" fill="#2563eb" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white p-6 rounded-xl shadow-lg flex flex-col">
                        <h3 className="text-lg font-semibold text-slate-900 mb-4">License Type Distribution</h3>
                        <div className="flex-1 -mt-4">
                            <ResponsiveContainer width="100%" height={250}>
                                <PieChart>
                                    <Pie
                                        data={licenseTypeData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        outerRadius={80}
                                        fill="#8884d8"
                                        dataKey="value"
                                        nameKey="name"
                                    >
                                        {licenseTypeData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend iconType="circle" />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
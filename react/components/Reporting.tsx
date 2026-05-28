import React, { useState, useEffect } from 'react';
import { getLicenses } from '../services/licenseService';
import { License } from '../types';
import { DownloadIcon, FileSpreadsheetIcon, FileTextIcon, FileWordIcon } from './icons/Icons';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useToast } from '../contexts/ToastContext';


const Reporting: React.FC = () => {
    const [licenses, setLicenses] = useState<License[]>([]);
    const [loading, setLoading] = useState(true);
    const { addToast } = useToast();

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const data = await getLicenses();
                setLicenses(data);
            } catch (err) {
                console.error("Reporting fetch error:", err);
                addToast("Failed to load data for reporting. Please check the server connection.", "error");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [addToast]);

    const convertToCSV = (data: License[]) => {
        if (data.length === 0) return "";
        const headers = Object.keys(data[0]).join(',');
        const rows = data.map(license => 
            Object.values(license).map(value => {
                if (typeof value === 'object' && value !== null) {
                    return `"${JSON.stringify(value)}"`;
                }
                return `"${value}"`;
            }).join(',')
        );
        return [headers, ...rows].join('\n');
    };

    const handleDownloadCSV = () => {
        if (licenses.length === 0) {
            addToast("No data available to download.", "warning");
            return;
        }
        const csvData = convertToCSV(licenses);
        const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', 'licenses_report.csv');
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };
    
    const handleDownloadPDF = () => {
        if (licenses.length === 0) {
            addToast("No data available to download.", "warning");
            return;
        }
        const doc = new jsPDF();
        doc.text("Spectrum Sentinel - Licenses Report", 14, 16);
        autoTable(doc, {
            head: [['Company Name', 'Type', 'Issue Date', 'Email', 'App. Fee']],
            body: licenses.map(l => [
                l.companyName,
                l.licenseType,
                l.issueDate,
                l.email,
                `$${l.applicationFeePaid.toLocaleString()}`
            ]),
            startY: 20,
            styles: {
                fontSize: 10,
                cellPadding: 2,
            },
            headStyles: {
                fillColor: [29, 78, 216], // blue-700
                textColor: [255, 255, 255],
                fontStyle: 'bold',
            },
        });
        doc.save('licenses_report.pdf');
    };

    const handleDownloadWord = () => {
        if (licenses.length === 0) {
            addToast("No data available to download.", "warning");
            return;
        }

        let htmlContent = `
            <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
            <head><meta charset='utf-8'><title>Spectrum Sentinel - Licenses Report</title></head>
            <body>
            <h1>Spectrum Sentinel - Licenses Report</h1>
            <table border="1" style="border-collapse: collapse; width: 100%;">
                <thead>
                    <tr style="background-color: #f2f2f2;">
                        <th>Company Name</th>
                        <th>License Type</th>
                        <th>Issue Date</th>
                        <th>Email</th>
                        <th>App. Fee Paid</th>
                    </tr>
                </thead>
                <tbody>
        `;

        licenses.forEach(l => {
            htmlContent += `
                <tr>
                    <td>${l.companyName}</td>
                    <td>${l.licenseType}</td>
                    <td>${l.issueDate}</td>
                    <td>${l.email}</td>
                    <td>$${l.applicationFeePaid.toLocaleString()}</td>
                </tr>
            `;
        });

        htmlContent += `</tbody></table></body></html>`;

        const blob = new Blob(['\ufeff', htmlContent], {
            type: 'application/msword'
        });

        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', 'licenses_report.doc');
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-lg">
            <h2 className="text-xl font-semibold text-slate-900 mb-4">Generate Reports & Exports</h2>
            <p className="text-slate-600 mb-6">Download the complete license dataset in various formats.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                 <button onClick={handleDownloadCSV} className="flex items-center justify-center p-4 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 transition-colors duration-200">
                    <FileSpreadsheetIcon className="mr-2"/> Download as CSV/Excel
                </button>
                 <button onClick={handleDownloadPDF} className="flex items-center justify-center p-4 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 transition-colors duration-200">
                    <FileTextIcon className="mr-2"/> Download as PDF
                </button>
                 <button onClick={handleDownloadWord} className="flex items-center justify-center p-4 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 transition-colors duration-200">
                    <FileWordIcon className="mr-2"/> Download as Word
                </button>
            </div>

            <h3 className="text-lg font-semibold text-slate-800 mb-4">Report Data Preview</h3>
            {loading ? <p>Loading data...</p> : (
                 <div className="overflow-x-auto border rounded-lg">
                    <table className="min-w-full bg-white">
                        <thead className="bg-slate-100">
                            <tr>
                                <th className="text-left py-2 px-3 font-semibold text-sm text-slate-700">Company Name</th>
                                <th className="text-left py-2 px-3 font-semibold text-sm text-slate-700">License Type</th>
                                <th className="text-left py-2 px-3 font-semibold text-sm text-slate-700">Issue Date</th>
                                <th className="text-right py-2 px-3 font-semibold text-sm text-slate-700">App. Fee Paid</th>
                                <th className="text-left py-2 px-3 font-semibold text-sm text-slate-700">Email</th>
                            </tr>
                        </thead>
                        <tbody className="text-slate-800">
                            {licenses.slice(0, 5).map(license => (
                                <tr key={license.id} className="border-t">
                                    <td className="py-2 px-3">{license.companyName}</td>
                                    <td className="py-2 px-3">{license.licenseType}</td>
                                    <td className="py-2 px-3">{license.issueDate}</td>
                                    <td className="py-2 px-3 text-right">${license.applicationFeePaid.toLocaleString()}</td>
                                    <td className="py-2 px-3">{license.email}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            {licenses.length > 5 && <p className="text-sm text-gray-500 mt-2">Showing first 5 of {licenses.length} records.</p>}
        </div>
    );
};

export default Reporting;
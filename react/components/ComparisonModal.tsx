import React from 'react';
import { License } from '../types';

interface ComparisonModalProps {
  licensesToCompare: [License, License];
  onClose: () => void;
}

const ComparisonModal: React.FC<ComparisonModalProps> = ({ licensesToCompare, onClose }) => {
  if (!licensesToCompare || licensesToCompare.length < 2) {
    return null;
  }
  const [license1, license2] = licensesToCompare;

  const renderValue = (value: any) => {
    if (typeof value === 'object' && value !== null) {
      return JSON.stringify(value);
    }
    if (value === undefined || value === null) {
      return <span className="text-slate-400">N/A</span>;
    }
    if (typeof value === 'number') {
        return `$${value.toLocaleString()}`;
    }
    return String(value);
  };

  const getRowClass = (key: keyof License) => {
    // Simple string comparison after JSON stringifying works for deep comparison of coordinates object
    const val1 = JSON.stringify(license1[key]);
    const val2 = JSON.stringify(license2[key]);
    return val1 !== val2 ? 'bg-blue-50' : '';
  };

  // FIX: Add more keys to provide a more comprehensive comparison.
  const keys: (keyof License)[] = [
    'licenseType',
    'issueDate',
    'gpsCoordinates',
    'email',
    'applicationFeePaid',
    'licenseFeePaid',
    'validityPeriodYears',
    'annualFrequencyFee',
    'universalServiceFundContribution',
  ];
  
  const keyLabels: Record<keyof License, string> = {
    id: 'ID',
    companyName: 'Company Name',
    licenseType: 'License Type',
    issueDate: 'Issue Date',
    gpsCoordinates: 'GPS Coordinates',
    email: 'Email',
    applicationFeePaid: 'Application Fee Paid',
    licenseFeePaid: 'License Fee Paid',
    validityPeriodYears: 'Validity Period (Years)',
    annualFrequencyFee: 'Annual Frequency Fee',
    universalServiceFundContribution: 'Universal Service Fund'
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-2xl p-6 w-full max-w-4xl max-h-full overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-4 pb-4 border-b">
          <h2 className="text-2xl font-bold text-slate-900">Compare Licenses</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700 text-3xl leading-none">&times;</button>
        </div>
        <div className="overflow-x-auto">
            <table className="min-w-full bg-white border">
                <thead className="bg-slate-100">
                    <tr>
                        <th className="text-left py-3 px-4 uppercase font-semibold text-sm">Attribute</th>
                        <th className="text-left py-3 px-4 uppercase font-semibold text-sm">{license1.companyName}</th>
                        <th className="text-left py-3 px-4 uppercase font-semibold text-sm">{license2.companyName}</th>
                    </tr>
                </thead>
                <tbody className="text-slate-800">
                    {keys.map(key => (
                        <tr key={key} className={`border-b border-slate-200 ${getRowClass(key)}`}>
                            <td className="py-3 px-4 font-medium">{keyLabels[key]}</td>
                            <td className="py-3 px-4">{renderValue(license1[key])}</td>
                            <td className="py-3 px-4">{renderValue(license2[key])}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
        <div className="flex justify-end pt-4 mt-4 border-t">
          <button onClick={onClose} className="bg-slate-200 text-slate-800 px-4 py-2 rounded-lg hover:bg-slate-300">Close</button>
        </div>
      </div>
    </div>
  );
};

export default ComparisonModal;

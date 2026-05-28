import React, { useState, useEffect } from 'react';
import { License, LicenseType } from '../types';
import { addLicense, updateLicense } from '../services/licenseService';
import { useToast } from '../contexts/ToastContext';
import { BuildingIcon, FileTextIcon, MapPinIcon, RadioTowerIcon, XIcon } from './icons/Icons';

interface LicenseFormProps {
  license: License | null;
  onClose: () => void;
  onSave: () => void;
}

const initialFormData: Omit<License, 'id'> = {
    companyName: '',
    licenseType: LicenseType.CTL,
    issueDate: '',
    gpsCoordinates: { lat: 0, lng: 0 },
    email: '',
    applicationFeePaid: 800,
    licenseFeePaid: 100000000,
    validityPeriodYears: undefined,
    annualFrequencyFee: undefined,
    universalServiceFundContribution: 3000,
};

const LicenseForm: React.FC<LicenseFormProps> = ({ license, onClose, onSave }) => {
  const [formData, setFormData] = useState<Omit<License, 'id'>>(initialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    if (license) {
      setFormData({ ...license });
    } else {
      setFormData(initialFormData);
    }
  }, [license]);

  const handleLicenseTypeChange = (type: LicenseType) => {
    if (type === LicenseType.CTL) {
      setFormData(prev => ({
        ...prev,
        licenseType: type,
        applicationFeePaid: 800,
        licenseFeePaid: 100000000,
        universalServiceFundContribution: 3000,
        validityPeriodYears: undefined,
        annualFrequencyFee: undefined,
      }));
    } else if (type === LicenseType.PRSL) {
      setFormData(prev => ({
        ...prev,
        licenseType: type,
        applicationFeePaid: 350,
        licenseFeePaid: 2000000,
        annualFrequencyFee: 2000,
        universalServiceFundContribution: undefined,
        validityPeriodYears: 5, // Default validity for PRSL
      }));
    }
  };


  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;

    if (name === 'lat' || name === 'lng') {
        setFormData(prev => ({...prev, gpsCoordinates: {...prev.gpsCoordinates, [name]: parseFloat(value) || 0 }}));
    } else if (name === 'validityPeriodYears') {
        setFormData({ ...formData, [name]: value === '' ? undefined : parseInt(value, 10) });
    } else if (type === 'radio' && name === 'licenseType') {
        handleLicenseTypeChange(value as LicenseType);
    } else {
        setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const dataToSave = { ...formData };
      
      if (license) {
        await updateLicense({ ...dataToSave, id: license.id });
      } else {
        await addLicense(dataToSave);
      }
      addToast(`License ${license ? 'updated' : 'created'} successfully.`, 'success');
      onSave();
    } catch (error) {
      console.error('Failed to save license', error);
      addToast('Failed to save license.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formInputStyle = "mt-1 block w-full border border-slate-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500";
  const sectionHeaderStyle = "text-md font-semibold text-slate-700 flex items-center gap-2 pb-2 border-b";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col animate-pop-in">
        <header className="flex justify-between items-center p-5 border-b bg-slate-50 rounded-t-lg">
          <h2 className="text-xl font-bold text-slate-900">{license ? 'Edit License' : 'Add New License'}</h2>
          <button onClick={onClose} className="p-1 rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-700">
            <XIcon className="w-6 h-6" />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="flex-grow overflow-y-auto">
            <div className="p-6 space-y-6">
                
                {/* License Type Selection */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">License Type</label>
                  <div className="grid grid-cols-2 gap-3">
                      <div>
                          <input className="sr-only peer" type="radio" value={LicenseType.CTL} name="licenseType" id="type_ctl" checked={formData.licenseType === LicenseType.CTL} onChange={handleChange} />
                          <label className="flex flex-col items-center justify-center text-center p-4 border-2 border-slate-300 rounded-lg cursor-pointer transition-all hover:bg-slate-50 peer-checked:border-blue-600 peer-checked:bg-blue-50 peer-checked:shadow-sm" htmlFor="type_ctl">
                              <FileTextIcon className="w-8 h-8 mb-1 text-slate-500 peer-checked:text-blue-600"/>
                              <span className="text-sm font-semibold text-slate-700 peer-checked:text-blue-800">CTL</span>
                              <span className="text-xs text-slate-500">Cellular Telecommunication</span>
                          </label>
                      </div>
                      <div>
                          <input className="sr-only peer" type="radio" value={LicenseType.PRSL} name="licenseType" id="type_prsl" checked={formData.licenseType === LicenseType.PRSL} onChange={handleChange}/>
                           <label className="flex flex-col items-center justify-center text-center p-4 border-2 border-slate-300 rounded-lg cursor-pointer transition-all hover:bg-slate-50 peer-checked:border-blue-600 peer-checked:bg-blue-50 peer-checked:shadow-sm" htmlFor="type_prsl">
                              <RadioTowerIcon className="w-8 h-8 mb-1 text-slate-500 peer-checked:text-blue-600"/>
                              <span className="text-sm font-semibold text-slate-700 peer-checked:text-blue-800">PRSL</span>
                              <span className="text-xs text-slate-500">Public Radio Station</span>
                          </label>
                      </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className={sectionHeaderStyle}><BuildingIcon className="w-5 h-5"/> Company Information</h3>
                  <div>
                      <label className="block text-sm font-medium text-slate-700">Company Name</label>
                      <input type="text" name="companyName" value={formData.companyName} onChange={handleChange} className={formInputStyle} required />
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-slate-700">Email Address</label>
                      <input type="email" name="email" value={formData.email} onChange={handleChange} className={formInputStyle} required />
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className={sectionHeaderStyle}><FileTextIcon className="w-5 h-5"/> License Details</h3>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700">Issue Date</label>
                        <input type="date" name="issueDate" value={formData.issueDate} onChange={handleChange} className={formInputStyle} required />
                      </div>
                      {formData.licenseType === LicenseType.PRSL && (
                         <div>
                            <label className="block text-sm font-medium text-slate-700">Validity Period (Years)</label>
                            <input type="number" name="validityPeriodYears" value={formData.validityPeriodYears || ''} onChange={handleChange} className={formInputStyle} required />
                        </div>
                      )}
                   </div>
                </div>
                
                <div className="space-y-4">
                   <h3 className={sectionHeaderStyle}><MapPinIcon className="w-5 h-5"/> Location</h3>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                          <label className="block text-sm font-medium text-slate-700">Latitude</label>
                          <input type="number" step="any" name="lat" value={formData.gpsCoordinates.lat} onChange={handleChange} className={formInputStyle} required />
                      </div>
                      <div>
                          <label className="block text-sm font-medium text-slate-700">Longitude</label>
                          <input type="number" step="any" name="lng" value={formData.gpsCoordinates.lng} onChange={handleChange} className={formInputStyle} required />
                      </div>
                   </div>
                </div>
            </div>

            <footer className="flex justify-end space-x-3 p-5 bg-slate-50 border-t rounded-b-lg">
              <button type="button" onClick={onClose} className="bg-white text-slate-800 px-5 py-2 rounded-lg border border-slate-300 hover:bg-slate-100 transition-colors">Cancel</button>
              <button type="submit" disabled={isSubmitting} className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 disabled:bg-slate-400 transition-colors">
                {isSubmitting ? 'Saving...' : 'Save Changes'}
              </button>
            </footer>
        </form>
      </div>
    </div>
  );
};

export default LicenseForm;

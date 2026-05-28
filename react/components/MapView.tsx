import React, { useState, useEffect, useRef } from 'react';
import { getLicenses } from '../services/licenseService';
import { License } from '../types';
import { useToast } from '../contexts/ToastContext';

// Declare Leaflet to TypeScript
declare var L: any;

const MapView: React.FC = () => {
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<any>(null);
    const [licenses, setLicenses] = useState<License[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { addToast } = useToast();

    useEffect(() => {
        const fetchAndDisplayLicenses = async () => {
            try {
                setLoading(true);
                setError(null);
                const data = await getLicenses();
                setLicenses(data);
            } catch (err) {
                const errorMessage = "Failed to load license data for the map. Please check the server connection.";
                console.error("MapView fetch error:", err);
                setError(errorMessage);
                addToast(errorMessage, "error");
            } finally {
                setLoading(false);
            }
        };
        fetchAndDisplayLicenses();
    }, [addToast]);

    useEffect(() => {
        if (loading || error) return;

        if (mapContainerRef.current && !mapRef.current) {
            // Initialize map
            mapRef.current = L.map(mapContainerRef.current).setView([-19.0154, 29.1549], 6); // Centered on Zimbabwe

            // Add tile layer
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            }).addTo(mapRef.current);
        }

        if (mapRef.current && licenses.length > 0) {
             // Clear existing markers
            mapRef.current.eachLayer((layer: any) => {
                if (layer instanceof L.Marker) {
                    mapRef.current.removeLayer(layer);
                }
            });

            // Add new markers
            licenses.forEach(license => {
                const { lat, lng } = license.gpsCoordinates;
                if (lat && lng) {
                    const marker = L.marker([lat, lng]).addTo(mapRef.current);
                    
                    const badgeStyles = `background-color: #e2e8f0; color: #334155;`; // slate-200 bg, slate-700 text

                    const popupContent = `
                        <div style="font-family: sans-serif; font-size: 14px; line-height: 1.6;">
                            <h3 style="font-weight: 700; font-size: 16px; margin: 0 0 8px 0; color: #1e293b; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px;">${license.companyName}</h3>
                            <p style="margin: 0;"><strong>Type:</strong> 
                                <span style="padding: 3px 8px; border-radius: 12px; font-size: 12px; font-weight: 600; ${badgeStyles}">
                                    ${license.licenseType}
                                </span>
                            </p>
                            <p style="margin: 4px 0 0 0;"><strong>Issued:</strong> ${license.issueDate}</p>
                            <p style="margin: 4px 0 0 0;"><strong>Email:</strong> ${license.email}</p>
                            <p style="margin: 4px 0 0 0;"><strong>App Fee:</strong> $${license.applicationFeePaid.toLocaleString()}</p>
                        </div>
                    `;
                    
                    marker.bindPopup(popupContent);
                }
            });
        }
    }, [licenses, loading, error]);

    return (
        <div className="bg-white p-6 rounded-lg shadow-lg h-full flex flex-col">
            <h2 className="text-xl font-semibold text-slate-900 mb-4">Map Explorer: Geographical Distribution</h2>
            <div ref={mapContainerRef} className="flex-grow rounded-lg relative" style={{ height: 'calc(100vh - 200px)' }}>
                {(loading || error) && (
                    <div className="absolute inset-0 bg-gray-200 bg-opacity-75 flex items-center justify-center z-10">
                        {loading && <p>Loading map and license data...</p>}
                        {error && <p className="text-red-700 p-4 bg-red-100 border border-red-300 rounded-lg shadow-md">{error}</p>}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MapView;
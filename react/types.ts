
export enum LicenseType {
  CTL = 'CTL',
  PRSL = 'PRSL',
}

export interface License {
  id: string;
  companyName: string;
  licenseType: LicenseType;
  issueDate: string; // ISO 8601 format: "YYYY-MM-DD"
  gpsCoordinates: { lat: number; lng: number };
  email: string;
  applicationFeePaid: number;
  licenseFeePaid: number;
  validityPeriodYears?: number; // Only for PRSL
  annualFrequencyFee?: number; // Only for PRSL
  universalServiceFundContribution?: number; // Only for CTL
}

export type Page = 'dashboard' | 'licenses' | 'reports' | 'map';

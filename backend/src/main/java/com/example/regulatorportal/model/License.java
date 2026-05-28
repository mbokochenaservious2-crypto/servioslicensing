package com.example.regulatorportal.model;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity // Tells JPA this class is a table in the database
public class License {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY) // Auto-generates the ID
    private Long id;

    private String companyName;

    @Enumerated(EnumType.STRING) // Stores the enum as a string (e.g., "CTL")
    private LicenseType licenseType;

    private LocalDate issueDate; // Use LocalDate for dates

    @Embedded // Embeds the GpsCoordinates class fields into this table
    private GpsCoordinates gpsCoordinates;

    private String email;
    private double applicationFeePaid;
    private double licenseFeePaid;

    // Optional fields (nullable)
    private Integer validityPeriodYears;
    private Double annualFrequencyFee;
    private Double universalServiceFundContribution;

    // Getters and Setters...
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getCompanyName() { return companyName; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }
    public LicenseType getLicenseType() { return licenseType; }
    public void setLicenseType(LicenseType licenseType) { this.licenseType = licenseType; }
    public LocalDate getIssueDate() { return issueDate; }
    public void setIssueDate(LocalDate issueDate) { this.issueDate = issueDate; }
    public GpsCoordinates getGpsCoordinates() { return gpsCoordinates; }
    public void setGpsCoordinates(GpsCoordinates gpsCoordinates) { this.gpsCoordinates = gpsCoordinates; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public double getApplicationFeePaid() { return applicationFeePaid; }
    public void setApplicationFeePaid(double applicationFeePaid) { this.applicationFeePaid = applicationFeePaid; }
    public double getLicenseFeePaid() { return licenseFeePaid; }
    public void setLicenseFeePaid(double licenseFeePaid) { this.licenseFeePaid = licenseFeePaid; }
    public Integer getValidityPeriodYears() { return validityPeriodYears; }
    public void setValidityPeriodYears(Integer validityPeriodYears) { this.validityPeriodYears = validityPeriodYears; }
    public Double getAnnualFrequencyFee() { return annualFrequencyFee; }
    public void setAnnualFrequencyFee(Double annualFrequencyFee) { this.annualFrequencyFee = annualFrequencyFee; }
    public Double getUniversalServiceFundContribution() { return universalServiceFundContribution; }
    public void setUniversalServiceFundContribution(Double universalServiceFundContribution) { this.universalServiceFundContribution = universalServiceFundContribution; }
}
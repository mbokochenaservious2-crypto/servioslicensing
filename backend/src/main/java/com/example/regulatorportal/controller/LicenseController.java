package com.example.regulatorportal.controller;

import com.example.regulatorportal.model.License;
import com.example.regulatorportal.repository.LicenseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/licenses") // Base path for all methods in this class
@CrossOrigin(origins = "http://localhost:3000")
public class LicenseController {

    @Autowired // Automatically injects an instance of LicenseRepository
    private LicenseRepository licenseRepository;

    // GET /api/licenses - Corresponds to getLicenses() in frontend
    @GetMapping
    public List<License> getAllLicenses() {
        return licenseRepository.findAll();
    }

    // GET /api/licenses/{id} - Corresponds to getLicenseById()
    @GetMapping("/{id}")
    public ResponseEntity<License> getLicenseById(@PathVariable Long id) {
        return licenseRepository.findById(id)
                .map(license -> ResponseEntity.ok().body(license))
                .orElse(ResponseEntity.notFound().build());
    }

    // POST /api/licenses - Corresponds to addLicense()
    @PostMapping
    public License createLicense(@RequestBody License license) {
        return licenseRepository.save(license);
    }

    // PUT /api/licenses/{id} - Corresponds to updateLicense()
    @PutMapping("/{id}")
    public ResponseEntity<License> updateLicense(@PathVariable Long id, @RequestBody License licenseDetails) {
        return licenseRepository.findById(id)
                .map(license -> {
                    // Manually map fields to prevent overwriting ID or other protected fields
                    license.setCompanyName(licenseDetails.getCompanyName());
                    license.setLicenseType(licenseDetails.getLicenseType());
                    license.setIssueDate(licenseDetails.getIssueDate());
                    license.setGpsCoordinates(licenseDetails.getGpsCoordinates());
                    license.setEmail(licenseDetails.getEmail());
                    license.setApplicationFeePaid(licenseDetails.getApplicationFeePaid());
                    license.setLicenseFeePaid(licenseDetails.getLicenseFeePaid());
                    license.setValidityPeriodYears(licenseDetails.getValidityPeriodYears());
                    license.setAnnualFrequencyFee(licenseDetails.getAnnualFrequencyFee());
                    license.setUniversalServiceFundContribution(licenseDetails.getUniversalServiceFundContribution());
                    License updatedLicense = licenseRepository.save(license);
                    return ResponseEntity.ok().body(updatedLicense);
                }).orElse(ResponseEntity.notFound().build());
    }

    // DELETE /api/licenses/{id} - Corresponds to deleteLicense()
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteLicense(@PathVariable Long id) {
        return licenseRepository.findById(id)
                .map(license -> {
                    licenseRepository.delete(license);
                    return ResponseEntity.noContent().build(); // Standard for successful DELETE
                }).orElse(ResponseEntity.notFound().build());
    }
}
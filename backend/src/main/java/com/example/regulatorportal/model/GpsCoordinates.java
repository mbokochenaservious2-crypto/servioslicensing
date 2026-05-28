package com.example.regulatorportal.model;

import jakarta.persistence.Embeddable;

@Embeddable // Marks this as a component that can be embedded in another entity
public class GpsCoordinates {
    private double lat;
    private double lng;

    // Getters and Setters
    public double getLat() { return lat; }
    public void setLat(double lat) { this.lat = lat; }
    public double getLng() { return lng; }
    public void setLng(double lng) { this.lng = lng; }
}
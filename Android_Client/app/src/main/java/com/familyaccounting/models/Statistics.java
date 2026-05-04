package com.familyaccounting.models;

import com.google.gson.annotations.SerializedName;
import java.util.Map;

public class Statistics {
    @SerializedName("totalIncome")
    private double totalIncome;

    @SerializedName("totalExpense")
    private double totalExpense;

    @SerializedName("categoryBreakdown")
    private Map<String, Double> categoryBreakdown;

    public Statistics() {
    }

    public Statistics(double totalIncome, double totalExpense, Map<String, Double> categoryBreakdown) {
        this.totalIncome = totalIncome;
        this.totalExpense = totalExpense;
        this.categoryBreakdown = categoryBreakdown;
    }

    public double getTotalIncome() {
        return totalIncome;
    }

    public void setTotalIncome(double totalIncome) {
        this.totalIncome = totalIncome;
    }

    public double getTotalExpense() {
        return totalExpense;
    }

    public void setTotalExpense(double totalExpense) {
        this.totalExpense = totalExpense;
    }

    public Map<String, Double> getCategoryBreakdown() {
        return categoryBreakdown;
    }

    public void setCategoryBreakdown(Map<String, Double> categoryBreakdown) {
        this.categoryBreakdown = categoryBreakdown;
    }
}

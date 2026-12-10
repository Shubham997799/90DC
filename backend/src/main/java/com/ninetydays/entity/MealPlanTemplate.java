package com.ninetydays.entity;

import javax.persistence.*;

@Entity
@Table(name = "meal_plan_templates")
public class MealPlanTemplate {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 160)
    private String title;

    @Column(name = "meal_slot", nullable = false, length = 20)
    private String mealSlot;

    @Column(name = "dietary_type", nullable = false, length = 30)
    private String dietaryType;

    @Column(name = "regional_cuisine", nullable = false, length = 60)
    private String regionalCuisine;

    @Column(name = "food_groups", nullable = false, length = 200)
    private String foodGroups;

    @Column(nullable = false, length = 400)
    private String description;

    @Column(name = "source_reference", nullable = false, length = 200)
    private String sourceReference;

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getMealSlot() { return mealSlot; }
    public String getDietaryType() { return dietaryType; }
    public String getRegionalCuisine() { return regionalCuisine; }
    public String getFoodGroups() { return foodGroups; }
    public String getDescription() { return description; }
    public String getSourceReference() { return sourceReference; }
}

package com.ninetydays.entity;

import javax.persistence.*;

@Entity
@Table(name = "achievement_definitions")
public class AchievementDefinition {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 60)
    private String code;

    @Column(nullable = false, length = 100)
    private String title;

    @Column(nullable = false, length = 255)
    private String description;

    @Column(nullable = false, length = 50)
    private String icon;

    @Column(name = "badge_color", nullable = false, length = 30)
    private String badgeColor;

    @Column(name = "requirement_type", nullable = false, length = 40)
    private String requirementType;

    @Column(name = "requirement_value", nullable = false)
    private Integer requirementValue;

    public Long getId() { return id; }
    public String getCode() { return code; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public String getIcon() { return icon; }
    public String getBadgeColor() { return badgeColor; }
    public String getRequirementType() { return requirementType; }
    public Integer getRequirementValue() { return requirementValue; }
}

package com.ninetydays.repository;

import com.ninetydays.entity.MealPlanTemplate;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MealPlanTemplateRepository extends JpaRepository<MealPlanTemplate, Long> {
    List<MealPlanTemplate> findByDietaryTypeIgnoreCase(String dietaryType);
}

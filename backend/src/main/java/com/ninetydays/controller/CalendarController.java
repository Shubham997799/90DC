package com.ninetydays.controller;

import com.ninetydays.dto.ApiResponse;
import com.ninetydays.dto.CalendarDtos.*;
import com.ninetydays.service.CalendarService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/calendar")
public class CalendarController {

    private final CalendarService calendarService;

    public CalendarController(CalendarService calendarService) {
        this.calendarService = calendarService;
    }

    @GetMapping("/challenge/{challengeId}")
    public ResponseEntity<ApiResponse<List<CalendarDaySummary>>> getCalendar(@PathVariable Long challengeId) {
        return ResponseEntity.ok(ApiResponse.ok(calendarService.getChallengeCalendar(challengeId)));
    }

    @GetMapping("/challenge/{challengeId}/day/{dayNumber}")
    public ResponseEntity<ApiResponse<CalendarDayDetail>> getDayDetail(@PathVariable Long challengeId,
                                                                       @PathVariable int dayNumber) {
        return ResponseEntity.ok(ApiResponse.ok(calendarService.getDayDetail(challengeId, dayNumber)));
    }

    @PutMapping("/challenge/{challengeId}/day/{dayNumber}")
    public ResponseEntity<ApiResponse<CalendarDayDetail>> updateDayDetail(@PathVariable Long challengeId,
                                                                          @PathVariable int dayNumber,
                                                                          @RequestBody UpdateDayRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Day updated", calendarService.updateDayDetail(challengeId, dayNumber, request)));
    }
}

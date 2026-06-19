package edu.wgu.d387_sample_code.rest;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;

@RestController
public class PresentationResource {

    public Map<String, String> convertPresentationTimes(ZonedDateTime easternTime) {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("hh:mm a z");

        ZonedDateTime et = easternTime.withZoneSameInstant(ZoneId.of("America/New_York"));
        ZonedDateTime mt = easternTime.withZoneSameInstant(ZoneId.of("America/Denver"));
        ZonedDateTime utc = easternTime.withZoneSameInstant(ZoneId.of("UTC"));

        Map<String, String> times = new HashMap<>();
        times.put("ET", et.format(formatter));
        times.put("MT", mt.format(formatter));
        times.put("UTC", utc.format(formatter));

        return times;
    }

    @GetMapping("/api/presentation-times")
    public Map<String, String> getPresentationTimes() {
        ZonedDateTime presentationET = ZonedDateTime.of(
                2026, 6, 18, 15, 0, 0, 0,
                ZoneId.of("America/New_York")
        );

        return convertPresentationTimes(presentationET);
    }
}
package edu.wgu.d387_sample_code.rest;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.ResourceBundle;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

@RestController
public class WelcomeResource {

    @GetMapping("/api/welcome")
    public List<String> getWelcomeMessages() throws Exception {

        ExecutorService executor = Executors.newFixedThreadPool(2);

        Future<String> englishMessage = executor.submit(() -> {
            ResourceBundle rb = ResourceBundle.getBundle("welcome", Locale.US);
            return rb.getString("welcome");
        });

        Future<String> frenchMessage = executor.submit(() -> {
            ResourceBundle rb = ResourceBundle.getBundle("welcome", Locale.CANADA_FRENCH);
            return rb.getString("welcome");
        });

        List<String> messages = new ArrayList<>();
        messages.add(englishMessage.get());
        messages.add(frenchMessage.get());

        executor.shutdown();

        return messages;

    }
}
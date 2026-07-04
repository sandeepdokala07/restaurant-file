package com.jobmatch.controller;

import com.jobmatch.model.Resume;
import com.jobmatch.service.AILayerService;
import com.jobmatch.service.JobMatchService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/resumes")
@CrossOrigin(origins = "*")
public class ResumeController {

    @Autowired
    private JobMatchService jobMatchService;

    @Autowired
    private AILayerService aiLayerService;

    @PostMapping("/upload")
    public ResponseEntity<?> uploadResume(@RequestParam("userId") Long userId,
                                           @RequestParam("file") MultipartFile file) {
        try {
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "File is empty!"));
            }

            // Call FastAPI to parse the file
            Map<String, Object> parsedData = aiLayerService.parseResume(file);
            
            // Save resume details to database
            Resume saved = jobMatchService.saveResume(userId, file.getOriginalFilename(), parsedData);
            
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of("error", "Failed to upload and parse resume: " + e.getMessage()));
        }
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getResumeByUserId(@PathVariable Long userId) {
        Optional<Resume> resume = jobMatchService.getResumeByUserId(userId);
        if (resume.isPresent()) {
            return ResponseEntity.ok(resume.get());
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/improvements/{userId}")
    public ResponseEntity<?> getSuggestions(@PathVariable Long userId) {
        Optional<Resume> resume = jobMatchService.getResumeByUserId(userId);
        if (resume.isPresent()) {
            Resume r = resume.get();
            List<String> suggestions = aiLayerService.suggestImprovements(
                    r.getSkills(),
                    r.getEducation(),
                    r.getExperience(),
                    r.getExtractedText()
            );
            return ResponseEntity.ok(Map.of("suggestions", suggestions));
        } else {
            return ResponseEntity.badRequest().body(Map.of("error", "No resume uploaded yet!"));
        }
    }
}

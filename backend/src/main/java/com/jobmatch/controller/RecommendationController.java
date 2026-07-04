package com.jobmatch.controller;

import com.jobmatch.model.Job;
import com.jobmatch.model.Recommendation;
import com.jobmatch.model.Resume;
import com.jobmatch.service.AILayerService;
import com.jobmatch.service.JobMatchService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/recommendations")
@CrossOrigin(origins = "*")
public class RecommendationController {

    @Autowired
    private JobMatchService jobMatchService;

    @Autowired
    private AILayerService aiLayerService;

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getRecommendations(@PathVariable Long userId) {
        List<Recommendation> recs = jobMatchService.getRecommendationsByUserId(userId);
        
        // If empty, but they have a resume uploaded, run matching engine automatically
        if (recs.isEmpty()) {
            Optional<Resume> resume = jobMatchService.getResumeByUserId(userId);
            if (resume.isPresent()) {
                recs = jobMatchService.runMatchingEngine(userId, resume.get());
            }
        }
        
        return ResponseEntity.ok(recs);
    }

    @GetMapping("/career/{userId}")
    public ResponseEntity<?> getCareerPath(@PathVariable Long userId) {
        Optional<Resume> resume = jobMatchService.getResumeByUserId(userId);
        if (resume.isPresent()) {
            Resume r = resume.get();
            List<String> path = aiLayerService.predictCareer(r.getSkills(), r.getExperience());
            return ResponseEntity.ok(Map.of("career_path", path));
        } else {
            return ResponseEntity.badRequest().body(Map.of("error", "Please upload a resume first!"));
        }
    }

    @GetMapping("/interview/{userId}")
    public ResponseEntity<?> getInterviewQuestions(@PathVariable Long userId) {
        Optional<Resume> resume = jobMatchService.getResumeByUserId(userId);
        if (resume.isPresent()) {
            Resume r = resume.get();
            List<Map<String, Object>> questions = aiLayerService.generateInterview(r.getSkills());
            return ResponseEntity.ok(questions);
        } else {
            // Return defaults if no resume
            List<Map<String, Object>> questions = aiLayerService.generateInterview(new ArrayList<>());
            return ResponseEntity.ok(questions);
        }
    }

    @PostMapping("/cover-letter")
    public ResponseEntity<?> getCoverLetter(@RequestBody Map<String, Long> payload) {
        Long userId = payload.get("userId");
        Long jobId = payload.get("jobId");
        
        if (userId == null || jobId == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "userId and jobId are required!"));
        }
        
        Optional<Resume> resumeOpt = jobMatchService.getResumeByUserId(userId);
        Optional<Job> jobOpt = jobMatchService.getJobById(jobId);
        
        if (!resumeOpt.isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("error", "No resume found! Please upload your resume."));
        }
        if (!jobOpt.isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Job not found!"));
        }
        
        Resume r = resumeOpt.get();
        Job j = jobOpt.get();
        
        String coverLetter = aiLayerService.generateCoverLetter(
                r.getName(),
                r.getEmail(),
                r.getSkills(),
                j.getTitle(),
                j.getCompany(),
                j.getDescription()
        );
        
        return ResponseEntity.ok(Map.of("cover_letter", coverLetter));
    }
}

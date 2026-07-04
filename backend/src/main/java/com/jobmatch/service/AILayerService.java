package com.jobmatch.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.util.*;

@Service
public class AILayerService {

    @Value("${ai.layer.url:http://localhost:8000}")
    private String aiLayerUrl;

    private final RestTemplate restTemplate = new RestTemplate();

    @SuppressWarnings("unchecked")
    public Map<String, Object> parseResume(MultipartFile file) {
        try {
            String url = aiLayerUrl + "/parse_resume";
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);

            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            body.add("file", file.getResource());

            HttpEntity<MultiValueMap<String, Object>> requestEntity = new HttpEntity<>(body, headers);
            ResponseEntity<Map> response = restTemplate.postForEntity(url, requestEntity, Map.class);
            
            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                return response.getBody();
            }
        } catch (Exception e) {
            System.err.println("FastAPI parseResume failed: " + e.getMessage());
        }
        
        // Return fallback if FastAPI is offline
        Map<String, Object> fallback = new HashMap<>();
        fallback.put("name", "Extracted Candidate");
        fallback.put("email", "candidate@example.com");
        fallback.put("phone", "999-999-9999");
        fallback.put("skills", Arrays.asList("Java", "SQL", "Git"));
        fallback.put("education", "B.Tech in Computer Science");
        fallback.put("experience", "Fresher");
        fallback.put("projects", Arrays.asList("E-Commerce Web App in Java", "Personal Portfolio Website"));
        fallback.put("raw_text", "Fallback resume text. FastAPI was offline.");
        return fallback;
    }

    @SuppressWarnings("unchecked")
    public List<Map<String, Object>> recommendJobs(List<String> resumeSkills, String resumeText, List<Map<String, Object>> jobs) {
        try {
            String url = aiLayerUrl + "/recommend_jobs";
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("resume_skills", resumeSkills);
            requestBody.put("resume_text", resumeText);
            requestBody.put("jobs", jobs);

            HttpEntity<Map<String, Object>> requestEntity = new HttpEntity<>(requestBody, headers);
            ResponseEntity<List> response = restTemplate.postForEntity(url, requestEntity, List.class);

            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                return response.getBody();
            }
        } catch (Exception e) {
            System.err.println("FastAPI recommendJobs failed: " + e.getMessage());
        }
        
        // Return offline recommendations fallback
        List<Map<String, Object>> fallbackList = new ArrayList<>();
        for (Map<String, Object> job : jobs) {
            Map<String, Object> rec = new HashMap<>(job);
            // Basic matching
            List<String> jobSkills = (List<String>) job.get("required_skills");
            List<String> matched = new ArrayList<>();
            List<String> missing = new ArrayList<>();
            for (String s : jobSkills) {
                if (resumeSkills.stream().anyMatch(rs -> rs.equalsIgnoreCase(s))) {
                    matched.add(s);
                } else {
                    missing.add(s);
                }
            }
            int score = jobSkills.isEmpty() ? 100 : (matched.size() * 100 / jobSkills.size());
            rec.put("match_score", score);
            rec.put("matched_skills", matched);
            rec.put("missing_skills", missing);
            fallbackList.add(rec);
        }
        fallbackList.sort((a, b) -> Integer.compare((Integer) b.get("match_score"), (Integer) a.get("match_score")));
        return fallbackList;
    }

    @SuppressWarnings("unchecked")
    public Map<String, String> generateRoadmap(List<String> missingSkills) {
        try {
            String url = aiLayerUrl + "/generate_roadmap";
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("missing_skills", missingSkills);

            HttpEntity<Map<String, Object>> requestEntity = new HttpEntity<>(requestBody, headers);
            ResponseEntity<Map> response = restTemplate.postForEntity(url, requestEntity, Map.class);

            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                return (Map<String, String>) response.getBody();
            }
        } catch (Exception e) {
            System.err.println("FastAPI generateRoadmap failed: " + e.getMessage());
        }

        // Return offline fallback
        Map<String, String> fallback = new LinkedHashMap<>();
        fallback.put("Week 1", "Foundations of " + (missingSkills.isEmpty() ? "selected tech" : missingSkills.get(0)));
        fallback.put("Week 2", "Syntax and programming rules practice.");
        fallback.put("Week 3", "Integrate missing modules with existing backend stack.");
        fallback.put("Week 4", "Build complete project demo and push to GitHub.");
        return fallback;
    }

    @SuppressWarnings("unchecked")
    public List<String> predictCareer(List<String> skills, String experience) {
        try {
            String url = aiLayerUrl + "/predict_career";
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("skills", skills);
            requestBody.put("experience", experience);

            HttpEntity<Map<String, Object>> requestEntity = new HttpEntity<>(requestBody, headers);
            ResponseEntity<List> response = restTemplate.postForEntity(url, requestEntity, List.class);

            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                return (List<String>) response.getBody();
            }
        } catch (Exception e) {
            System.err.println("FastAPI predictCareer failed: " + e.getMessage());
        }

        return Arrays.asList("Software Engineer", "Senior Backend Developer", "Solutions Architect", "Chief Technology Officer");
    }

    @SuppressWarnings("unchecked")
    public List<Map<String, Object>> generateInterview(List<String> skills) {
        try {
            String url = aiLayerUrl + "/generate_interview";
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("skills", skills);

            HttpEntity<Map<String, Object>> requestEntity = new HttpEntity<>(requestBody, headers);
            ResponseEntity<List> response = restTemplate.postForEntity(url, requestEntity, List.class);

            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                return (List<Map<String, Object>>) response.getBody();
            }
        } catch (Exception e) {
            System.err.println("FastAPI generateInterview failed: " + e.getMessage());
        }

        List<Map<String, Object>> fallback = new ArrayList<>();
        Map<String, Object> q1 = new HashMap<>();
        q1.put("question", "Explain standard MVC architecture in Java Spring Boot.");
        q1.put("hint", "Controller routes requests, Service performs business logic, and Repository performs JPA SQL database interactions.");
        fallback.add(q1);
        return fallback;
    }

    @SuppressWarnings("unchecked")
    public String generateCoverLetter(String name, String email, List<String> skills, String jobTitle, String company, String jobDescription) {
        try {
            String url = aiLayerUrl + "/generate_cover_letter";
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("name", name);
            requestBody.put("email", email);
            requestBody.put("skills", skills);
            requestBody.put("job_title", jobTitle);
            requestBody.put("company", company);
            requestBody.put("job_description", jobDescription);

            HttpEntity<Map<String, Object>> requestEntity = new HttpEntity<>(requestBody, headers);
            ResponseEntity<Map> response = restTemplate.postForEntity(url, requestEntity, Map.class);

            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                return (String) response.getBody().get("cover_letter");
            }
        } catch (Exception e) {
            System.err.println("FastAPI generateCoverLetter failed: " + e.getMessage());
        }

        return "Dear Hiring Manager,\n\nI am writing to apply for " + jobTitle + " at " + company + ". Sincerely, " + name;
    }

    @SuppressWarnings("unchecked")
    public List<String> suggestImprovements(List<String> skills, String education, String experience, String rawText) {
        try {
            String url = aiLayerUrl + "/suggest_resume_improvements";
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("skills", skills);
            requestBody.put("education", education);
            requestBody.put("experience", experience);
            requestBody.put("raw_text", rawText);

            HttpEntity<Map<String, Object>> requestEntity = new HttpEntity<>(requestBody, headers);
            ResponseEntity<Map> response = restTemplate.postForEntity(url, requestEntity, Map.class);

            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                return (List<String>) response.getBody().get("suggestions");
            }
        } catch (Exception e) {
            System.err.println("FastAPI suggestImprovements failed: " + e.getMessage());
        }

        return Arrays.asList("Add quantifiable impacts in project bullets", "Add a dedicated certifications list", "Link your professional LinkedIn and GitHub accounts");
    }
}

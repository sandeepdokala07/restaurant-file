package com.jobmatch.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.jobmatch.model.Job;
import com.jobmatch.model.Recommendation;
import com.jobmatch.model.Resume;
import com.jobmatch.model.User;
import com.jobmatch.repository.JobRepository;
import com.jobmatch.repository.RecommendationRepository;
import com.jobmatch.repository.ResumeRepository;
import com.jobmatch.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class JobMatchService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private ResumeRepository resumeRepository;

    @Autowired
    private RecommendationRepository recommendationRepository;

    @Autowired
    private AILayerService aiLayerService;

    private final ObjectMapper objectMapper = new ObjectMapper();

    // User Operations
    public User registerUser(User user) {
        if (userRepository.findByEmail(user.getEmail()).isPresent()) {
            throw new RuntimeException("User with email " + user.getEmail() + " already exists!");
        }
        return userRepository.save(user);
    }

    public Optional<User> loginUser(String email, String password) {
        return userRepository.findByEmail(email)
                .filter(user -> user.getPassword().equals(password));
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    // Job Operations
    public Job saveJob(Job job) {
        return jobRepository.save(job);
    }

    public List<Job> getAllJobs() {
        return jobRepository.findAll();
    }

    public Optional<Job> getJobById(Long id) {
        return jobRepository.findById(id);
    }

    public void deleteJob(Long id) {
        jobRepository.deleteById(id);
    }

    // Resume Operations
    public Resume saveResume(Long userId, String fileName, Map<String, Object> parsedData) {
        // Find existing resume or create new
        Resume resume = resumeRepository.findFirstByUserIdOrderByIdDesc(userId)
                .orElse(new Resume());

        resume.setUserId(userId);
        resume.setResumeFile(fileName);
        resume.setExtractedText((String) parsedData.getOrDefault("raw_text", ""));
        resume.setName((String) parsedData.getOrDefault("name", ""));
        resume.setEmail((String) parsedData.getOrDefault("email", ""));
        resume.setPhone((String) parsedData.getOrDefault("phone", ""));
        resume.setEducation((String) parsedData.getOrDefault("education", ""));
        resume.setExperience((String) parsedData.getOrDefault("experience", ""));

        // Set collections
        resume.setSkills((List<String>) parsedData.getOrDefault("skills", new ArrayList<String>()));
        resume.setProjects((List<String>) parsedData.getOrDefault("projects", new ArrayList<String>()));

        resume = resumeRepository.save(resume);

        // Run matching engine asynchronously or immediately on upload
        runMatchingEngine(userId, resume);

        return resume;
    }

    public Optional<Resume> getResumeByUserId(Long userId) {
        return resumeRepository.findFirstByUserIdOrderByIdDesc(userId);
    }

    // Recommendations Operations
    public List<Recommendation> getRecommendationsByUserId(Long userId) {
        return recommendationRepository.findByUserIdOrderByMatchScoreDesc(userId);
    }

    @SuppressWarnings("unchecked")
    public List<Recommendation> runMatchingEngine(Long userId, Resume resume) {
        List<Job> allJobs = jobRepository.findAll();
        if (allJobs.isEmpty() || resume == null) {
            return new ArrayList<>();
        }

        // Convert jobs to raw maps for AI Layer payload
        List<Map<String, Object>> jobsPayload = allJobs.stream().map(job -> {
            Map<String, Object> jobMap = new HashMap<>();
            jobMap.put("id", job.getId());
            jobMap.put("title", job.getTitle());
            jobMap.put("company", job.getCompany());
            jobMap.put("description", job.getDescription());
            jobMap.put("salary", job.getSalary());
            jobMap.put("location", job.getLocation());
            jobMap.put("required_skills", job.getRequiredSkills());
            return jobMap;
        }).collect(Collectors.toList());

        // Request recommendations from FastAPI
        List<Map<String, Object>> results = aiLayerService.recommendJobs(
                resume.getSkills(),
                resume.getExtractedText(),
                jobsPayload
        );

        // Delete existing recommendations for user
        List<Recommendation> existing = recommendationRepository.findByUserId(userId);
        recommendationRepository.deleteAll(existing);

        List<Recommendation> newRecommendations = new ArrayList<>();

        for (Map<String, Object> result : results) {
            Number jobIdNum = (Number) result.get("job_id");
            if (jobIdNum == null) continue;
            Long jobId = jobIdNum.longValue();

            Recommendation rec = new Recommendation();
            rec.setUserId(userId);
            rec.setJobId(jobId);
            rec.setMatchScore((Integer) result.get("match_score"));
            rec.setMissingSkills((List<String>) result.get("missing_skills"));
            
            // Set cached job fields
            rec.setJobTitle((String) result.get("title"));
            rec.setCompanyName((String) result.get("company"));

            // Request roadmap for missing skills
            Map<String, String> roadmap = aiLayerService.generateRoadmap(rec.getMissingSkills());
            try {
                rec.setLearningRoadmap(objectMapper.writeValueAsString(roadmap));
            } catch (Exception e) {
                rec.setLearningRoadmap("{}");
            }

            newRecommendations.add(recommendationRepository.save(rec));
        }

        return newRecommendations;
    }
}

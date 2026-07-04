package com.jobmatch.model;

import javax.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.util.List;

@Entity
@Table(name = "recommendations")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Recommendation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "job_id", nullable = false)
    private Long jobId;

    @Column(name = "match_score")
    private Integer matchScore;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "recommendation_missing_skills", joinColumns = @JoinColumn(name = "recommendation_id"))
    @Column(name = "skill_name")
    private List<String> missingSkills;

    @Lob
    @Column(name = "learning_roadmap", columnDefinition = "TEXT")
    private String learningRoadmap; // JSON String
    
    // Cached fields for dashboard listing
    private String jobTitle;
    private String companyName;
}

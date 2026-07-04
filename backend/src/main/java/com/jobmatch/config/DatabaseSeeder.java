package com.jobmatch.config;

import com.jobmatch.model.Job;
import com.jobmatch.model.User;
import com.jobmatch.repository.JobRepository;
import com.jobmatch.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.Arrays;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private UserRepository userRepository;

    @Override
    public void run(String... args) throws Exception {
        // Seed default admin and candidate users if empty
        if (userRepository.count() == 0) {
            User admin = new User(null, "System Admin", "admin@jobmatch.com", "admin123", "ADMIN");
            User candidate = new User(null, "Sandeep Kumar", "sandeep@example.com", "user123", "CANDIDATE");
            userRepository.save(admin);
            userRepository.save(candidate);
            System.out.println("Default users seeded: admin@jobmatch.com (pw: admin123) and sandeep@example.com (pw: user123)");
        }

        // Seed jobs if empty
        if (jobRepository.count() == 0) {
            Job javaDev = new Job(
                    null,
                    "Software Engineer - Backend",
                    "ABC Tech",
                    "We are seeking a talented Backend Engineer to join our core services team. You will design, build, and optimize scalable APIs and microservices. Collaborating closely with front-end teams and system architects, you will ensure high system availability and clean data pipelines.",
                    "$90,000 - $110,000",
                    "San Francisco, CA (Hybrid)",
                    Arrays.asList("Java", "Spring Boot", "SQL", "Git", "REST API", "Docker")
            );

            Job fullstackDev = new Job(
                    null,
                    "Full Stack Engineer",
                    "Synergy Labs",
                    "Join our fast-paced product engineering team! In this role, you will own features from conception to production deployment. You'll build beautiful, interactive UIs in React and connect them to high-performance Python/Node backends.",
                    "$105,000 - $130,000",
                    "Remote",
                    Arrays.asList("React", "Node.js", "JavaScript", "SQL", "Git", "HTML", "CSS")
            );

            Job frontendDev = new Job(
                    null,
                    "Frontend Web Developer",
                    "Pixel Studio",
                    "Pixel Studio is looking for a creative Frontend Developer passionate about crafting responsive, responsive web applications. You will translate designs into clean React code, refine UI/UX, and establish high-fidelity interactions.",
                    "$80,000 - $95,000",
                    "New York, NY",
                    Arrays.asList("React", "JavaScript", "TypeScript", "HTML", "CSS", "Tailwind CSS", "Git")
            );

            Job dataScientist = new Job(
                    null,
                    "Associate Data Scientist",
                    "Insight Corp",
                    "We are looking for a Data Scientist to extract insights from complex user datasets. You will write data wrangling scripts, build ML predictive models, evaluate statistics, and create visualizations to drive product strategy.",
                    "$95,000 - $115,000",
                    "Remote",
                    Arrays.asList("Python", "SQL", "Machine Learning", "Pandas", "NumPy", "Scikit-Learn", "Git")
            );

            Job devopsEng = new Job(
                    null,
                    "DevOps Engineer",
                    "CloudSphere",
                    "Automate and streamline our cloud operations! You will design CI/CD pipelines, orchestrate Kubernetes clusters, monitor infrastructure metrics, and implement security standards to keep our services running 24/7.",
                    "$115,000 - $140,000",
                    "Austin, TX (Hybrid)",
                    Arrays.asList("AWS", "Docker", "Kubernetes", "Git", "CI/CD", "Python", "Shell Scripting")
            );

            Job pythonDev = new Job(
                    null,
                    "Python Backend Developer",
                    "Nova Web Services",
                    "Nova Web Services is looking for a Python Developer to join our integrations division. You will build RESTful and GraphQL APIs using FastAPI/Django, configure database connectors, and maintain server environments.",
                    "$85,000 - $105,000",
                    "Remote",
                    Arrays.asList("Python", "FastAPI", "PostgreSQL", "Git", "REST API", "Docker")
            );

            Job qaAutomation = new Job(
                    null,
                    "QA Automation Engineer",
                    "Secure Systems",
                    "Ensure software reliability by building comprehensive test automation frameworks. You will write unit tests, integration test scripts, API test suites, and load test models to identify performance boundaries.",
                    "$75,000 - $90,000",
                    "Chicago, IL",
                    Arrays.asList("Java", "JUnit", "Unit Testing", "Git", "SQL", "REST API")
            );

            Job sysArch = new Job(
                    null,
                    "Solutions Architect",
                    "Global Solutions",
                    "Provide architectural oversight for enterprise software systems. You will design cloud topologies, choose technology stacks, write technical guidelines, and ensure that systems are built to scale safely.",
                    "$150,000 - $180,000",
                    "Seattle, WA",
                    Arrays.asList("System Design", "AWS", "Spring Boot", "Docker", "Git", "Microservices", "OOPs")
            );

            jobRepository.saveAll(Arrays.asList(
                    javaDev, fullstackDev, frontendDev, dataScientist, devopsEng, pythonDev, qaAutomation, sysArch
            ));

            System.out.println("Default Job Postings successfully seeded into database.");
        }
    }
}

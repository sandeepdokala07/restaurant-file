import os
import json
import google.generativeai as genai

# Configure Gemini API if key is available
GEMINI_KEY = os.environ.get("GEMINI_API_KEY", "")
if GEMINI_KEY:
    genai.configure(api_key=GEMINI_KEY)
    USE_GEMINI = True
else:
    USE_GEMINI = False

# Offline template databases
OFFLINE_ROADMAPS = {
    "java": {
        "Week 1": "Java Basics & Syntax: Primitive types, variables, control flow (if/else, loops), arrays, and basic strings.",
        "Week 2": "Object-Oriented Programming: Inheritance, polymorphism, encapsulation, abstraction, interfaces, and abstract classes.",
        "Week 3": "Java Collections Framework: Lists, Sets, Maps (ArrayList, LinkedList, HashSet, HashMap) and Iterator.",
        "Week 4": "Advanced Java & Exception Handling: Try-catch blocks, custom exceptions, multi-threading basics, and Streams/Lambda expressions."
    },
    "spring boot": {
        "Week 1": "Spring Core Fundamentals: Dependency Injection (DI), Inversion of Control (IoC) Container, and Spring Beans.",
        "Week 2": "Spring Boot & REST APIs: Setting up a project, Controllers, Request mapping, Response Entity, and JSON serialization.",
        "Week 3": "Spring Data JPA: Entity mappings, repositories, JPQL, database operations with H2/PostgreSQL.",
        "Week 4": "Spring Security & Testing: Implementing Basic/JWT Auth, role-based access, and writing controller/service JUnit tests."
    },
    "sql": {
        "Week 1": "Relational Database Basics: Tables, schemas, primary keys, foreign keys, and basic SELECT queries.",
        "Week 2": "Data Manipulation & Joins: INSERT, UPDATE, DELETE, and querying multiple tables using INNER, LEFT, RIGHT, and FULL Joins.",
        "Week 3": "Aggregation & Grouping: GROUP BY, HAVING, COUNT, SUM, AVG, MAX, MIN, and writing complex subqueries.",
        "Week 4": "Advanced SQL: Indexes, Transactions, Views, Stored Procedures, and Query Optimization techniques."
    },
    "aws": {
        "Week 1": "AWS Cloud Foundations: Global infrastructure, IAM (Identity and Access Management), and AWS Free Tier setup.",
        "Week 2": "Compute Services (EC2 & Lambda): Launching EC2 instances, SSH access, security groups, and serverless Lambda basics.",
        "Week 3": "Storage Services (S3 & RDS): Creating S3 buckets, hosting static sites, setting up RDS MySQL/PostgreSQL databases.",
        "Week 4": "Deployment & Monitoring: Elastic Beanstalk deployment, CloudWatch monitoring, and AWS billing dashboard."
    },
    "react": {
        "Week 1": "React Fundamentals: JSX, component architecture, functional components, props, and rendering lists.",
        "Week 2": "State Management & Hooks: `useState`, `useEffect`, `useContext`, and handling forms/user inputs.",
        "Week 3": "Routing & API Integration: React Router DOM setup, navigation, and fetching data using `fetch` or `axios`.",
        "Week 4": "Advanced React & CSS: Styling with Tailwind or CSS Modules, performance optimization, and building a project."
    },
    "docker": {
        "Week 1": "Docker Concepts: Containers vs Virtual Machines, Docker architecture, and basic commands (run, pull, ps).",
        "Week 2": "Dockerfiles: Writing dockerfiles, caching layers, building custom images, and Docker Hub registries.",
        "Week 3": "Docker Volumes & Networking: Persistent storage volumes, binding directories, and container network bridges.",
        "Week 4": "Docker Compose: Writing `docker-compose.yml`, multi-container architectures (App + DB), and orchestration basics."
    }
}

DEFAULT_ROADMAP = {
    "Week 1": "Fundamentals: Learn the core syntax, terminology, and foundational concepts of the missing technology.",
    "Week 2": "Hands-on Exercises: Practice building simple, standalone scripts or components using online editors or local setups.",
    "Week 3": "Integration: Learn how to integrate this technology into a larger project (e.g. connecting a database or calling an API).",
    "Week 4": "Mini Project: Build a complete, functional mini-application demonstrating your understanding, and host it on GitHub."
}

def generate_roadmap(missing_skills):
    if not missing_skills:
        return {
            "Week 1": "Congratulations! You have all the required skills for this job. Consider advanced projects.",
            "Week 2": "Build complex architectures: Implement advanced system design patterns.",
            "Week 3": "Optimize Performance: Profile database queries and speed up server response times.",
            "Week 4": "Cloud Scaling: Deploy your project with auto-scaling and setup CI/CD pipelines."
        }
        
    if USE_GEMINI:
        try:
            skills_str = ", ".join(missing_skills)
            prompt = f"""
            You are an expert technical career coach.
            The user wants to apply for a job but is missing the following skills: {skills_str}.
            Generate a personalized 4-week learning roadmap to master these missing skills.
            Provide details for Week 1, Week 2, Week 3, and Week 4.
            Return the response STRICTLY as a JSON object with keys "Week 1", "Week 2", "Week 3", and "Week 4" and brief descriptions (1-2 sentences) as values. Do not wrap in markdown ```json or add text outside of JSON.
            """
            model = genai.GenerativeModel("gemini-1.5-flash")
            response = model.generate_content(prompt)
            # Parse response text as JSON
            cleaned_text = response.text.strip()
            if cleaned_text.startswith("```json"):
                cleaned_text = cleaned_text[7:]
            if cleaned_text.endswith("```"):
                cleaned_text = cleaned_text[:-3]
            cleaned_text = cleaned_text.strip()
            
            return json.loads(cleaned_text)
        except Exception as e:
            print(f"Gemini roadmap generation failed ({e}). Falling back to rule-based.")
            
    # Offline Rule-based fallback
    roadmap = {}
    weeks = ["Week 1", "Week 2", "Week 3", "Week 4"]
    for i, week in enumerate(weeks):
        # Pick a missing skill to focus on
        skill_idx = i % len(missing_skills)
        current_skill = missing_skills[skill_idx].lower()
        
        # Check if we have a specific roadmap template
        found_template = False
        for key in OFFLINE_ROADMAPS:
            if key in current_skill:
                roadmap[week] = OFFLINE_ROADMAPS[key][week]
                found_template = True
                break
                
        if not found_template:
            roadmap[week] = DEFAULT_ROADMAP[week].replace("the missing technology", missing_skills[skill_idx])
            
    return roadmap

def generate_cover_letter(name, email, skills, job_title, company, job_description):
    if USE_GEMINI:
        try:
            prompt = f"""
            Generate a professional and compelling cover letter for:
            Name: {name}
            Email: {email}
            Skills: {', '.join(skills)}
            Target Job Title: {job_title}
            Company: {company}
            Job Description: {job_description}
            
            Keep the letter concise (around 250-300 words), highlighting matching skills and showing enthusiasm for the role.
            Return ONLY the text of the cover letter.
            """
            model = genai.GenerativeModel("gemini-1.5-flash")
            response = model.generate_content(prompt)
            return response.text.strip()
        except Exception as e:
            print(f"Gemini cover letter generation failed ({e}). Falling back to template.")
            
    # Offline fallback
    skills_text = ", ".join(skills[:4])
    cover_letter = f"""Subject: Application for {job_title} - {name}

Dear Hiring Team at {company},

I am writing to express my strong interest in the {job_title} position currently open at your company. As a motivated developer with skills in {skills_text}, I am confident that I can add immediate value to your team.

My technical background includes experience working with core concepts in software development, project building, and collaboration. I have successfully applied my skills to develop responsive systems, design database components, and implement clean code solutions. I am particularly excited about the work {company} is doing, and I would love the opportunity to contribute to your current projects and engineering goals.

Thank you for your time and consideration. I have attached my resume for your review and look forward to the possibility of discussing how my skills and background align with your needs.

Sincerely,

{name}
Email: {email}
"""
    return cover_letter

def generate_interview_questions(skills):
    if not skills:
        skills = ["Java", "SQL", "Git"]
        
    if USE_GEMINI:
        try:
            skills_str = ", ".join(skills)
            prompt = f"""
            You are a technical interviewer. 
            Generate a set of 5 technical interview questions and brief answer hints based on these skills: {skills_str}.
            Return the output STRICTLY as a JSON array of objects, where each object has keys "question" and "hint".
            Do not wrap in markdown ```json or add text outside of JSON.
            """
            model = genai.GenerativeModel("gemini-1.5-flash")
            response = model.generate_content(prompt)
            cleaned_text = response.text.strip()
            if cleaned_text.startswith("```json"):
                cleaned_text = cleaned_text[7:]
            if cleaned_text.endswith("```"):
                cleaned_text = cleaned_text[:-3]
            cleaned_text = cleaned_text.strip()
            return json.loads(cleaned_text)
        except Exception as e:
            print(f"Gemini interview questions failed ({e}). Falling back to template.")
            
    # Offline template fallback
    questions = []
    sample_questions = {
        "java": [
            {"question": "Explain HashMap internals in Java.", "hint": "HashMap works on hashing. It uses put() and get() methods, handles collisions via LinkedList/Balanced Trees, and uses hashCode() and equals() methods."},
            {"question": "Difference between ArrayList and LinkedList.", "hint": "ArrayList uses a dynamic array (better for retrieval). LinkedList uses a doubly-linked list (better for insertions/deletions)."}
        ],
        "spring boot": [
            {"question": "Explain @Autowired annotation.", "hint": "@Autowired tells Spring Boot to perform dependency injection by auto-wiring a collaboration bean into your class."},
            {"question": "What is the difference between Spring and Spring Boot?", "hint": "Spring is an application framework. Spring Boot is an extension of Spring that provides auto-configuration and embeds a Tomcat server for zero setup."}
        ],
        "sql": [
            {"question": "Difference between INNER and LEFT Joins.", "hint": "INNER Join returns records that have matching values in both tables. LEFT Join returns all records from the left table and matched records from the right table."},
            {"question": "What is Database Normalization?", "hint": "Normalization is the process of organizing data in a database to reduce redundancy and improve data integrity (1NF, 2NF, 3NF)."}
        ],
        "git": [
            {"question": "What is the difference between git merge and git rebase?", "hint": "Merge merges branches creating a new commit and preserving history structure. Rebase rewrites commit history by moving your commits onto the tip of the target branch."}
        ],
        "react": [
            {"question": "Explain the virtual DOM in React.", "hint": "React keeps a lightweight representation of the real DOM in memory. When state changes, it updates the virtual DOM, compares it (diffing), and updates only the changed parts of the real DOM."},
            {"question": "What is the difference between props and state?", "hint": "Props are read-only variables passed into a component by its parent. State is a local data storage that is mutable within the component."}
        ]
    }
    
    # Collect matches
    for skill in skills:
        s_lower = skill.lower()
        for key in sample_questions:
            if key in s_lower:
                questions.extend(sample_questions[key])
                
    # Add generic fallbacks if too few questions matched
    generic_questions = [
        {"question": "Explain Object Oriented Programming (OOP) principles.", "hint": "OOP concepts are Inheritance (sharing code), Polymorphism (multiple forms), Encapsulation (hiding data), and Abstraction (hiding complexity)."},
        {"question": "What is a REST API?", "hint": "REST stands for Representational State Transfer. It is an architectural style for designing networked applications, using HTTP methods like GET, POST, PUT, DELETE."},
        {"question": "Explain Big O notation and why it matters.", "hint": "Big O notation measures the time or space complexity of an algorithm relative to the input size, helping compare efficiency."}
    ]
    
    for q in generic_questions:
        if len(questions) < 5:
            questions.append(q)
            
    # Return 5 questions
    return questions[:5]

def generate_resume_suggestions(skills, education, experience, raw_text):
    if USE_GEMINI:
        try:
            prompt = f"""
            You are a professional resume reviewer.
            Review the following resume details and suggest improvements.
            Skills: {', '.join(skills)}
            Education: {education}
            Experience: {experience}
            Raw Text: {raw_text[:2000]}
            
            Return a JSON array of strings containing exactly 5 actionable improvement suggestions (e.g. 'Add measurable achievements', 'Include GitHub links').
            Return ONLY the JSON array, no formatting.
            """
            model = genai.GenerativeModel("gemini-1.5-flash")
            response = model.generate_content(prompt)
            cleaned_text = response.text.strip()
            if cleaned_text.startswith("```json"):
                cleaned_text = cleaned_text[7:]
            if cleaned_text.endswith("```"):
                cleaned_text = cleaned_text[:-3]
            cleaned_text = cleaned_text.strip()
            return json.loads(cleaned_text)
        except Exception as e:
            print(f"Gemini suggestions failed ({e}). Falling back to template.")
            
    # Offline fallback
    suggestions = [
        "Include links to your active GitHub profile and personal portfolio site in the header.",
        "Add quantifiable metrics to your project descriptions (e.g. 'improved page load by 30%', 'reduced query time by 15%').",
        "Add a dedicated 'Certifications' section to display professional credentials (e.g. AWS Cloud Practitioner, Oracle Java Cert).",
        "Tailor your profile summary to mention the specific job roles you are targeting (e.g. Backend Developer).",
        "Ensure all project descriptions follow the STAR method (Situation, Task, Action, Result) to clearly define your impact."
    ]
    
    # Customize based on experience
    if experience.lower() == "fresher":
        suggestions[3] = "Add detail about university internships or academic projects, even if they are small or work-in-progress."
        
    return suggestions

def predict_career_path(skills, experience):
    current_role = "Software Developer"
    if "data" in " ".join(skills).lower():
        current_role = "Data Analyst"
        career_path = ["Data Analyst", "Data Scientist", "Lead ML Engineer", "Director of AI"]
    elif "spring boot" in " ".join(skills).lower() or "java" in " ".join(skills).lower():
        current_role = "Java Developer"
        career_path = ["Java Developer", "Backend Engineer", "Senior Backend Architect", "Solutions Architect"]
    elif "react" in " ".join(skills).lower() or "next.js" in " ".join(skills).lower():
        current_role = "Frontend Developer"
        career_path = ["Frontend Developer", "Full Stack Engineer", "Engineering Manager", "Technical Director"]
    else:
        career_path = ["Software Engineer", "Senior Developer", "Tech Lead", "Chief Technology Officer (CTO)"]
        
    if USE_GEMINI:
        try:
            prompt = f"""
            Predict a 4-step career progression path for a candidate with:
            Skills: {', '.join(skills)}
            Experience: {experience}
            
            Return the output STRICTLY as a JSON array of 4 strings representing successive job titles.
            Example: ["Junior Developer", "Senior Developer", "Architect", "CTO"]
            Do not wrap in markdown ```json or add text outside of JSON.
            """
            model = genai.GenerativeModel("gemini-1.5-flash")
            response = model.generate_content(prompt)
            cleaned_text = response.text.strip()
            if cleaned_text.startswith("```json"):
                cleaned_text = cleaned_text[7:]
            if cleaned_text.endswith("```"):
                cleaned_text = cleaned_text[:-3]
            cleaned_text = cleaned_text.strip()
            return json.loads(cleaned_text)
        except Exception as e:
            print(f"Gemini career path prediction failed ({e}). Falling back to template.")
            
    return career_path

import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

def calculate_tfidf_similarity(resume_text, job_description):
    if not resume_text.strip() or not job_description.strip():
        return 0.0
    try:
        # Initialize TfidfVectorizer
        vectorizer = TfidfVectorizer(stop_words='english')
        
        # Fit and transform the documents
        tfidf_matrix = vectorizer.fit_transform([resume_text, job_description])
        
        # Calculate Cosine Similarity
        similarity = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])
        return float(similarity[0][0])
    except Exception as e:
        print(f"Error calculating TF-IDF similarity: {e}")
        return 0.0

def match_job(resume_skills, resume_text, job_required_skills, job_description):
    # Normalize skill lists to lowercase for comparison
    resume_skills_lower = set(s.lower() for s in resume_skills)
    job_skills_lower = set(s.lower() for s in job_required_skills)
    
    if not job_skills_lower:
        skill_score = 1.0
        matched_skills = []
        missing_skills = []
    else:
        # Calculate intersections
        matched_skills_lower = resume_skills_lower.intersection(job_skills_lower)
        missing_skills_lower = job_skills_lower.difference(resume_skills_lower)
        
        skill_score = len(matched_skills_lower) / len(job_skills_lower)
        
        # Map back to display cases (matching job skills casing where possible)
        matched_skills = []
        missing_skills = []
        
        for job_skill in job_required_skills:
            if job_skill.lower() in matched_skills_lower:
                matched_skills.append(job_skill)
            else:
                missing_skills.append(job_skill)
                
    # Calculate TF-IDF Cosine Similarity for the text content
    text_similarity = calculate_tfidf_similarity(resume_text, job_description)
    
    # Calculate combined match score
    # 70% weight on explicit skills overlap, 30% weight on general semantic text similarity
    combined_score = (0.7 * skill_score) + (0.3 * text_similarity)
    
    # Convert to percentage and round to integer
    match_percentage = int(round(combined_score * 100))
    # Cap between 0 and 100
    match_percentage = max(0, min(100, match_percentage))
    
    return {
        "match_score": match_percentage,
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "skill_overlap_score": int(round(skill_score * 100)),
        "text_similarity_score": int(round(text_similarity * 100))
    }

def recommend_jobs(resume_skills, resume_text, jobs):
    """
    Takes resume details and a list of jobs, matches each job,
    and returns a sorted list of the top 10 recommended jobs.
    """
    recommendations = []
    for job in jobs:
        # Extract job parameters
        job_id = job.get("id")
        job_title = job.get("title", "")
        company = job.get("company", "")
        description = job.get("description", "")
        required_skills = job.get("required_skills", [])
        
        match_result = match_job(
            resume_skills=resume_skills,
            resume_text=resume_text,
            job_required_skills=required_skills,
            job_description=description
        )
        
        # Merge job details with match result
        recommendation = {
            "job_id": job_id,
            "title": job_title,
            "company": company,
            "description": description,
            "salary": job.get("salary", "Not Disclosed"),
            "location": job.get("location", "Remote"),
            "match_score": match_result["match_score"],
            "matched_skills": match_result["matched_skills"],
            "missing_skills": match_result["missing_skills"]
        }
        recommendations.append(recommendation)
        
    # Sort recommendations by match score in descending order
    recommendations.sort(key=lambda x: x["match_score"], reverse=True)
    
    # Return top 10
    return recommendations[:10]

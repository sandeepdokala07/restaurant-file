import os
import shutil
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional

# Import custom modules
from parser import parse_resume_file
from matcher import match_job, recommend_jobs
import ai_generator

app = FastAPI(title="AI-Powered Job Matching Engine API", version="1.0.0")

# Enable CORS for frontend and Spring Boot communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request Models
class MatchJobRequest(BaseModel):
    resume_skills: List[str]
    resume_text: str
    job_required_skills: List[str]
    job_description: str

class JobObject(BaseModel):
    id: Optional[int] = None
    title: str
    company: str
    description: str
    salary: str
    location: str
    required_skills: List[str]

class RecommendJobsRequest(BaseModel):
    resume_skills: List[str]
    resume_text: str
    jobs: List[JobObject]

class RoadmapRequest(BaseModel):
    missing_skills: List[str]

class CareerPathRequest(BaseModel):
    skills: List[str]
    experience: str

class InterviewRequest(BaseModel):
    skills: List[str]

class CoverLetterRequest(BaseModel):
    name: str
    email: str
    skills: List[str]
    job_title: str
    company: str
    job_description: str

class ResumeImprovementRequest(BaseModel):
    skills: List[str]
    education: str
    experience: str
    raw_text: str

@app.get("/")
def read_root():
    return {"message": "AI-Powered Job Matching Engine API is running.", "gemini_enabled": ai_generator.USE_GEMINI}

@app.post("/parse_resume")
async def parse_resume(file: UploadFile = File(...)):
    # Save the file temporarily
    temp_dir = "temp_resumes"
    os.makedirs(temp_dir, exist_ok=True)
    file_path = os.path.join(temp_dir, file.filename)
    
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        # Parse resume details
        parsed_data = parse_resume_file(file_path)
        return parsed_data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to parse resume: {str(e)}")
    finally:
        # Clean up temp file
        if os.path.exists(file_path):
            os.remove(file_path)

@app.post("/match_job")
def match_job_endpoint(request: MatchJobRequest):
    result = match_job(
        resume_skills=request.resume_skills,
        resume_text=request.resume_text,
        job_required_skills=request.job_required_skills,
        job_description=request.job_description
    )
    return result

@app.post("/recommend_jobs")
def recommend_jobs_endpoint(request: RecommendJobsRequest):
    # Convert request jobs to dictionary format
    jobs_list = []
    for job in request.jobs:
        jobs_list.append({
            "id": job.id,
            "title": job.title,
            "company": job.company,
            "description": job.description,
            "salary": job.salary,
            "location": job.location,
            "required_skills": job.required_skills
        })
        
    recommendations = recommend_jobs(
        resume_skills=request.resume_skills,
        resume_text=request.resume_text,
        jobs=jobs_list
    )
    return recommendations

@app.post("/generate_roadmap")
def generate_roadmap_endpoint(request: RoadmapRequest):
    roadmap = ai_generator.generate_roadmap(request.missing_skills)
    return roadmap

@app.post("/predict_career")
def predict_career_endpoint(request: CareerPathRequest):
    path = ai_generator.predict_career_path(request.skills, request.experience)
    return path

@app.post("/generate_interview")
def generate_interview_endpoint(request: InterviewRequest):
    questions = ai_generator.generate_interview_questions(request.skills)
    return questions

@app.post("/generate_cover_letter")
def generate_cover_letter_endpoint(request: CoverLetterRequest):
    letter = ai_generator.generate_cover_letter(
        name=request.name,
        email=request.email,
        skills=request.skills,
        job_title=request.job_title,
        company=request.company,
        job_description=request.job_description
    )
    return {"cover_letter": letter}

@app.post("/suggest_resume_improvements")
def suggest_resume_improvements_endpoint(request: ResumeImprovementRequest):
    suggestions = ai_generator.generate_resume_suggestions(
        skills=request.skills,
        education=request.education,
        experience=request.experience,
        raw_text=request.raw_text
    )
    return {"suggestions": suggestions}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)

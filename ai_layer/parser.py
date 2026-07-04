import re
import os
from pypdf import PdfReader
from docx import Document

# Dictionary of technical skills to extract
SKILL_DICTIONARY = {
    # Programming Languages
    "java", "python", "javascript", "typescript", "c++", "c#", "ruby", "go", "rust", "swift", 
    "kotlin", "php", "sql", "html", "css", "r", "scala", "shell scripting", "bash", "matlab",
    
    # Backend Frameworks
    "spring boot", "spring framework", "django", "flask", "fastapi", "express.js", "express", 
    "node.js", "node", "asp.net", "laravel", "ruby on rails", "hibernate", "microservices",
    
    # Frontend Frameworks
    "react", "react.js", "angular", "vue.js", "vue", "next.js", "svelte", "bootstrap", 
    "jquery", "tailwind css", "tailwind",
    
    # Databases
    "postgresql", "postgres", "mysql", "mongodb", "redis", "sqlite", "oracle", "sql server", 
    "cassandra", "mariadb", "dynamodb",
    
    # Cloud & DevOps
    "aws", "amazon web services", "gcp", "google cloud", "azure", "docker", "kubernetes", 
    "jenkins", "git", "github", "gitlab", "ci/cd", "terraform", "ansible", "maven", "gradle",
    
    # ML/AI & Data Science
    "machine learning", "deep learning", "nlp", "natural language processing", "scikit-learn", 
    "tensorflow", "pytorch", "pandas", "numpy", "opencv", "data structures", "algorithms", 
    "dsa", "computer vision", "tableau", "power bi",
    
    # Other concepts
    "rest api", "restful apis", "graphql", "oops", "object oriented programming", "system design",
    "agile", "scrum", "junit", "unit testing"
}

def extract_text_from_pdf(pdf_path):
    try:
        reader = PdfReader(pdf_path)
        text = ""
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"
        return text
    except Exception as e:
        print(f"Error reading PDF {pdf_path}: {e}")
        return ""

def extract_text_from_docx(docx_path):
    try:
        doc = Document(docx_path)
        text = []
        for para in doc.paragraphs:
            text.append(para.text)
        for table in doc.tables:
            for row in table.rows:
                for cell in row.cells:
                    text.append(cell.text)
        return "\n".join(text)
    except Exception as e:
        print(f"Error reading DOCX {docx_path}: {e}")
        return ""

def extract_text(file_path):
    _, ext = os.path.splitext(file_path.lower())
    if ext == ".pdf":
        return extract_text_from_pdf(file_path)
    elif ext == ".docx":
        return extract_text_from_docx(file_path)
    else:
        # Try reading as text
        try:
            with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                return f.read()
        except:
            return ""

def clean_text(text):
    # Standard cleaning: remove multiple spaces, normalize newlines
    text = re.sub(r'\s+', ' ', text)
    return text.strip()

def extract_email(text):
    email_pattern = r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}'
    match = re.search(email_pattern, text)
    return match.group(0) if match else ""

def extract_phone(text):
    # Matches patterns like +91 9999999999, 99999-99999, (123) 456-7890 etc.
    phone_pattern = r'(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}|\+?\d{10,12}'
    match = re.search(phone_pattern, text)
    return match.group(0) if match else ""

def extract_name(text, email=""):
    # Usually the name is at the top of the resume. 
    # Let's split text by newline and clean.
    lines = [line.strip() for line in text.split('\n') if line.strip()]
    if not lines:
        return "Candidate"
    
    # We filter out common headers and contact info
    for line in lines[:5]:
        # If line contains email or numbers or is very long, it's probably not the name
        if "@" in line or "resume" in line.lower() or "curriculum" in line.lower():
            continue
        # Name should typically be 2-3 words, mostly letters
        words = line.split()
        if 1 <= len(words) <= 4 and all(w[0].isupper() or w.lower() in ['de', 'van', 'der', 'di'] for w in words if w.isalpha()):
            # Confirm it's mostly alphabetical
            clean_line = ''.join(c for c in line if c.isalpha() or c.isspace())
            if len(clean_line.split()) >= 1:
                return clean_line.strip()
                
    # Fallback: extract name from email prefix if possible
    if email:
        prefix = email.split('@')[0]
        # Clean prefix like sandeep.kumar12 -> Sandeep Kumar
        parts = re.split(r'[-._0-9]', prefix)
        name = " ".join([p.capitalize() for p in parts if p])
        if name:
            return name
            
    return "Candidate"

def extract_skills(text):
    # Case-insensitive word boundary search for skills
    found_skills = set()
    cleaned = text.lower()
    
    # Use word boundary boundaries or specific check for C++, C#, .NET, etc.
    for skill in SKILL_DICTIONARY:
        # Special escape for regex meta-characters in skills (like c++, c#)
        escaped_skill = re.escape(skill)
        # Handle word boundary: C++ doesn't end with word character, so \b doesn't match at the end
        if skill in ["c++", "c#", ".net", "node.js", "express.js", "vue.js", "react.js", "next.js", "svelte"]:
            pattern = r'(?:^|[\s,;:\(\)])' + escaped_skill + r'(?:$|[\s,;:\(\)])'
        else:
            pattern = r'\b' + escaped_skill + r'\b'
            
        if re.search(pattern, cleaned):
            # Normalize skills name display
            display_name = skill
            if skill == "c++": display_name = "C++"
            elif skill == "c#": display_name = "C#"
            elif skill == "java": display_name = "Java"
            elif skill == "python": display_name = "Python"
            elif skill == "sql": display_name = "SQL"
            elif skill == "aws": display_name = "AWS"
            elif skill == "gcp": display_name = "GCP"
            elif skill == "git": display_name = "Git"
            elif skill == "github": display_name = "GitHub"
            elif skill == "spring boot": display_name = "Spring Boot"
            elif skill == "react": display_name = "React"
            elif skill == "node.js": display_name = "Node.js"
            elif skill == "rest api": display_name = "REST API"
            elif skill == "oops": display_name = "OOPs"
            elif skill == "dsa": display_name = "DSA"
            elif skill == "html": display_name = "HTML"
            elif skill == "css": display_name = "CSS"
            elif skill == "ci/cd": display_name = "CI/CD"
            else:
                display_name = " ".join([w.capitalize() for w in skill.split()])
            
            found_skills.add(display_name)
            
    return sorted(list(found_skills))

def extract_education(text):
    education_keywords = [
        "b.tech", "m.tech", "btech", "mtech", "b.e", "m.e", "b.sc", "m.sc", "bca", "mca", "mba",
        "bachelor", "master", "ph.d", "doctorate", "degree", "diploma", "secondary school", "high school"
    ]
    
    lines = text.split('\n')
    found_edu = []
    
    # We look for lines containing education keywords
    for line in lines:
        cleaned_line = line.strip()
        lower_line = cleaned_line.lower()
        for kw in education_keywords:
            if re.search(r'\b' + re.escape(kw) + r'\b', lower_line):
                # Save the line or segment
                if len(cleaned_line) < 100:
                    found_edu.append(cleaned_line)
                    break
                    
    # Clean up and combine found education
    if found_edu:
        # Join unique lines
        seen = set()
        result = []
        for x in found_edu:
            if x.lower() not in seen:
                seen.add(x.lower())
                result.append(x)
        return ", ".join(result[:3]) # Limit to top 3 details
        
    return "Not Specified"

def extract_experience(text):
    # Check for Fresher keywords first
    fresher_keywords = ["fresher", "no experience", "entry level", "student", "seeking internship"]
    lower_text = text.lower()
    for kw in fresher_keywords:
        if kw in lower_text[:1500]: # Look near the top/summary
            # Wait, verify they don't list a job with years of experience
            if "years of experience" not in lower_text:
                return "Fresher"
                
    # Search for patterns indicating experience length
    exp_patterns = [
        r'(\d+)\+?\s*years?\s+(?:of\s+)?experience',
        r'(\d+)\+?\s*yrs?\s+(?:of\s+)?experience',
        r'experience\s*:\s*(\d+)\+?\s*years?'
    ]
    
    for pattern in exp_patterns:
        match = re.search(pattern, lower_text)
        if match:
            return f"{match.group(1)}+ Years Experience"
            
    # Check for titles indicating internships
    if "intern" in lower_text or "internship" in lower_text:
        return "Internship Experience"
        
    return "Fresher"

def extract_projects(text):
    # Look for a project section and extract bullet points
    lines = text.split('\n')
    project_keywords = ["project", "academic projects", "key projects", "personal projects"]
    is_project_section = False
    extracted_projects = []
    
    for line in lines:
        cleaned_line = line.strip()
        if not cleaned_line:
            continue
        
        # Check if line indicates start of project section
        if any(kw in cleaned_line.lower() for kw in project_keywords) and len(cleaned_line) < 25:
            is_project_section = True
            continue
            
        # Check if line indicates start of another section
        if is_project_section and any(sec in cleaned_line.lower() for sec in ["experience", "education", "skills", "certifications", "achievements"]) and len(cleaned_line) < 20:
            is_project_section = False
            
        if is_project_section:
            # Look for bullet points or project titles
            if cleaned_line.startswith(('-', '*', '•')) or (len(cleaned_line) > 15 and cleaned_line[0].isupper()):
                if len(cleaned_line) < 150: # exclude giant paragraphs
                    extracted_projects.append(cleaned_line.lstrip('-*• ').strip())
                    if len(extracted_projects) >= 5: # limit to top 5 projects
                        break
                        
    return extracted_projects if extracted_projects else ["Not Specified"]

def parse_resume_file(file_path):
    raw_text = extract_text(file_path)
    if not raw_text.strip():
        return {
            "name": "Candidate",
            "email": "",
            "phone": "",
            "skills": [],
            "education": "Not Specified",
            "experience": "Fresher",
            "projects": [],
            "raw_text": ""
        }
        
    email = extract_email(raw_text)
    phone = extract_phone(raw_text)
    name = extract_name(raw_text, email)
    skills = extract_skills(raw_text)
    education = extract_education(raw_text)
    experience = extract_experience(raw_text)
    projects = extract_projects(raw_text)
    
    return {
        "name": name,
        "email": email,
        "phone": phone,
        "skills": skills,
        "education": education,
        "experience": experience,
        "projects": projects,
        "raw_text": raw_text
    }

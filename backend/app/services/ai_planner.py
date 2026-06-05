import json
from openai import AsyncOpenAI
from datetime import date
from pydantic import BaseModel
from typing import List

# Автоматически подхватит OPENAI_API_KEY из файла .env
client = AsyncOpenAI()

class PlanSession(BaseModel):
    date: str
    phase: str
    title: str
    description: str
    duration_minutes: int

class StudyPlanResponse(BaseModel):
    plan: List[PlanSession]

async def generate_study_plan(
    topic: str, 
    goal: str, 
    start_date: date, 
    end_date: date, 
    minutes_per_day: int
) -> dict:
    
    days_total = (end_date - start_date).days + 1
    
    system_prompt = """
    You are an expert academic planner and learning strategist.
    Your task is to break down a study topic into a day-by-day actionable plan.
    Use proven learning frameworks (e.g., active recall, spaced repetition).
    Phases should progress logically, for example: 'Understand' -> 'Practice' -> 'Review'.
    
    You MUST respond with valid JSON strictly matching this structure:
    {
      "plan": [
        {
          "date": "YYYY-MM-DD",
          "phase": "Understand | Practice | Review",
          "title": "Short title of the session",
          "description": "Actionable instructions for what to do in this session without using external notes",
          "duration_minutes": Integer
        }
      ]
    }
    """
    
    user_prompt = f"""
    Topic: {topic}
    Goal: {goal}
    Timeline: {start_date} to {end_date} ({days_total} days)
    Time commitment: {minutes_per_day} minutes per day.
    
    Generate the JSON study plan.
    """

    response = await client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ],
        response_format={"type": "json_object"},
        temperature=0.7
    )

    raw_content = response.choices[0].message.content
    return json.loads(raw_content)
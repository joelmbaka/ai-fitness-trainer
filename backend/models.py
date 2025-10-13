from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime, date

class Exercise(BaseModel):
    name: str = Field(description="Exercise name")
    sets: int = Field(description="Number of sets")
    reps: str = Field(description="Repetitions (e.g., '8-12', '10', '30 seconds')")
    weight: Optional[str] = Field(None, description="Weight recommendation (e.g., 'bodyweight', '15-20 lbs')")
    rest_seconds: int = Field(description="Rest time between sets in seconds")
    instructions: str = Field(description="Form cues and exercise instructions")
    equipment: List[str] = Field(default=[], description="Required equipment")
    muscle_groups: List[str] = Field(description="Primary muscle groups targeted")
    difficulty: str = Field(description="beginner, intermediate, or advanced")

class WorkoutDay(BaseModel):
    day_number: int = Field(description="Day number in the plan (1, 2, 3, etc.)")
    workout_type: str = Field(description="Type of workout (strength, cardio, flexibility, rest)")
    estimated_duration: int = Field(description="Estimated workout duration in minutes")
    date: Optional[str] = Field(default=None, description="Calendar date for this day (YYYY-MM-DD)")
    exercises: List[Exercise] = Field(description="List of exercises for this day")
    warm_up: List[str] = Field(description="Warm-up routine")
    cool_down: List[str] = Field(description="Cool-down routine")
    notes: Optional[str] = Field(None, description="Additional notes for the day")

class WeekPlan(BaseModel):
    week_number: int = Field(description="Week number in the program")
    focus: str = Field(description="Week's focus (e.g., 'Foundation Building', 'Strength Development')")
    workout_days: List[WorkoutDay] = Field(description="Days in this week")
    weekly_notes: Optional[str] = Field(None, description="Notes for the entire week")

class WorkoutPlan(BaseModel):
    plan_id: str = Field(description="Unique identifier for this plan")
    user_goal: str = Field(description="User's primary fitness goal")
    plan_duration_weeks: int = Field(description="Total duration of the plan in weeks")
    start_date: str = Field(description="When the plan should start (YYYY-MM-DD)")
    difficulty_level: str = Field(description="Overall difficulty: beginner, intermediate, advanced")
    equipment_required: List[str] = Field(description="All equipment needed for this plan")
    weeks: List[WeekPlan] = Field(description="Weekly breakdown of the plan")
    progression_notes: str = Field(description="How to progress through the plan")
    nutrition_tips: List[str] = Field(description="General nutrition recommendations")
    recovery_tips: List[str] = Field(description="Recovery and rest recommendations")
    estimated_results: str = Field(description="What the user can expect to achieve")

class UserPreferences(BaseModel):
    # From onboarding data
    primary_objective: str
    target_time_frame: str
    training_age: str
    available_training_days: str
    session_duration_constraints: str
    preferred_time_of_day: str
    training_environment: str
    equipment_list: List[str]
    liked_movements: List[str]
    disliked_movements: List[str]
    preferred_training_style: str
    injuries: List[str]
    chronic_conditions: List[str]
    movement_limitations: List[str]
    
class GenerateWorkoutPlanRequest(BaseModel):
    user_preferences: UserPreferences
    start_date: str = Field(description="When to start the plan (YYYY-MM-DD)")
    client_timezone: Optional[str] = Field(default=None, description="Client IANA timezone, e.g., 'America/Los_Angeles'")
    client_local_date: Optional[str] = Field(default=None, description="Client's local calendar date at request time (YYYY-MM-DD)")

class GenerateWorkoutPlanResponse(BaseModel):
    success: bool
    workout_plan: Optional[WorkoutPlan] = None
    error_message: Optional[str] = None

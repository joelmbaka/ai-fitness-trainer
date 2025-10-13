
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
from models import GenerateWorkoutPlanRequest, GenerateWorkoutPlanResponse, WorkoutPlan, UserPreferences
from crews.exercise_planner import exercise_planner_crew
import json
from datetime import datetime, date, timedelta

app = FastAPI(title="AI Fitness Trainer API", version="1.0.0")

# Enable CORS for React Native app
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your app's origin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/", tags=["Health"])
async def root():
    """Root endpoint used as a basic health-check."""
    return {"message": "AI Fitness Trainer API is running!"}

@app.post("/generate-workout-plan", response_model=GenerateWorkoutPlanResponse, tags=["Workout Planning"])
async def generate_workout_plan(request: GenerateWorkoutPlanRequest):
    """Generate a personalized workout plan using CrewAI with structured output."""
    try:
        # Convert user preferences to a formatted string for the AI
        user_prefs_str = format_user_preferences_for_ai(request.user_preferences)
        
        # Call CrewAI to generate structured workout plan
        crew_result = exercise_planner_crew.kickoff(inputs={
            "user_preferences": user_prefs_str,
            "start_date": request.start_date,
            "client_timezone": request.client_timezone or "UTC",
            "client_local_date": request.client_local_date or request.start_date,
        })
        
        # Access the structured Pydantic output
        if hasattr(crew_result, 'pydantic') and crew_result.pydantic:
            # CrewAI returned structured output
            workout_plan = crew_result.pydantic
        else:
            # Fallback: try to access the raw output and parse it
            # This shouldn't happen with output_pydantic, but good to have as backup
            raise ValueError("CrewAI did not return structured output")
        
        # Ensure start_date and backfill any missing per-day dates
        start_date_dt = datetime.strptime(request.start_date, "%Y-%m-%d").date()
        try:
            workout_plan.start_date = request.start_date  # Keep as string
        except Exception:
            pass

        # Backfill sequential dates across all weeks/days if missing
        current_date = start_date_dt
        for week in workout_plan.weeks:
            for day in week.workout_days:
                if getattr(day, "date", None) is None:
                    try:
                        day.date = current_date.strftime("%Y-%m-%d")  # Convert to string
                    except Exception:
                        pass
                # advance by one day regardless
                current_date = current_date + timedelta(days=1)

        return GenerateWorkoutPlanResponse(
            success=True,
            workout_plan=workout_plan
        )
    
    except Exception as e:
        # Fallback to mock data if AI fails
        print(f"AI generation failed: {str(e)}, falling back to mock data")
        mock_workout_plan = create_mock_workout_plan(request.user_preferences, request.start_date)
        
        return GenerateWorkoutPlanResponse(
            success=True,
            workout_plan=mock_workout_plan
        )

def format_user_preferences_for_ai(prefs: UserPreferences) -> str:
    """Format user preferences into a comprehensive string for AI processing."""
    return f"""
USER FITNESS PROFILE:

PRIMARY GOAL: {prefs.primary_objective}
TIMELINE: {prefs.target_time_frame}
EXPERIENCE LEVEL: {prefs.training_age}

SCHEDULE & AVAILABILITY:
- Available training days: {prefs.available_training_days}
- Session duration: {prefs.session_duration_constraints}
- Preferred time: {prefs.preferred_time_of_day}

EQUIPMENT & ENVIRONMENT:
- Training location: {prefs.training_environment}
- Available equipment: {', '.join(prefs.equipment_list) if prefs.equipment_list else 'None (bodyweight only)'}

EXERCISE PREFERENCES:
- Preferred training style: {prefs.preferred_training_style}
- Liked movements: {', '.join(prefs.liked_movements) if prefs.liked_movements else 'None specified'}
- Disliked movements: {', '.join(prefs.disliked_movements) if prefs.disliked_movements else 'None specified'}

HEALTH CONSIDERATIONS:
- Injuries: {', '.join(prefs.injuries) if prefs.injuries else 'None reported'}
- Chronic conditions: {', '.join(prefs.chronic_conditions) if prefs.chronic_conditions else 'None reported'}
- Movement limitations: {', '.join(prefs.movement_limitations) if prefs.movement_limitations else 'None reported'}

ADDITIONAL CONTEXT:
Create a workout plan that is progressive, safe, and tailored to achieve the user's {prefs.primary_objective} goal within their {prefs.target_time_frame} timeframe.
"""

def create_mock_workout_plan(preferences: UserPreferences, start_date: str) -> WorkoutPlan:
    """Create a mock workout plan - replace with AI generation."""
    # This is a placeholder that creates a realistic workout plan structure
    # Replace this entire function with your AI model call
    
    from models import WorkoutPlan, WeekPlan, WorkoutDay, Exercise
    
    # Sample exercises based on user preferences
    exercises = [
        Exercise(
            name="Push-ups",
            sets=3,
            reps="8-12",
            rest_seconds=60,
            instructions="Keep core tight, full range of motion",
            equipment=["none"],
            muscle_groups=["chest", "shoulders", "triceps"],
            difficulty=preferences.training_age
        ),
        Exercise(
            name="Bodyweight Squats",
            sets=3,
            reps="12-15",
            rest_seconds=60,
            instructions="Go down until thighs parallel to floor",
            equipment=["none"],
            muscle_groups=["quadriceps", "glutes", "hamstrings"],
            difficulty=preferences.training_age
        )
    ]
    
    workout_day = WorkoutDay(
        day_number=1,
        workout_type="strength",
        estimated_duration=30,
        date=start_date,
        exercises=exercises,
        warm_up=["5 minutes light cardio", "Dynamic stretching"],
        cool_down=["5 minutes stretching", "Deep breathing"],
        notes=f"Tailored for {preferences.primary_objective}"
    )
    
    week_plan = WeekPlan(
        week_number=1,
        focus="Foundation Building",
        workout_days=[workout_day],
        weekly_notes="Focus on form and consistency"
    )
    
    return WorkoutPlan(
        plan_id="plan_001",
        user_goal=preferences.primary_objective,
        plan_duration_weeks=4,
        start_date=start_date,
        difficulty_level=preferences.training_age,
        equipment_required=preferences.equipment_list,
        weeks=[week_plan],
        progression_notes="Increase intensity by 10% each week",
        nutrition_tips=["Stay hydrated", "Eat protein within 30 minutes post-workout"],
        recovery_tips=["Get 7-9 hours of sleep", "Listen to your body"],
        estimated_results="Improved strength and endurance within 4 weeks"
    )


def main() -> None:
    """Run the FastAPI application using 
uvicorn main:app --reload --host 0.0.0.0 --port 8081
    """
    uvicorn.run("main:app", host="0.0.0.0", port=8081, reload=True)

if __name__ == "__main__":
    main()

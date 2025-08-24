from crewai import Agent, Task, Crew, Process
from llms import llama_70b, llama_scout, llama_maverick
from models import WorkoutPlan, UserPreferences

fitness_coach = Agent(
    role="Expert Fitness Coach & Personal Trainer",
    goal="Generate comprehensive, personalized workout plans based on scientific training principles and user-specific requirements.",
    backstory="""You are a certified personal trainer with 15+ years of experience in designing effective exercise programs. 
    You have expertise in strength training, cardiovascular conditioning, injury prevention, and progressive overload principles.
    You understand how to adapt workouts for different fitness levels, equipment limitations, and personal goals.
    You always prioritize safety and proper form while creating challenging and engaging workout routines.""",
    llm=llama_70b,
    function_calling_llm=llama_maverick,
    verbose=True,
    allow_delegation=False,
)

plan_workout_task = Task(
    description="""Create a comprehensive, personalized workout plan based on the user's specific preferences and requirements.
    
    User Preferences: {user_preferences}
    Start Date: {start_date}
    
    Requirements:
    1. Generate a complete workout plan with appropriate duration based on user's goals
    2. Include detailed exercises with proper form instructions
    3. Adapt to user's available equipment and training environment
    4. Consider any injuries or limitations mentioned
    5. Structure the plan with appropriate progression over time
    6. Include warm-up and cool-down routines for each workout day
    7. Provide nutrition and recovery guidance
    8. Set realistic expectations for results
    
    Ensure the plan is:
    - Scientifically sound with proper progression
    - Safe and appropriate for the user's fitness level
    - Engaging and sustainable for long-term adherence
    - Adaptable to the user's schedule and preferences""",
    
    expected_output="""A complete WorkoutPlan object with:
    - Structured weekly plans with specific workout days
    - Detailed exercises with sets, reps, rest periods, and form instructions
    - Appropriate equipment requirements and muscle group targeting
    - Progressive difficulty scaling across weeks
    - Comprehensive warm-up and cool-down routines
    - Nutrition and recovery recommendations
    - Realistic timeline and expected results""",
    
    agent=fitness_coach,
    output_pydantic=WorkoutPlan,  # This ensures structured output matching our Pydantic model
)

exercise_planner_crew = Crew(
    agents=[fitness_coach],
    tasks=[plan_workout_task],
    verbose=True,
    process=Process.sequential,
)

def main():
    """Entry point for running this script as a standalone module."""
    # Example user preferences for testing
    test_user_prefs = """
USER FITNESS PROFILE:

PRIMARY GOAL: muscle_gain
TIMELINE: 3-6_months
EXPERIENCE LEVEL: intermediate

SCHEDULE & AVAILABILITY:
- Available training days: 4-5 days per week
- Session duration: 45-60 minutes
- Preferred time: evening

EQUIPMENT & ENVIRONMENT:
- Training location: gym
- Available equipment: dumbbells, barbells, pull-up bar, resistance bands

EXERCISE PREFERENCES:
- Preferred training style: strength splits
- Liked movements: deadlifts, squats, pull-ups
- Disliked movements: burpees

HEALTH CONSIDERATIONS:
- Injuries: None reported
- Chronic conditions: None reported
- Movement limitations: None reported

ADDITIONAL CONTEXT:
Create a workout plan that is progressive, safe, and tailored to achieve muscle gain within a 3-6 month timeframe.
"""
    
    try:
    result = exercise_planner_crew.kickoff(inputs={
            "user_preferences": test_user_prefs,
            "start_date": "2024-12-05"
        })
        
        # Access the structured output
        if hasattr(result, 'pydantic') and result.pydantic:
            workout_plan = result.pydantic
            print("✅ Structured workout plan generated successfully!")
            print(f"Plan ID: {workout_plan.plan_id}")
            print(f"Goal: {workout_plan.user_goal}")
            print(f"Duration: {workout_plan.plan_duration_weeks} weeks")
            print(f"Number of weekly plans: {len(workout_plan.weeks)}")
        else:
            print("❌ No structured output received")
            print("Raw output:", result)
            
    except Exception as e:
        print(f"❌ Error: {str(e)}")


if __name__ == "__main__":
    main()

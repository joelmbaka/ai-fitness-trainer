from crewai import Agent, Task, Crew, Process
from llms import llama_70b, llama_scout, llama_maverick, deepseekV3, deepseekR1
from models import WorkoutPlan, UserPreferences

# Agent 1: Fitness Analyst - Analyzes user requirements and creates workout strategy
fitness_analyst = Agent(
    role="Expert Fitness Analyst & Assessment Specialist",
    goal="Analyze user preferences, fitness level, and constraints to create a comprehensive workout strategy and recommendations.",
    backstory="""You are a certified fitness assessor with expertise in analyzing client needs and creating strategic workout frameworks. 
    You excel at evaluating fitness levels, equipment limitations, injury considerations, and personal goals to develop optimal training strategies.
    Your analysis forms the foundation for effective workout design.""",
    llm=llama_scout,
    verbose=False,
    allow_delegation=False,
)

# Agent 2: Workout Designer - Creates detailed workout plans based on analyst recommendations
workout_designer = Agent(
    role="Expert Workout Designer & Program Architect",
    goal="Create detailed, structured workout plans with specific exercises, progressions, and scheduling based on fitness analysis.",
    backstory="""You are a master workout programmer with 15+ years of experience in designing detailed exercise programs.
    You specialize in translating fitness strategies into actionable workout plans with precise exercise selection, 
    sets, reps, and progressive overload schemes. You excel at creating engaging, safe, and effective workout structures.""",
    llm=llama_scout,
    verbose=False,
    allow_delegation=False,
)

# Task 1: Analyze user requirements and create workout strategy
analyze_user_requirements_task = Task(
    description="""Analyze user preferences and requirements to create a comprehensive workout strategy.
    
    User Preferences: {user_preferences}
    Start Date: {start_date}
    Client Timezone: {client_timezone}
    Client Local Date: {client_local_date}
    
    Requirements:
    1. Assess user's fitness level and experience
    2. Analyze available equipment and training environment
    3. Identify any injuries, limitations, or special considerations
    4. Determine optimal workout frequency and duration
    5. Establish appropriate goal timeline and expectations
    6. Recommend workout types and training split
    7. Suggest progression strategy and intensity levels
    8. Consider user's schedule and time constraints
    
    Provide comprehensive analysis and strategic recommendations that will guide the workout plan design.""",
    
    expected_output="""A detailed analysis report including:
    - User fitness assessment and recommendations
    - Equipment and environment considerations
    - Suggested workout structure (frequency, duration, types)
    - Progression strategy and intensity guidelines
    - Timeline and realistic expectations
    - Any special considerations or modifications needed
    - Strategic recommendations for the workout designer""",
    
    agent=fitness_analyst,
)

# Task 2: Create detailed workout plan based on analysis
create_workout_plan_task = Task(
    description="""Create a comprehensive, detailed workout plan based on the fitness analyst's recommendations and user requirements.
    
    User Preferences: {user_preferences}
    Start Date: {start_date}
    Client Timezone: {client_timezone}
    Client Local Date: {client_local_date}
    Analyst Recommendations: Use the previous task's analysis and recommendations as your foundation.
    
    Requirements:
    1. Generate a complete workout plan with appropriate duration based on analyst recommendations
    2. Include detailed exercises with proper form instructions
    3. Adapt to equipment and environment constraints identified in analysis
    4. Structure the plan with appropriate progression over time
    5. Include warm-up and cool-down routines for each workout day
    6. Provide nutrition and recovery guidance
    7. Set realistic expectations for results based on analyst assessment
    8. Scheduling & Calendar: For every WorkoutDay, compute and include the exact ISO calendar date (YYYY-MM-DD) in the "date" field. 
       - Use the provided Start Date as the beginning of Week 1, Day 1.
       - Dates must increase sequentially across days and weeks (include rest days if present).
       - If timezone affects day boundaries, assume the Client Timezone when computing dates.
    
    Ensure the plan follows analyst recommendations and is:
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
    - Realistic timeline and expected results
    - Each WorkoutDay includes: date (YYYY-MM-DD), day_number, workout_type, estimated_duration, warm_up, cool_down, notes (optional), and exercises[]
    """,
    
    agent=workout_designer,
    output_pydantic=WorkoutPlan,  # This ensures structured output matching our Pydantic model
)

exercise_planner_crew = Crew(
    agents=[fitness_analyst, workout_designer],
    tasks=[analyze_user_requirements_task, create_workout_plan_task],
    verbose=True,
    process=Process.sequential,
)
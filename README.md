# AI Fitness Trainer

A mobile application that provides personalized workout plans using AI technology.

## Key Features
- AI-generated workout recommendations
- Exercise demonstration videos
- Progress tracking
- Personalized coaching

## Tech Stack
### Frontend
- React Native v0.79.5 with Expo v53.0.20
- State management: Redux Toolkit
- Navigation: Expo Router
- Styling: NativeWind (TailwindCSS)
- Database: Firebase + AsyncStorage

### Backend
- FastAPI
- CrewAI for AI agents
- Python 3.12+

## Setup Instructions
1. Install dependencies: `npm install`
2. Start development server: `npm start`
3. For backend: `cd backend && pip install -e . && uvicorn main:app --reload`

## Project Structure
- `app/`: React Native frontend
- `backend/`: FastAPI server with AI logic
- `assets/`: Media files (images/videos)
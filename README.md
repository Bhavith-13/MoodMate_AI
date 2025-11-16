# MoodMate AI - AI-powered Emotional Wellbeing Companion

MoodMate AI is a web application designed to help users track their emotions, maintain a mood journal, and receive supportive AI-driven responses to improve emotional wellbeing.

## Features

- **Chat with AI companion**: Empathetic responses powered by Gemini AI.
- **Emotion detection**: Uses a machine learning model to detect the user's emotion from text.
- **Mood journal**: Users can log daily entries with mood and score.
- **Mood trend visualization**: Graphical representation of mood trends over time.
- **Secure storage**: All chats and journal entries stored in a local SQLite database.

## Tech Stack

- **Frontend**:\
React (component-based UI).\
Recharts (charts for mood trends)\
Tailwind CSS (styling)

- **Backend**:\
Flask (Python web framework)\
SQLite (lightweight file DB)\
transformers (HuggingFace pipeline for emotion detection)\
python-dotenv for local env vars\
For ChatBot (model: gemini-2.5-pro api)\
For Emotion Detection(model:j-hartmann/emotion-english-distilroberta-base)

## Setup Backend
### 1. Navigate to the backend folder:
    cd backend
### 2. Create and activate a virtual environment:
    python -m venv venv
    source venv/bin/activate   # Linux/macOS
    venv\Scripts\activate      # Windows
### 3. Install dependencies:
    pip install -r requirements.txt
### Add your .env file with the Gemini API key:  
    GEMINI_API_KEY=your_api_key_here
### Run the Flask server:
    python app.py

## Setup Frontend
### 1. Navigate to the frontend folder:
    cd frontend
### 2. Install dependencies:
    npm install
### Start the development server:
    npm start

## Usage
- Open the frontend in a browser.
- Start a new chat session with the AI companion.
- Add journal entries to track your mood.
- View the mood trend chart to see patterns over time.



https://github.com/user-attachments/assets/d5259847-840f-4299-a71c-d31b1d5387a0


https://github.com/user-attachments/assets/881cc1ad-5e17-4b06-a65d-a0d44b02dd15



   




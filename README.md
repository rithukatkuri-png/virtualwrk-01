# Quick Note Application

A simple full-stack single-page application built with vanilla HTML/CSS/JavaScript and a Python Flask backend.

## Project Structure

```
quick-note-app/
├── backend/
│   ├── app.py
│   └── requirements.txt
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
└── README.md
```

## Features

- Write notes in a textarea
- Save notes to MongoDB
- View all saved notes on the same page
- Automatically load saved notes when the page opens
- Responsive modern UI
- Success and error notifications
- Clean card-based design

## Backend Setup

1. Install Python packages:

```powershell
cd backend
python -m pip install -r requirements.txt
```

2. Start local MongoDB.

3. Run the Flask server:

```powershell
python app.py
```

The backend will be available at `http://localhost:5000`.

## Frontend Setup

1. Open `frontend/index.html` in your browser.

2. Make sure the backend is running.

3. Write a note and click **Save Note**.

## API Endpoints

### GET /notes
Retrieve all saved notes.

### POST /notes
Save a note.

Request body:

```json
{
  "content": "My first note"
}
```

## MongoDB Configuration

- Database name: `quicknotesdb`
- Collection name: `notes`
- Document structure:

```json
{
  "_id": "ObjectId",
  "content": "This is my note",
  "createdAt": "2026-06-24T12:00:00"
}
```

## Notes

- The frontend uses Fetch API to communicate with Flask.
- Empty notes are validated on the client and server.
- All responses are returned as JSON.

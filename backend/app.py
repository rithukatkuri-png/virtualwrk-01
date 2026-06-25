from datetime import datetime
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from pymongo import MongoClient
from bson.objectid import ObjectId
from bson.errors import InvalidId
import os

frontend_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend"))
app = Flask(__name__, static_folder=frontend_path, static_url_path="")
CORS(app)

# MongoDB client configuration for local MongoDB
client = MongoClient("mongodb://localhost:27017/")
db = client["quicknotesdb"]
notes_collection = db["notes"]


@app.route("/")
def serve_frontend():
    return send_from_directory(frontend_path, "index.html")


@app.route("/notes", methods=["GET"])
def get_notes():
    try:
        notes_cursor = notes_collection.find().sort("createdAt", -1)
        notes = []
        for note in notes_cursor:
            notes.append({
                "_id": str(note.get("_id")),
                "content": note.get("content", ""),
                "createdAt": note.get("createdAt")
            })
        return jsonify(notes), 200
    except Exception as err:
        return jsonify({"error": "Could not fetch notes", "details": str(err)}), 500


@app.route("/notes", methods=["POST"])
def create_note():
    try:
        data = request.get_json(force=True)
        content = data.get("content", "").strip()

        if not content:
            return jsonify({"error": "Note content cannot be empty"}), 400

        note_document = {
            "content": content,
            "createdAt": datetime.utcnow().isoformat()
        }
        result = notes_collection.insert_one(note_document)

        if not result.acknowledged:
            raise RuntimeError("Insert not acknowledged")

        return jsonify({"message": "Note saved successfully"}), 201
    except Exception as err:
        return jsonify({"error": "Failed to save note", "details": str(err)}), 500


@app.route("/notes/<note_id>", methods=["PUT"])
def update_note(note_id):
    try:
        try:
            object_id = ObjectId(note_id)
        except (InvalidId, TypeError):
            return jsonify({"error": "Invalid note ID"}), 400

        data = request.get_json(force=True)
        content = data.get("content", "").strip()

        if not content:
            return jsonify({"error": "Note content cannot be empty"}), 400

        result = notes_collection.update_one(
            {"_id": object_id},
            {"$set": {"content": content}}
        )

        if result.matched_count == 0:
            return jsonify({"error": "Note not found"}), 404

        return jsonify({"message": "Note updated successfully"}), 200
    except Exception as err:
        return jsonify({"error": "Failed to update note", "details": str(err)}), 500


@app.route("/notes/<note_id>", methods=["DELETE"])
def delete_note(note_id):
    try:
        try:
            object_id = ObjectId(note_id)
        except (InvalidId, TypeError):
            return jsonify({"error": "Invalid note ID"}), 400

        result = notes_collection.delete_one({"_id": object_id})

        if result.deleted_count == 0:
            return jsonify({"error": "Note not found"}), 404

        return jsonify({"message": "Note deleted successfully"}), 200
    except Exception as err:
        return jsonify({"error": "Failed to delete note", "details": str(err)}), 500


@app.errorhandler(404)
def not_found(error):
    return jsonify({"error": "Endpoint not found"}), 404


@app.errorhandler(500)
def internal_error(error):
    return jsonify({"error": "Internal server error"}), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)

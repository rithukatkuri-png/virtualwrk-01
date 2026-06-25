const apiUrl = "http://127.0.0.1:5000/notes"; // Update this URL to match your backend endpoint
const noteInput = document.getElementById("noteInput");
const saveButton = document.getElementById("saveButton");
const cancelEditButton = document.getElementById("cancelEditButton");
const formTitle = document.getElementById("formTitle");
const notesContainer = document.getElementById("notesContainer");
const messageArea = document.getElementById("messageArea");
const noteCount = document.getElementById("noteCount");

let editingNoteId = null;

window.addEventListener("DOMContentLoaded", () => {
  fetchNotes();
});

saveButton.addEventListener("click", async () => {
  const content = noteInput.value.trim();
  clearMessage();

  if (!content) {
    showMessage("Please enter a note before saving.", "error");
    return;
  }

  saveButton.disabled = true;
  saveButton.textContent = editingNoteId ? "Updating..." : "Saving...";

  try {
    const method = editingNoteId ? "PUT" : "POST";
    const url = editingNoteId ? `${apiUrl}/${editingNoteId}` : apiUrl;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ content })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Unable to save note.");
    }

    noteInput.value = "";
    showMessage(result.message || (editingNoteId ? "Note updated successfully." : "Note saved successfully."), "success");
    resetForm();
    fetchNotes();
  } catch (error) {
    showMessage(error.message, "error");
  } finally {
    saveButton.disabled = false;
    saveButton.textContent = "Save Note";
  }
});

cancelEditButton.addEventListener("click", () => {
  resetForm();
});

async function fetchNotes() {
  notesContainer.innerHTML = "";
  noteCount.textContent = "Loading notes...";

  try {
    const response = await fetch(apiUrl);
    const notes = await response.json();

    if (!response.ok) {
      throw new Error(notes.error || "Unable to load notes.");
    }

    renderNotes(notes);
  } catch (error) {
    notesContainer.innerHTML = `<div class="empty-state">${error.message}</div>`;
    noteCount.textContent = "0 notes";
  }
}

function renderNotes(notes) {
  if (!Array.isArray(notes) || notes.length === 0) {
    notesContainer.innerHTML = `<div class="empty-state">No notes yet. Write a note and save it to see it here.</div>`;
    noteCount.textContent = "0 notes";
    return;
  }

  noteCount.textContent = `${notes.length} ${notes.length === 1 ? "note" : "notes"}`;
  notesContainer.innerHTML = notes
    .map((note) => {
      const createdAtText = note.createdAt ? formatDate(note.createdAt) : "";
      return `
        <article class="note-card">
          <p class="note-card-content">${escapeHtml(note.content)}</p>
          <div class="note-card-actions">
            <button class="action-button edit-button" data-id="${note._id}" data-content="${escapeHtml(note.content)}">Edit</button>
            <button class="action-button delete-button" data-id="${note._id}">Delete</button>
          </div>
          ${createdAtText ? `<p class="note-card-time">${createdAtText}</p>` : ""}
        </article>
      `;
    })
    .join("\n");
}

function showMessage(text, type) {
  messageArea.textContent = text;
  messageArea.className = `message ${type}`;
}

function clearMessage() {
  messageArea.textContent = "";
  messageArea.className = "message";
}

function attachNoteActions() {
  document.querySelectorAll(".edit-button").forEach((button) => {
    button.addEventListener("click", () => {
      editingNoteId = button.dataset.id;
      noteInput.value = button.dataset.content;
      formTitle.textContent = "Update Note";
      saveButton.textContent = "Update Note";
      cancelEditButton.classList.remove("hidden");
    });
  });

  document.querySelectorAll(".delete-button").forEach((button) => {
    button.addEventListener("click", async () => {
      const noteId = button.dataset.id;
      if (!confirm("Are you sure you want to delete this note?")) {
        return;
      }

      try {
        const response = await fetch(`${apiUrl}/${noteId}`, {
          method: "DELETE"
        });
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Unable to delete note.");
        }

        showMessage(result.message || "Note deleted successfully.", "success");
        fetchNotes();
      } catch (error) {
        showMessage(error.message, "error");
      }
    });
  });
}

function resetForm() {
  editingNoteId = null;
  noteInput.value = "";
  formTitle.textContent = "New Note";
  saveButton.textContent = "Save Note";
  cancelEditButton.classList.add("hidden");
}

function formatDate(isoString) {
  try {
    const date = new Date(isoString);
    return date.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  } catch {
    return isoString;
  }
}

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

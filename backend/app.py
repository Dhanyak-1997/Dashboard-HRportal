
from flask import Flask, request, jsonify
import sqlite3
import os
import uuid
from datetime import datetime

app = Flask(__name__)

DATABASE = os.environ.get("DATABASE_PATH", "/data/tickets.db")


def get_db_connection():
    os.makedirs(os.path.dirname(DATABASE), exist_ok=True)

    connection = sqlite3.connect(DATABASE)
    connection.row_factory = sqlite3.Row

    return connection


def initialize_database():
    connection = get_db_connection()

    connection.execute("""
        CREATE TABLE IF NOT EXISTS tickets (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ticket_id TEXT UNIQUE NOT NULL,
            employee_name TEXT NOT NULL,
            email TEXT NOT NULL,
            department TEXT NOT NULL,
            category TEXT NOT NULL,
            priority TEXT NOT NULL,
            description TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
    """)

    connection.commit()
    connection.close()


@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "healthy",
        "service": "backend"
    }), 200


@app.route("/api/tickets", methods=["POST"])
def create_ticket():

    data = request.get_json(silent=True) or {}

    required_fields = [
        "employee_name",
        "email",
        "department",
        "category",
        "priority",
        "description"
    ]

    for field in required_fields:
        if not isinstance(data.get(field), str) or not data[field].strip():
            return jsonify({
                "success": False,
                "message": f"{field} is required"
            }), 400

    email = data["email"].strip()

    if "@" not in email or "." not in email.split("@")[-1]:
        return jsonify({
            "success": False,
            "message": "Please enter a valid email address"
        }), 400

    ticket_id = "IT-" + uuid.uuid4().hex[:8].upper()

    employee_name = data["employee_name"].strip()
    department = data["department"].strip()
    category = data["category"].strip()
    priority = data["priority"].strip()
    description = data["description"].strip()

    created_at = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    connection = get_db_connection()

    connection.execute("""
        INSERT INTO tickets (
            ticket_id,
            employee_name,
            email,
            department,
            category,
            priority,
            description,
            created_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        ticket_id,
        employee_name,
        email,
        department,
        category,
        priority,
        description,
        created_at
    ))

    connection.commit()
    connection.close()

    return jsonify({
        "success": True,
        "message": "Ticket created successfully",
        "ticket_id": ticket_id
    }), 201


@app.route("/api/tickets", methods=["GET"])
def get_tickets():

    connection = get_db_connection()

    tickets = connection.execute(
        "SELECT * FROM tickets ORDER BY id DESC"
    ).fetchall()

    connection.close()

    return jsonify({
        "success": True,
        "tickets": [dict(ticket) for ticket in tickets]
    }), 200


initialize_database()


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)

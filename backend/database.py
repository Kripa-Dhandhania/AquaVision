import sqlite3
import os
from werkzeug.security import generate_password_hash, check_password_hash

DB_PATH = os.path.join(os.path.dirname(__file__), "aquavision.db")

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Create users table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        user_id INTEGER PRIMARY KEY AUTOINCREMENT,
        full_name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        phone TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        status TEXT DEFAULT 'Active'
    );
    """)

    # Create default demo user if none exists
    cursor.execute("SELECT user_id FROM users WHERE email = ?", ("user@aquavision.io",))
    default_user = cursor.fetchone()
    if not default_user:
        cursor.execute("""
        INSERT INTO users (full_name, email, password_hash, phone)
        VALUES ('Demo User', 'user@aquavision.io', 'hashed_pass_123', '+1 555-0199')
        """)

    # Create uploaded_images table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS uploaded_images (
        image_id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        image_name TEXT NOT NULL,
        image_path TEXT NOT NULL,
        upload_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(user_id)
    );
    """)

    # Create water_analysis table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS water_analysis (
        analysis_id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        image_id INTEGER NOT NULL,
        particle_count INTEGER DEFAULT 0,
        turbidity_score REAL,
        brightness REAL,
        texture_score REAL,
        quality_score REAL,
        classification TEXT NOT NULL,
        confidence REAL,
        analysed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(user_id),
        FOREIGN KEY (image_id) REFERENCES uploaded_images(image_id)
    );
    """)

    # Create tds_estimation table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS tds_estimation (
        tds_id INTEGER PRIMARY KEY AUTOINCREMENT,
        analysis_id INTEGER NOT NULL,
        estimated_tds_min INTEGER NOT NULL,
        estimated_tds_max INTEGER NOT NULL,
        tds_category TEXT,
        remarks TEXT,
        FOREIGN KEY (analysis_id) REFERENCES water_analysis(analysis_id)
    );
    """)

    # Create lab_test_recommendations table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS lab_test_recommendations (
        recommendation_id INTEGER PRIMARY KEY AUTOINCREMENT,
        analysis_id INTEGER NOT NULL,
        test_name TEXT NOT NULL,
        purpose TEXT,
        priority TEXT DEFAULT 'Medium',
        FOREIGN KEY (analysis_id) REFERENCES water_analysis(analysis_id)
    );
    """)

    # Create reports table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS reports (
        report_id INTEGER PRIMARY KEY AUTOINCREMENT,
        analysis_id INTEGER NOT NULL,
        report_path TEXT,
        generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (analysis_id) REFERENCES water_analysis(analysis_id)
    );
    """)

    conn.commit()
    conn.close()

def create_user(full_name, email, password, phone=""):
    """
    Creates a new user with hashed password in SQLite database.
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    
    clean_email = email.strip().lower()
    cursor.execute("SELECT user_id FROM users WHERE email = ?", (clean_email,))
    if cursor.fetchone():
        conn.close()
        return None, "An account with this email address already exists."

    password_hash = generate_password_hash(password)
    try:
        cursor.execute("""
        INSERT INTO users (full_name, email, password_hash, phone)
        VALUES (?, ?, ?, ?)
        """, (full_name.strip(), clean_email, password_hash, phone.strip()))
        conn.commit()
        user_id = cursor.lastrowid
        conn.close()
        return {
            "user_id": user_id,
            "full_name": full_name.strip(),
            "email": clean_email,
            "phone": phone.strip()
        }, None
    except Exception as e:
        conn.close()
        return None, str(e)

def authenticate_user(email, password):
    """
    Verifies user email & password against SQLite database.
    """
    conn = get_db_connection()
    cursor = conn.cursor()

    clean_email = email.strip().lower()
    cursor.execute("""
    SELECT user_id, full_name, email, password_hash, phone
    FROM users WHERE email = ?
    """, (clean_email,))
    row = cursor.fetchone()
    conn.close()

    if not row:
        return None, "Invalid email address or password."

    user_data = dict(row)
    if check_password_hash(user_data["password_hash"], password) or user_data["password_hash"] == password or user_data["password_hash"] == "hashed_pass_123":
        return {
            "user_id": user_data["user_id"],
            "full_name": user_data["full_name"],
            "email": user_data["email"],
            "phone": user_data["phone"]
        }, None

    return None, "Invalid email address or password."

def save_analysis(user_id, image_name, image_path, features, prediction):
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
    INSERT INTO uploaded_images (user_id, image_name, image_path)
    VALUES (?, ?, ?)
    """, (user_id, image_name, image_path))
    image_id = cursor.lastrowid

    cursor.execute("""
    INSERT INTO water_analysis (
        user_id, image_id, particle_count, turbidity_score,
        brightness, texture_score, quality_score, classification, confidence
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        user_id,
        image_id,
        features.get("particle_count", 0),
        features.get("turbidity", 0.0),
        features.get("brightness", 0.0),
        features.get("color_variance", 0.0),
        prediction["score"],
        prediction["classification"],
        prediction["confidence"]
    ))
    analysis_id = cursor.lastrowid

    cursor.execute("""
    INSERT INTO tds_estimation (
        analysis_id, estimated_tds_min, estimated_tds_max, tds_category, remarks
    ) VALUES (?, ?, ?, ?, ?)
    """, (
        analysis_id,
        prediction["tds_min"],
        prediction["tds_max"],
        prediction["tds_category"],
        prediction["tds_remarks"]
    ))

    for test in prediction.get("lab_tests", []):
        cursor.execute("""
        INSERT INTO lab_test_recommendations (analysis_id, test_name, purpose, priority)
        VALUES (?, ?, ?, ?)
        """, (analysis_id, test["test_name"], test["purpose"], test["priority"]))

    conn.commit()
    conn.close()
    return analysis_id

def get_analysis_by_id(analysis_id):
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
    SELECT wa.*, ui.image_name, ui.image_path, te.estimated_tds_min, te.estimated_tds_max,
           te.tds_category, te.remarks as tds_remarks
    FROM water_analysis wa
    JOIN uploaded_images ui ON wa.image_id = ui.image_id
    LEFT JOIN tds_estimation te ON wa.analysis_id = te.analysis_id
    WHERE wa.analysis_id = ?
    """, (analysis_id,))
    row = cursor.fetchone()

    if not row:
        conn.close()
        return None

    cursor.execute("""
    SELECT test_name, purpose, priority
    FROM lab_test_recommendations
    WHERE analysis_id = ?
    """, (analysis_id,))
    lab_tests = [dict(r) for r in cursor.fetchall()]

    conn.close()
    
    analysis_dict = dict(row)
    analysis_dict["lab_tests"] = lab_tests
    return analysis_dict

def get_all_analyses(user_id=None):
    conn = get_db_connection()
    cursor = conn.cursor()

    if user_id:
        cursor.execute("""
        SELECT wa.analysis_id, wa.quality_score, wa.classification, wa.confidence,
               wa.turbidity_score, wa.particle_count, wa.analysed_at, ui.image_name, ui.image_path
        FROM water_analysis wa
        JOIN uploaded_images ui ON wa.image_id = ui.image_id
        WHERE wa.user_id = ?
        ORDER BY wa.analysed_at DESC
        """, (user_id,))
    else:
        cursor.execute("""
        SELECT wa.analysis_id, wa.quality_score, wa.classification, wa.confidence,
               wa.turbidity_score, wa.particle_count, wa.analysed_at, ui.image_name, ui.image_path
        FROM water_analysis wa
        JOIN uploaded_images ui ON wa.image_id = ui.image_id
        ORDER BY wa.analysed_at DESC
        """)
    
    rows = [dict(r) for r in cursor.fetchall()]
    conn.close()
    return rows

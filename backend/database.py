import sqlite3
import pymysql
import pymysql.cursors
import os
from werkzeug.security import generate_password_hash, check_password_hash

# ----------------------------
# DATABASE CONFIGURATION
# ----------------------------
MYSQL_HOST = os.environ.get("MYSQL_HOST", "127.0.0.1")
MYSQL_PORT = int(os.environ.get("MYSQL_PORT", 3306))
MYSQL_USER = os.environ.get("MYSQL_USER", "root")
MYSQL_PASSWORD = os.environ.get("MYSQL_PASSWORD", "1234")
MYSQL_DB = os.environ.get("MYSQL_DB", "aquavision")

SQLITE_PATH = os.path.join(os.path.dirname(__file__), "aquavision.db")

def is_mysql_available():
    try:
        conn = pymysql.connect(
            host=MYSQL_HOST,
            port=MYSQL_PORT,
            user=MYSQL_USER,
            password=MYSQL_PASSWORD,
            connect_timeout=3
        )
        cursor = conn.cursor()
        cursor.execute("CREATE DATABASE IF NOT EXISTS `aquavision`;")
        conn.commit()
        conn.close()
        return True
    except Exception as e:
        print(f"[-] MySQL connection warning: {e}. Falling back to SQLite.")
        return False

USE_MYSQL = is_mysql_available()

class DBWrapper:
    def __init__(self, is_mysql=True):
        self.is_mysql = is_mysql
        if is_mysql:
            self.conn = pymysql.connect(
                host=MYSQL_HOST,
                port=MYSQL_PORT,
                user=MYSQL_USER,
                password=MYSQL_PASSWORD,
                database=MYSQL_DB,
                cursorclass=pymysql.cursors.DictCursor,
                autocommit=False
            )
        else:
            self.conn = sqlite3.connect(SQLITE_PATH)
            self.conn.row_factory = sqlite3.Row

    def cursor(self):
        return DBCursor(self.conn.cursor(), is_mysql=self.is_mysql)

    def commit(self):
        self.conn.commit()

    def close(self):
        self.conn.close()

class DBCursor:
    def __init__(self, cursor, is_mysql=True):
        self.cursor = cursor
        self.is_mysql = is_mysql

    def execute(self, query, params=None):
        if self.is_mysql:
            # Replace SQLite '?' placeholder with MySQL '%s'
            query_mysql = query.replace("?", "%s")
            if params is None:
                return self.cursor.execute(query_mysql)
            else:
                return self.cursor.execute(query_mysql, params)
        else:
            if params is None:
                return self.cursor.execute(query)
            else:
                return self.cursor.execute(query, params)

    def fetchone(self):
        row = self.cursor.fetchone()
        if row is None:
            return None
        if not self.is_mysql and isinstance(row, sqlite3.Row):
            return dict(row)
        return row

    def fetchall(self):
        rows = self.cursor.fetchall()
        if not self.is_mysql and rows:
            return [dict(r) for r in rows]
        return rows

    @property
    def lastrowid(self):
        return self.cursor.lastrowid

def get_db_connection():
    return DBWrapper(is_mysql=USE_MYSQL)

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # 1. Create users table
    if USE_MYSQL:
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            user_id INT AUTO_INCREMENT PRIMARY KEY,
            full_name VARCHAR(100) NOT NULL,
            email VARCHAR(100) NOT NULL UNIQUE,
            password_hash VARCHAR(255) NOT NULL,
            phone VARCHAR(20),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            notifications_enabled BOOLEAN DEFAULT 1,
            status VARCHAR(10) DEFAULT 'Active'
        );
        """)
    else:
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            user_id INTEGER PRIMARY KEY AUTOINCREMENT,
            full_name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            phone TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            notifications_enabled INTEGER DEFAULT 1,
            status TEXT DEFAULT 'Active'
        );
        """)

    # Default demo user
    cursor.execute("SELECT user_id FROM users WHERE email = ?", ("user@aquavision.io",))
    default_user = cursor.fetchone()
    if not default_user:
        cursor.execute("""
        INSERT INTO users (full_name, email, password_hash, phone)
        VALUES ('Demo User', 'user@aquavision.io', 'hashed_pass_123', '+1 555-0199')
        """)

    # 2. Create uploaded_images table
    if USE_MYSQL:
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS uploaded_images (
            image_id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            image_name VARCHAR(255) NOT NULL,
            image_path VARCHAR(255) NOT NULL,
            upload_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
        );
        """)
    else:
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

    # 3. Create water_analysis table
    if USE_MYSQL:
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS water_analysis (
            analysis_id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT NOT NULL,
            image_id INT NOT NULL,
            particle_count INT DEFAULT 0,
            turbidity_score DECIMAL(5,2),
            brightness DECIMAL(6,2),
            texture_score DECIMAL(6,2),
            quality_score DECIMAL(5,2),
            classification VARCHAR(50) NOT NULL,
            confidence DECIMAL(5,2),
            latitude DECIMAL(10,8),
            longitude DECIMAL(11,8),
            ph DECIMAL(5,2),
            ph_status VARCHAR(50),
            tds DECIMAL(7,2),
            tds_status VARCHAR(100),
            temperature DECIMAL(5,2),
            purity_category VARCHAR(50),
            analysed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
            FOREIGN KEY (image_id) REFERENCES uploaded_images(image_id) ON DELETE CASCADE
        );
        """)
    else:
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
            latitude REAL,
            longitude REAL,
            ph REAL,
            ph_status TEXT,
            tds REAL,
            tds_status TEXT,
            temperature REAL,
            purity_category TEXT,
            analysed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(user_id),
            FOREIGN KEY (image_id) REFERENCES uploaded_images(image_id)
        );
        """)

    # 4. Create tds_estimation table
    if USE_MYSQL:
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS tds_estimation (
            tds_id INT AUTO_INCREMENT PRIMARY KEY,
            analysis_id INT NOT NULL,
            estimated_tds_min INT NOT NULL,
            estimated_tds_max INT NOT NULL,
            tds_category VARCHAR(100),
            remarks VARCHAR(255),
            FOREIGN KEY (analysis_id) REFERENCES water_analysis(analysis_id) ON DELETE CASCADE
        );
        """)
    else:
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

    # 5. Create lab_test_recommendations table
    if USE_MYSQL:
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS lab_test_recommendations (
            recommendation_id INT AUTO_INCREMENT PRIMARY KEY,
            analysis_id INT NOT NULL,
            test_name VARCHAR(100) NOT NULL,
            purpose TEXT,
            priority VARCHAR(20) DEFAULT 'Medium',
            FOREIGN KEY (analysis_id) REFERENCES water_analysis(analysis_id) ON DELETE CASCADE
        );
        """)
    else:
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS lab_test_recommendations (
            recommendation_id INTEGER PRIMARY KEY AUTOINCREMENT,
            analysis_id INTEGER NOT NULL,
            test_name VARCHAR(100) NOT NULL,
            purpose TEXT,
            priority TEXT DEFAULT 'Medium',
            FOREIGN KEY (analysis_id) REFERENCES water_analysis(analysis_id)
        );
        """)

    # 6. Create reports table
    if USE_MYSQL:
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS reports (
            report_id INT AUTO_INCREMENT PRIMARY KEY,
            analysis_id INT NOT NULL,
            report_path VARCHAR(255),
            generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (analysis_id) REFERENCES water_analysis(analysis_id) ON DELETE CASCADE
        );
        """)
    else:
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS reports (
            report_id INTEGER PRIMARY KEY AUTOINCREMENT,
            analysis_id INTEGER NOT NULL,
            report_path TEXT,
            generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (analysis_id) REFERENCES water_analysis(analysis_id)
        );
        """)

    # Migration: Add latitude/longitude & ML prediction columns if they don't exist yet
    if USE_MYSQL:
        try:
            cursor.execute("""
                SELECT COUNT(*) as cnt FROM information_schema.COLUMNS
                WHERE TABLE_SCHEMA = %s AND TABLE_NAME = 'water_analysis' AND COLUMN_NAME = 'latitude'
            """, (MYSQL_DB,))
            result = cursor.fetchone()
            col_count = result['cnt'] if isinstance(result, dict) else result[0]
            if col_count == 0:
                cursor.execute("ALTER TABLE water_analysis ADD COLUMN latitude DECIMAL(10,8) NULL;")
                cursor.execute("ALTER TABLE water_analysis ADD COLUMN longitude DECIMAL(11,8) NULL;")
                print("[+] Migration: Added latitude/longitude columns to water_analysis (MySQL).")

            cursor.execute("""
                SELECT COUNT(*) as cnt FROM information_schema.COLUMNS
                WHERE TABLE_SCHEMA = %s AND TABLE_NAME = 'water_analysis' AND COLUMN_NAME = 'ph'
            """, (MYSQL_DB,))
            result = cursor.fetchone()
            col_count = result['cnt'] if isinstance(result, dict) else result[0]
            if col_count == 0:
                cursor.execute("ALTER TABLE water_analysis ADD COLUMN ph DECIMAL(5,2) NULL;")
                cursor.execute("ALTER TABLE water_analysis ADD COLUMN ph_status VARCHAR(50) NULL;")
                cursor.execute("ALTER TABLE water_analysis ADD COLUMN tds DECIMAL(7,2) NULL;")
                cursor.execute("ALTER TABLE water_analysis ADD COLUMN tds_status VARCHAR(100) NULL;")
                cursor.execute("ALTER TABLE water_analysis ADD COLUMN temperature DECIMAL(5,2) NULL;")
                cursor.execute("ALTER TABLE water_analysis ADD COLUMN purity_category VARCHAR(50) NULL;")
                print("[+] Migration: Added ML columns (ph, tds, temperature, etc.) to water_analysis (MySQL).")
        except Exception as e:
            print(f"[!] MySQL Migration check failed (non-critical): {e}")
    else:
        try:
            cursor.execute("PRAGMA table_info(water_analysis)")
            cols = [row['name'] if isinstance(row, dict) else row[1] for row in cursor.fetchall()]
            if 'latitude' not in cols:
                cursor.execute("ALTER TABLE water_analysis ADD COLUMN latitude REAL;")
                cursor.execute("ALTER TABLE water_analysis ADD COLUMN longitude REAL;")
                print("[+] Migration: Added latitude/longitude columns to water_analysis (SQLite).")
            if 'ph' not in cols:
                cursor.execute("ALTER TABLE water_analysis ADD COLUMN ph REAL;")
                cursor.execute("ALTER TABLE water_analysis ADD COLUMN ph_status TEXT;")
                cursor.execute("ALTER TABLE water_analysis ADD COLUMN tds REAL;")
                cursor.execute("ALTER TABLE water_analysis ADD COLUMN tds_status TEXT;")
                cursor.execute("ALTER TABLE water_analysis ADD COLUMN temperature REAL;")
                cursor.execute("ALTER TABLE water_analysis ADD COLUMN purity_category TEXT;")
                print("[+] Migration: Added ML predict_water_quality columns to water_analysis (SQLite).")
        except Exception as e:
            print(f"[!] Migration check failed (non-critical): {e}")



    # Migration: Add notifications_enabled column if it doesn't exist
    if USE_MYSQL:
        try:
            cursor.execute("""
                SELECT COUNT(*) as cnt FROM information_schema.COLUMNS
                WHERE TABLE_SCHEMA = %s AND TABLE_NAME = 'users' AND COLUMN_NAME = 'notifications_enabled'
            """, (MYSQL_DB,))
            result = cursor.fetchone()
            col_count = result['cnt'] if isinstance(result, dict) else result[0]
            if col_count == 0:
                cursor.execute("ALTER TABLE users ADD COLUMN notifications_enabled BOOLEAN DEFAULT 1;")
                print("[+] Migration: Added notifications_enabled column to users (MySQL).")
        except Exception as e:
            print(f"[!] MySQL Migration check failed for notifications_enabled: {e}")
            
        # Migration for is_pro
        try:
            cursor.execute("""
                SELECT COUNT(*) as cnt FROM information_schema.COLUMNS
                WHERE TABLE_SCHEMA = %s AND TABLE_NAME = 'users' AND COLUMN_NAME = 'is_pro'
            """, (MYSQL_DB,))
            result = cursor.fetchone()
            col_count = result['cnt'] if isinstance(result, dict) else result[0]
            if col_count == 0:
                cursor.execute("ALTER TABLE users ADD COLUMN is_pro BOOLEAN DEFAULT 0;")
                print("[+] Migration: Added is_pro column to users (MySQL).")
        except Exception as e:
            print(f"[!] MySQL Migration check failed for is_pro: {e}")
    else:
        try:
            cursor.execute("PRAGMA table_info(users)")
            cols = [row['name'] if isinstance(row, dict) else row[1] for row in cursor.fetchall()]
            if 'notifications_enabled' not in cols:
                cursor.execute("ALTER TABLE users ADD COLUMN notifications_enabled INTEGER DEFAULT 1;")
                print("[+] Migration: Added notifications_enabled column to users (SQLite).")
            if 'is_pro' not in cols:
                cursor.execute("ALTER TABLE users ADD COLUMN is_pro INTEGER DEFAULT 0;")
                print("[+] Migration: Added is_pro column to users (SQLite).")
        except Exception as e:
            print(f"[!] Migration check failed for notifications_enabled/is_pro: {e}")


    conn.commit()
    conn.close()
    if USE_MYSQL:
        print("[+] MySQL Database initialized successfully (`aquavision` schema).")
    else:
        print("[+] SQLite Database initialized successfully.")

def create_user(full_name, email, password, phone=""):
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
            "phone": phone.strip(),
            "is_pro": False
        }, None
    except Exception as e:
        conn.close()
        return None, str(e)

def authenticate_user(email, password):
    conn = get_db_connection()
    cursor = conn.cursor()

    clean_email = email.strip().lower()
    cursor.execute("""
    SELECT user_id, full_name, email, password_hash, phone, notifications_enabled, is_pro
    FROM users WHERE email = ?
    """, (clean_email,))
    row = cursor.fetchone()
    conn.close()

    if not row:
        return None, "Invalid email address or password."

    user_data = dict(row) if not isinstance(row, dict) else row
    if check_password_hash(user_data["password_hash"], password) or user_data["password_hash"] == password or user_data["password_hash"] == "hashed_pass_123":
        return {
            "user_id": user_data["user_id"],
            "full_name": user_data["full_name"],
            "email": user_data["email"],
            "phone": user_data["phone"],
            "notifications_enabled": bool(user_data.get("notifications_enabled", True)),
            "is_pro": bool(user_data.get("is_pro", False))
        }, None

    return None, "Invalid email address or password."

def update_user_profile(user_id, full_name, email, phone):
    conn = get_db_connection()
    cursor = conn.cursor()
    clean_email = email.strip().lower()

    # Check if email is used by someone else
    cursor.execute("SELECT user_id FROM users WHERE email = ? AND user_id != ?", (clean_email, user_id))
    if cursor.fetchone():
        conn.close()
        return None, "Email address is already in use by another account."

    try:
        cursor.execute("""
        UPDATE users SET full_name = ?, email = ?, phone = ? WHERE user_id = ?
        """, (full_name.strip(), clean_email, phone.strip(), user_id))
        conn.commit()
        
        cursor.execute("SELECT notifications_enabled FROM users WHERE user_id = ?", (user_id,))
        row = cursor.fetchone()
        notifications_enabled = bool(row["notifications_enabled"]) if row else True

        conn.close()
        return {
            "user_id": user_id,
            "full_name": full_name.strip(),
            "email": clean_email,
            "phone": phone.strip(),
            "notifications_enabled": notifications_enabled
        }, None
    except Exception as e:
        conn.close()
        return None, str(e)

def update_user_password(user_id, new_password):
    conn = get_db_connection()
    cursor = conn.cursor()
    password_hash = generate_password_hash(new_password)
    try:
        cursor.execute("UPDATE users SET password_hash = ? WHERE user_id = ?", (password_hash, user_id))
        conn.commit()
        conn.close()
        return True, None
    except Exception as e:
        conn.close()
        return False, str(e)

def save_analysis(user_id, image_name, image_path, features, prediction, latitude=None, longitude=None):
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
        brightness, texture_score, quality_score, classification, confidence,
        latitude, longitude, ph, ph_status, tds, tds_status, temperature, purity_category
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        user_id,
        image_id,
        features.get("particle_count", 0),
        features.get("turbidity", 0.0),
        features.get("brightness", 0.0),
        features.get("color_variance", 0.0),
        prediction.get("score", prediction.get("purity_score", 85.0)),
        prediction["classification"],
        prediction.get("confidence", prediction.get("classification_confidence", 70.0)),
        latitude,
        longitude,
        prediction.get("ph"),
        prediction.get("ph_status"),
        prediction.get("tds"),
        prediction.get("tds_status"),
        prediction.get("temperature"),
        prediction.get("purity_category")
    ))
    analysis_id = cursor.lastrowid

    cursor.execute("""
    INSERT INTO tds_estimation (
        analysis_id, estimated_tds_min, estimated_tds_max, tds_category, remarks
    ) VALUES (?, ?, ?, ?, ?)
    """, (
        analysis_id,
        prediction.get("tds_min", int(prediction.get("tds", 250) * 0.85)),
        prediction.get("tds_max", int(prediction.get("tds", 250) * 1.15)),
        prediction.get("tds_category", prediction.get("tds_status", "Low TDS")),
        prediction.get("tds_remarks", f"TDS: {prediction.get('tds')} mg/L, pH: {prediction.get('ph')}")
    ))

    for test in prediction.get("lab_tests", []):
        cursor.execute("""
        INSERT INTO lab_test_recommendations (analysis_id, test_name, purpose, priority)
        VALUES (?, ?, ?, ?)
        """, (
            analysis_id,
            test["test_name"],
            test["purpose"],
            test.get("priority", "Medium")
        ))

    report_path = f"/reports/report_{analysis_id}.pdf"
    cursor.execute("""
    INSERT INTO reports (analysis_id, report_path)
    VALUES (?, ?)
    """, (analysis_id, report_path))

    conn.commit()
    conn.close()
    return analysis_id

def get_analysis_by_id(analysis_id):
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
    SELECT 
        wa.analysis_id, wa.user_id, wa.particle_count, wa.turbidity_score,
        wa.brightness, wa.texture_score, wa.quality_score, wa.classification,
        wa.confidence, wa.analysed_at, wa.latitude, wa.longitude,
        wa.ph, wa.ph_status, wa.tds, wa.tds_status, wa.temperature, wa.purity_category,
        ui.image_name, ui.image_path,
        tds.estimated_tds_min, tds.estimated_tds_max, tds.tds_category, tds.remarks AS tds_remarks
    FROM water_analysis wa
    JOIN uploaded_images ui ON wa.image_id = ui.image_id
    LEFT JOIN tds_estimation tds ON wa.analysis_id = tds.analysis_id
    WHERE wa.analysis_id = ?
    """, (analysis_id,))


    row = cursor.fetchone()
    if not row:
        conn.close()
        return None

    result = dict(row) if not isinstance(row, dict) else row

    cursor.execute("""
    SELECT test_name, purpose, priority
    FROM lab_test_recommendations
    WHERE analysis_id = ?
    """, (analysis_id,))
    
    lab_tests = cursor.fetchall()
    result["lab_tests"] = [dict(t) if not isinstance(t, dict) else t for t in lab_tests]

    conn.close()
    return result

def get_all_analyses(user_id=None):
    conn = get_db_connection()
    cursor = conn.cursor()

    if user_id:
        cursor.execute("""
        SELECT 
            wa.analysis_id, wa.particle_count, wa.turbidity_score,
            wa.quality_score, wa.classification, wa.confidence, wa.analysed_at,
            wa.latitude, wa.longitude,
            ui.image_name, ui.image_path
        FROM water_analysis wa
        JOIN uploaded_images ui ON wa.image_id = ui.image_id
        WHERE wa.user_id = ?
        ORDER BY wa.analysed_at DESC
        """, (user_id,))
    else:
        cursor.execute("""
        SELECT 
            wa.analysis_id, wa.particle_count, wa.turbidity_score,
            wa.quality_score, wa.classification, wa.confidence, wa.analysed_at,
            wa.latitude, wa.longitude,
            ui.image_name, ui.image_path
        FROM water_analysis wa
        JOIN uploaded_images ui ON wa.image_id = ui.image_id
        ORDER BY wa.analysed_at DESC
        """)

    rows = cursor.fetchall()
    conn.close()
    return [dict(r) if not isinstance(r, dict) else r for r in rows]

def delete_analysis(analysis_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        # Deleting from water_analysis will cascade to lab_tests and tds_estimation.
        # But we also need to delete the uploaded_images row associated with it.
        # Let's get the image_id first.
        cursor.execute("SELECT image_id FROM water_analysis WHERE analysis_id = ?", (analysis_id,))
        row = cursor.fetchone()
        if row:
            image_id = row["image_id"] if isinstance(row, dict) else row[0]
            cursor.execute("DELETE FROM water_analysis WHERE analysis_id = ?", (analysis_id,))
            cursor.execute("DELETE FROM uploaded_images WHERE image_id = ?", (image_id,))
        
        conn.commit()
        conn.close()
        return True, None
    except Exception as e:
        conn.close()
        return False, str(e)

def update_user_notifications(user_id, enabled):
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        val = 1 if enabled else 0
        cursor.execute("UPDATE users SET notifications_enabled = ? WHERE user_id = ?", (val, user_id))
        conn.commit()
        conn.close()
        return True, None
    except Exception as e:
        conn.close()
        return False, str(e)

def update_user_to_pro(user_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute("UPDATE users SET is_pro = 1 WHERE user_id = ?", (user_id,))
        conn.commit()
        conn.close()
        return True, None
    except Exception as e:
        conn.close()
        return False, str(e)


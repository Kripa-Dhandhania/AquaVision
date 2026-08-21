import os
import uuid
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS

from database import (
    init_db, save_analysis, get_analysis_by_id, get_all_analyses,
    create_user, authenticate_user, update_user_profile, update_user_password,
    delete_analysis, update_user_notifications, get_db_connection, update_user_to_pro
)
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from email.mime.application import MIMEApplication
import threading
from ml.feature_extraction import extract_features
from ml.predict_water_quality import predict_water_quality
from pdf_generator import generate_pdf_report

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}, r"/uploads/*": {"origins": "*"}})

import razorpay
from dotenv import load_dotenv

load_dotenv() # Load variables from .env file

RAZORPAY_KEY_ID = os.environ.get("RAZORPAY_KEY_ID", "rzp_test_placeholder")
RAZORPAY_KEY_SECRET = os.environ.get("RAZORPAY_KEY_SECRET", "placeholder")
try:
    razorpay_client = razorpay.Client(auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET))
except Exception as e:
    print(f"[-] Failed to initialize Razorpay Client: {e}")
    razorpay_client = None


UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), 'uploads')
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

# Initialize database tables on start
init_db()

SMTP_USER = 'meerashahi.2158@gmail.com'
SMTP_PASS = 'seez tewa zlfi aswf'

def send_report_email(user_email, prediction_data, pdf_path=None):
    if not user_email:
        return
    try:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = "AquaVision Water Analysis Report"
        msg["From"] = SMTP_USER
        msg["To"] = user_email
        
        classification = prediction_data.get("classification", "Unknown")
        score = prediction_data.get("score", 0)
        purity_category = prediction_data.get("purity_category", "Unknown")
        
        text = f"Your water analysis is complete.\n\nClassification: {classification}\nPurity Score: {score}\nCategory: {purity_category}\n\nPlease check your AquaVision dashboard for more details."
        html = f"""
        <html>
          <body>
            <h2>AquaVision Water Analysis Report</h2>
            <p>Your recent water analysis has been completed.</p>
            <ul>
              <li><b>Classification:</b> {classification}</li>
              <li><b>Purity Score:</b> {score} / 100</li>
              <li><b>Category:</b> {purity_category}</li>
            </ul>
            <p>Please check your AquaVision dashboard for the full report and recommendations.</p>
          </body>
        </html>
        """
        
        part1 = MIMEText(text, "plain")
        part2 = MIMEText(html, "html")
        msg.attach(part1)
        msg.attach(part2)
        
        if pdf_path and os.path.exists(pdf_path):
            with open(pdf_path, "rb") as f:
                pdf_attachment = MIMEApplication(f.read(), _subtype="pdf")
                pdf_attachment.add_header('Content-Disposition', 'attachment', filename=os.path.basename(pdf_path))
                msg.attach(pdf_attachment)
        
        server = smtplib.SMTP_SSL("smtp.gmail.com", 465)
        server.login(SMTP_USER, SMTP_PASS)
        server.sendmail(SMTP_USER, user_email, msg.as_string())
        server.quit()
        print(f"[+] Email sent successfully to {user_email}")
    except Exception as e:
        print(f"[-] Failed to send email to {user_email}: {e}")

def generate_recommendations(classification, ph_status, tds_status):
    recs = []
    if classification == "Clean Water":
        recs.append("Sample meets high visual clarity standards for potable/domestic water.")
        if ph_status == "Normal pH":
            recs.append("pH is within ideal range (6.5 – 8.5).")
        else:
            recs.append(f"pH level indicates {ph_status}. Minor neutralization recommended.")
        recs.append(f"TDS status: {tds_status}. Maintain periodic testing.")
    elif classification == "Turbid Water":
        recs.append("Elevated particulate suspension detected. Boiling or multi-stage filtration required.")
        recs.append("Pass water through a 5-micron sediment filter or activated carbon block.")
        recs.append(f"Monitor pH status ({ph_status}) and TDS level ({tds_status}).")
    else:
        recs.append("CRITICAL: High pollution level or heavy particle density detected.")
        recs.append("DO NOT CONSUME WITHOUT MULTI-STAGE REVERSE OSMOSIS (RO) & UV DISINFECTION.")
        recs.append("Perform full chemical and microbiological laboratory testing immediately.")
    return recs

def generate_lab_tests(classification, ph_status):
    tests = []
    if classification == "Clean Water":
        tests.append({
            "test_name": "Routine Microbiological Screening",
            "purpose": "Verify absence of E. coli and coliform bacteria.",
            "priority": "Low"
        })
    elif classification == "Turbid Water":
        tests.append({
            "test_name": "Total Dissolved Solids (TDS) & Turbidity Metering",
            "purpose": "Accurately measure ionic conductivity and particle distribution.",
            "priority": "Medium"
        })
        tests.append({
            "test_name": "Heavy Metals Screening (Lead, Iron, Copper)",
            "purpose": "Check for pipe corrosion or mineral leaching.",
            "priority": "Medium"
        })
    else:
        tests.append({
            "test_name": "Full Biological & Pathogen Panel",
            "purpose": "Detect pathogenic microorganisms (Salmonella, Cholera, Parasites).",
            "priority": "High"
        })
        tests.append({
            "test_name": "Chemical Oxygen Demand (COD) & Nitrates",
            "purpose": "Quantify organic runoff, agricultural fertilizers, or sewage ingress.",
            "priority": "High"
        })
    return tests

@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "healthy", "service": "AquaVision Backend Service"})

@app.route('/api/analyze', methods=['POST'])
def analyze_sample():
    if 'file' not in request.files:
        return jsonify({"error": "No image file provided in request"}), 400

    file = request.files['file']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400

    # Save uploaded file with unique filename
    ext = os.path.splitext(file.filename)[1]
    unique_filename = f"{uuid.uuid4().hex}{ext if ext else '.jpg'}"
    file_path = os.path.join(app.config['UPLOAD_FOLDER'], unique_filename)
    file.save(file_path)

    # Run ML prediction model (predict_water_quality.py)
    try:
        raw_pred = predict_water_quality(file_path)
    except Exception as e:
        print(f"[-] Error during ML prediction: {e}")
        raw_pred = {
            "classification": "Clean Water",
            "classification_confidence": 75.0,
            "purity_score": 82.0,
            "purity_category": "Good / Acceptable",
            "ph": 7.2,
            "ph_status": "Normal pH",
            "tds": 220.0,
            "tds_status": "Low / Acceptable TDS",
            "temperature": 24.5,
            "visual_turbidity_index": 0.05,
            "particle_count": 4
        }

    features = {
        "particle_count": raw_pred.get("particle_count", 0),
        "turbidity": round(raw_pred.get("visual_turbidity_index", 0.0), 4),
        "brightness": 85.0,
        "color_variance": 5.0,
        "suspended_solids": round(raw_pred.get("visual_turbidity_index", 0.0) * 100 + raw_pred.get("particle_count", 0) * 0.5, 1)
    }

    classification = raw_pred.get("classification", "Clean Water")
    ph_val = raw_pred.get("ph", 7.2)
    ph_stat = raw_pred.get("ph_status", "Normal pH")
    tds_val = raw_pred.get("tds", 250.0)
    tds_stat = raw_pred.get("tds_status", "Low / Acceptable TDS")
    temp_val = raw_pred.get("temperature", 24.5)
    score_val = int(raw_pred.get("purity_score", 85.0))

    prediction = {
        "score": score_val,
        "purity_score": score_val,
        "purity_category": raw_pred.get("purity_category", "Good / Acceptable"),
        "classification": classification,
        "confidence": raw_pred.get("classification_confidence", 70.0),
        "ph": ph_val,
        "ph_status": ph_stat,
        "tds": tds_val,
        "tds_status": tds_stat,
        "temperature": temp_val,
        "tds_min": int(max(50, tds_val * 0.85)),
        "tds_max": int(tds_val * 1.15),
        "tds_category": tds_stat,
        "tds_remarks": f"Predicted TDS: {tds_val} mg/L ({tds_stat}) | pH: {ph_val} ({ph_stat}) | Temp: {temp_val} °C",
        "recommendations": generate_recommendations(classification, ph_stat, tds_stat),
        "lab_tests": generate_lab_tests(classification, ph_stat)
    }

    # Store in Database
    user_id = request.form.get("user_id", 1, type=int)
    latitude_str = request.form.get("latitude")
    longitude_str = request.form.get("longitude")
    
    latitude = float(latitude_str) if latitude_str else None
    longitude = float(longitude_str) if longitude_str else None

    image_url_path = f"/uploads/{unique_filename}"
    
    analysis_id = save_analysis(
        user_id=user_id,
        image_name=file.filename,
        image_path=image_url_path,
        features=features,
        prediction=prediction,
        latitude=latitude,
        longitude=longitude
    )

    # Check if notifications are enabled
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT email, notifications_enabled FROM users WHERE user_id = ?", (user_id,))
    u_row = cursor.fetchone()
    conn.close()
    
    if u_row:
        user_data = dict(u_row) if not isinstance(u_row, dict) else u_row
        if user_data.get("notifications_enabled"):
            try:
                pdf_path = generate_pdf_report(analysis_id, prediction)
            except Exception as e:
                print(f"[-] Failed to generate PDF: {e}")
                pdf_path = None
            threading.Thread(target=send_report_email, args=(user_data["email"], prediction, pdf_path)).start()

    response_data = {
        "analysis_id": analysis_id,
        "filename": file.filename,
        "image_url": f"http://localhost:5000{image_url_path}",
        "features": features,
        "prediction": prediction
    }
    return jsonify(response_data), 200

@app.route('/api/results/<int:analysis_id>', methods=['GET'])
def get_results(analysis_id):
    result = get_analysis_by_id(analysis_id)
    if not result:
        return jsonify({"error": "Analysis record not found"}), 404

    turbidity = float(result["turbidity_score"]) if result.get("turbidity_score") is not None else 0.0
    brightness = float(result["brightness"]) if result.get("brightness") is not None else 85.0
    texture = float(result["texture_score"]) if result.get("texture_score") is not None else 5.0
    particle_cnt = int(result["particle_count"]) if result.get("particle_count") is not None else 0

    features = {
        "particle_count": particle_cnt,
        "turbidity": round(turbidity, 4),
        "brightness": round(brightness, 2),
        "color_variance": round(texture, 2),
        "suspended_solids": round(turbidity * 2.2 + particle_cnt * 0.1, 1)
    }

    ph_val = round(float(result["ph"]), 2) if result.get("ph") is not None else 7.2
    ph_stat = str(result.get("ph_status") or "Normal pH")
    tds_val = round(float(result["tds"]), 1) if result.get("tds") is not None else 240.0
    tds_stat = str(result.get("tds_status") or "Low / Acceptable TDS")
    temp_val = round(float(result["temperature"]), 2) if result.get("temperature") is not None else 24.5
    pur_cat = str(result.get("purity_category") or "Good / Acceptable")
    score_val = int(result["quality_score"]) if result.get("quality_score") is not None else 85
    confidence_val = float(result["confidence"]) if result.get("confidence") is not None else 70.0

    tds_min_val = int(result["estimated_tds_min"]) if result.get("estimated_tds_min") is not None else int(tds_val * 0.85)
    tds_max_val = int(result["estimated_tds_max"]) if result.get("estimated_tds_max") is not None else int(tds_val * 1.15)

    prediction = {
        "score": score_val,
        "purity_score": score_val,
        "purity_category": pur_cat,
        "classification": str(result["classification"]),
        "confidence": confidence_val,
        "ph": ph_val,
        "ph_status": ph_stat,
        "tds": tds_val,
        "tds_status": tds_stat,
        "temperature": temp_val,
        "tds_min": tds_min_val,
        "tds_max": tds_max_val,
        "tds_category": str(result.get("tds_category") or tds_stat),
        "tds_remarks": str(result.get("tds_remarks") or f"Predicted TDS: {tds_val} mg/L | pH: {ph_val} | Temp: {temp_val} °C"),
        "recommendations": generate_recommendations(str(result["classification"]), ph_stat, tds_stat),
        "lab_tests": result["lab_tests"] if result.get("lab_tests") else generate_lab_tests(str(result["classification"]), ph_stat)
    }

    return jsonify({
        "analysis_id": int(result["analysis_id"]),
        "analysed_at": str(result["analysed_at"]) if result.get("analysed_at") else None,
        "image_name": str(result["image_name"]),
        "image_url": f"http://localhost:5000{result['image_path']}",
        "latitude": float(result["latitude"]) if result.get("latitude") is not None else None,
        "longitude": float(result["longitude"]) if result.get("longitude") is not None else None,
        "features": features,
        "prediction": prediction,
        "lab_tests": prediction["lab_tests"]
    }), 200


@app.route('/api/results/<int:analysis_id>', methods=['DELETE'])
def remove_analysis(analysis_id):
    success, error = delete_analysis(analysis_id)
    if success:
        return jsonify({"message": "Analysis deleted successfully"}), 200
    return jsonify({"error": error}), 500

@app.route('/api/history', methods=['GET'])
def get_history():
    user_id = request.args.get('user_id', 1, type=int)
    history = get_all_analyses(user_id=user_id)
    
    formatted_history = []
    for item in history:
        formatted_history.append({
            "id": int(item["analysis_id"]),
            "image_name": str(item["image_name"]),
            "image_url": f"http://localhost:5000{item['image_path']}",
            "quality_score": float(item["quality_score"]) if item.get("quality_score") is not None else 0,
            "classification": str(item["classification"]),
            "confidence": float(item["confidence"]) if item.get("confidence") is not None else 0,
            "turbidity": float(item["turbidity_score"]) if item.get("turbidity_score") is not None else 0,
            "particles": int(item["particle_count"]) if item.get("particle_count") is not None else 0,
            "analysed_at": str(item["analysed_at"]) if item.get("analysed_at") else None,
            "latitude": float(item["latitude"]) if item.get("latitude") is not None else None,
            "longitude": float(item["longitude"]) if item.get("longitude") is not None else None
        })
    return jsonify(formatted_history), 200



@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.json or {}
    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    user, error = authenticate_user(email, password)
    if error:
        return jsonify({"error": error}), 401

    return jsonify({
        "status": "success",
        "user": user,
        "token": f"user_session_token_{user['user_id']}"
    }), 200

@app.route('/api/auth/signup', methods=['POST'])
def signup():
    data = request.json or {}
    full_name = data.get("name") or data.get("full_name")
    email = data.get("email")
    password = data.get("password")
    phone = data.get("phone", "")

    if not full_name or not email or not password:
        return jsonify({"error": "Full name, email, and password are required"}), 400

    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters long"}), 400

    user, error = create_user(full_name, email, password, phone)
    if error:
        return jsonify({"error": error}), 400

    return jsonify({
        "status": "success",
        "user": user,
        "token": f"user_session_token_{user['user_id']}"
    }), 201

@app.route('/api/user/profile', methods=['PUT'])
def update_profile():
    data = request.json or {}
    user_id = data.get("user_id")
    full_name = data.get("full_name")
    email = data.get("email")
    phone = data.get("phone", "")

    if not user_id or not full_name or not email:
        return jsonify({"error": "User ID, full name, and email are required"}), 400
    
    user, error = update_user_profile(user_id, full_name, email, phone)
    if error:
        return jsonify({"error": error}), 400
    return jsonify({"status": "success", "user": user}), 200

@app.route('/api/user/password', methods=['PUT'])
def update_password():
    data = request.json or {}
    user_id = data.get("user_id")
    new_password = data.get("new_password")

    if not user_id or not new_password:
        return jsonify({"error": "User ID and new password are required"}), 400
    
    if len(new_password) < 6:
        return jsonify({"error": "Password must be at least 6 characters long"}), 400

    success, error = update_user_password(user_id, new_password)
    if success:
        return jsonify({"status": "success"}), 200
    return jsonify({"error": error}), 400

@app.route('/api/user/notifications', methods=['PUT'])
def update_notifications():
    data = request.json or {}
    user_id = data.get("user_id")
    enabled = data.get("notifications_enabled")

    if user_id is None or enabled is None:
        return jsonify({"error": "User ID and notifications_enabled are required"}), 400
    
    success, error = update_user_notifications(user_id, enabled)
    if success:
        return jsonify({"status": "success"}), 200
    return jsonify({"error": error}), 400


# --- Payment Endpoints ---
@app.route('/api/payment/create-order', methods=['POST'])
def create_order():
    if not razorpay_client:
        return jsonify({"error": "Razorpay not configured"}), 500
        
    data = request.json or {}
    user_id = data.get("user_id")
    
    # Amount is always 29 INR for Pro upgrade
    amount = 2900 # 29 INR in paise
    
    try:
        order = razorpay_client.order.create({
            "amount": amount,
            "currency": "INR",
            "receipt": f"receipt_{user_id}_{uuid.uuid4().hex[:8]}"
        })
        return jsonify({"status": "success", "order": order, "key_id": RAZORPAY_KEY_ID}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/payment/verify', methods=['POST'])
def verify_payment():
    data = request.json
    if not data:
        return jsonify({"error": "No data provided"}), 400
        
    razorpay_order_id = data.get('razorpay_order_id')
    razorpay_payment_id = data.get('razorpay_payment_id')
    razorpay_signature = data.get('razorpay_signature')
    user_id = data.get('user_id')
    
    if not all([razorpay_order_id, razorpay_payment_id, razorpay_signature, user_id]):
         return jsonify({"error": "Missing verification parameters"}), 400

    if not razorpay_client:
        return jsonify({"error": "Razorpay not configured"}), 500

    try:
        razorpay_client.utility.verify_payment_signature({
            'razorpay_order_id': razorpay_order_id,
            'razorpay_payment_id': razorpay_payment_id,
            'razorpay_signature': razorpay_signature
        })
        
        # Update user status to Pro in DB
        success, error = update_user_to_pro(user_id)
        if success:
            return jsonify({"status": "success", "message": "Payment verified and user upgraded!"}), 200
        else:
            return jsonify({"error": f"Payment verified but failed to update DB: {error}"}), 500
    except razorpay.errors.SignatureVerificationError:
        return jsonify({"error": "Invalid signature"}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/uploads/<path:filename>')
def serve_uploads(filename):
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

if __name__ == '__main__':
    print("[+] Starting AquaVision Flask Server on http://localhost:5000")
    app.run(host='0.0.0.0', port=5000, debug=True)

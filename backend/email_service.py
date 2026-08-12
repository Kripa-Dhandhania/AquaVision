import os
import smtplib
import threading
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

SMTP_HOST = os.environ.get("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.environ.get("SMTP_PORT", 587))
SMTP_USER = os.environ.get("SMTP_USER", "meerashahi.2158@gmail.com")
SMTP_PASS = os.environ.get("SMTP_PASS", "seez tewa zlfi aswf")

def build_email_html(recipient_email, data):
    analysis_id = data.get("analysis_id", "N/A")
    filename = data.get("filename", "water_sample.jpg")
    prediction = data.get("prediction", {})
    features = data.get("features", {})

    score = prediction.get("purity_score", prediction.get("score", 85))
    classification = prediction.get("classification", "Clean Water")
    purity_category = prediction.get("purity_category", "Good / Acceptable")
    confidence = prediction.get("confidence", 75.0)

    ph = prediction.get("ph", 7.2)
    ph_status = prediction.get("ph_status", "Normal pH")
    tds = prediction.get("tds", 240.0)
    tds_status = prediction.get("tds_status", "Low TDS")
    temp = prediction.get("temperature", 24.5)

    turbidity = features.get("turbidity", 0.0)
    particle_count = features.get("particle_count", 0)
    suspended_solids = features.get("suspended_solids", 0.0)

    recommendations = prediction.get("recommendations", [])
    recs_html = "".join([f"<li style='margin-bottom: 6px;'>{r}</li>" for r in recommendations])

    score_color = "#10B981" if score >= 85 else "#0EA5E9" if score >= 60 else "#F59E0B" if score >= 40 else "#EF4444"

    return f"""
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body {{ font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc; color: #0f172a; margin: 0; padding: 20px; }}
        .container {{ max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.05); border: 1px solid #e2e8f0; }}
        .header {{ background: #0f172a; color: #ffffff; padding: 28px 32px; text-align: center; }}
        .header h1 {{ margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px; }}
        .header p {{ margin: 6px 0 0 0; color: #94a3b8; font-size: 13px; }}
        .content {{ padding: 32px; }}
        .score-box {{ text-align: center; background: #f1f5f9; padding: 24px; border-radius: 16px; margin-bottom: 24px; border: 1px solid #e2e8f0; }}
        .score-num {{ font-size: 48px; font-weight: 800; color: {score_color}; line-height: 1; }}
        .score-label {{ font-size: 12px; font-weight: 700; text-transform: uppercase; color: #64748b; margin-top: 6px; }}
        .badge {{ display: inline-block; padding: 4px 12px; border-radius: 9999px; font-size: 12px; font-weight: 700; background: {score_color}18; color: {score_color}; margin-top: 10px; }}
        .metrics-grid {{ display: table; width: 100%; margin-bottom: 24px; border-spacing: 8px; }}
        .metric-cell {{ display: table-cell; background: #f8fafc; padding: 14px; border-radius: 12px; border: 1px solid #e2e8f0; width: 33%; vertical-align: top; }}
        .metric-title {{ font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; margin-bottom: 4px; }}
        .metric-val {{ font-size: 16px; font-weight: 800; color: #0f172a; }}
        .metric-sub {{ font-size: 11px; color: #0ea5e9; font-weight: 600; margin-top: 2px; }}
        .section-title {{ font-size: 14px; font-weight: 800; color: #0f172a; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 12px; border-bottom: 2px solid #e2e8f0; padding-bottom: 6px; }}
        .recs-list {{ padding-left: 18px; margin: 0 0 24px 0; font-size: 13px; color: #334155; line-height: 1.5; }}
        .footer {{ background: #f1f5f9; padding: 20px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0; }}
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>AquaVision</h1>
          <p>Water Quality Intelligence Platform • Report #{analysis_id}</p>
        </div>
        <div class="content">
          <div class="score-box">
            <div class="score-num">{score}</div>
            <div class="score-label">Overall Purity Score</div>
            <div class="badge">{classification} • {purity_category}</div>
          </div>

          <div class="section-title">Predicted Water Parameters</div>
          <div class="metrics-grid">
            <div class="metric-cell">
              <div class="metric-title">Predicted pH</div>
              <div class="metric-val">{ph}</div>
              <div class="metric-sub">{ph_status}</div>
            </div>
            <div class="metric-cell">
              <div class="metric-title">Predicted TDS</div>
              <div class="metric-val">{tds} mg/L</div>
              <div class="metric-sub">{tds_status}</div>
            </div>
            <div class="metric-cell">
              <div class="metric-title">Temperature</div>
              <div class="metric-val">{temp} °C</div>
              <div class="metric-sub">Ambient</div>
            </div>
          </div>

          <div class="metrics-grid">
            <div class="metric-cell">
              <div class="metric-title">Turbidity</div>
              <div class="metric-val">{turbidity} NTU</div>
            </div>
            <div class="metric-cell">
              <div class="metric-title">Particle Count</div>
              <div class="metric-val">{particle_count}</div>
            </div>
            <div class="metric-cell">
              <div class="metric-title">Suspended Solids</div>
              <div class="metric-val">{suspended_solids} mg/L</div>
            </div>
          </div>

          <div class="section-title">AI Recommendations</div>
          <ul class="recs-list">
            {recs_html}
          </ul>
        </div>
        <div class="footer">
          This report was automatically generated for {recipient_email}.<br>
          © AquaVision Water Analysis Platform
        </div>
      </div>
    </body>
    </html>
    """

def _send_email_task(to_email, data):
    try:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = f"AquaVision Report #{data.get('analysis_id', '')} - Water Analysis Complete"
        msg["From"] = f"AquaVision Platform <{SMTP_USER}>"
        msg["To"] = to_email

        html_content = build_email_html(to_email, data)
        msg.attach(MIMEText(html_content, "html"))

        server = smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=10)
        server.starttls()
        server.login(SMTP_USER, SMTP_PASS)
        server.sendmail(SMTP_USER, to_email, msg.as_string())
        server.quit()
        print(f"[+] Email analysis report sent successfully to {to_email}")
    except Exception as e:
        print(f"[-] Failed to send email to {to_email}: {e}")

def send_analysis_report_async(to_email, data):
    if not to_email or "@" not in to_email:
        print("[-] Skipping email send: Invalid recipient email.")
        return
    thread = threading.Thread(target=_send_email_task, args=(to_email, data))
    thread.daemon = True
    thread.start()

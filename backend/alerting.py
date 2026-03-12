import os
import requests
import smtplib
from email.mime.text import MIMEText

class AlertingEngine:
    def __init__(self, webhook_url=os.getenv("ALERT_WEBHOOK_URL", None), 
                 smtp_server=os.getenv("SMTP_SERVER", None),
                 smtp_port=int(os.getenv("SMTP_PORT", "587")),
                 smtp_user=os.getenv("SMTP_USER", None),
                 smtp_pass=os.getenv("SMTP_PASS", None),
                 alert_email=os.getenv("ALERT_EMAIL", None)):
        self.webhook_url = webhook_url
        self.smtp_server = smtp_server
        self.smtp_port = smtp_port
        self.smtp_user = smtp_user
        self.smtp_pass = smtp_pass
        self.alert_email = alert_email
        
        self.last_alert_time = {}
        
    def trigger_alert(self, server_id: str, reason: str, level: str="Critical"):
        """
        Triggers an alert with a 5-minute debounce per server+level.
        """
        import time
        now = time.time()
        key = f"{server_id}_{level}"
        
        if key in self.last_alert_time and (now - self.last_alert_time[key]) < 300:
            return False
            
        self.last_alert_time[key] = now
        msg = f"[{level} ALERT] Server {server_id} - {reason}"
        
        if self.webhook_url:
            try:
                requests.post(self.webhook_url, json={"text": msg, "level": level, "server_id": server_id})
            except Exception as e:
                print(f"Webhook alert failed: {e}")
                
        if self.smtp_server and self.smtp_user and self.smtp_pass and self.alert_email:
            try:
                msg_mime = MIMEText(msg)
                msg_mime['Subject'] = f"GreenDC-AI Alert: {server_id} is {level}"
                msg_mime['From'] = self.smtp_user
                msg_mime['To'] = self.alert_email
                
                with smtplib.SMTP(self.smtp_server, self.smtp_port) as server:
                    server.starttls()
                    server.login(self.smtp_user, self.smtp_pass)
                    server.send_message(msg_mime)
            except Exception as e:
                print(f"Email alert failed: {e}")
                
        print(f"==> ALERT TRIGGERED: {msg}")
        return True

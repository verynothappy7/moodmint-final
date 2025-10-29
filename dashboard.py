# dashboard.py - Complete with Prediction Meter
import gradio as gr
import requests
import os
import shutil
import time

API = "http://localhost:5000"

def set_mode(mode, value):
    try:
        response = requests.post(f"{API}/setconfig", json={"mode": mode, "value": value})
        return response.json().get("status", "Error")
    except:
        return "Bot offline."

def set_port(port):
    try:
        response = requests.post(f"{API}/setport", json={"port": port})
        return response.json().get("status", "Error")
    except:
        return "Bot offline."

def set_loser_rewards(enabled, points, min_bets):
    try:
        response = requests.post(f"{API}/setconfig", json={
            "loser_rewards": enabled, 
            "loser_points": points, 
            "min_bets": min_bets
        })
        return response.json().get("status", "Error")
    except:
        return "Bot offline."

def start_booster(mood, minutes):
    try:
        response = requests.post(f"{API}/startbooster", json={
            "mood": mood, 
            "minutes": minutes
        })
        return response.json().get("status", "Error")
    except:
        return "Bot offline."

def get_booster_status():
    try:
        response = requests.get(f"{API}/booster")
        j = response.json()
        if j.get("active"):
            return (f"🚨 BOOSTER ACTIVE: {j['mood']} | {j['remaining']:.0f}s left\n"
                   f"Participants: {j['participants']} | Votes: {j['total_votes']}")
        else:
            return "No active booster"
    except:
        return "Bot offline."

def get_prediction_meter():
    """Get current prediction meter data"""
    try:
        response = requests.get(f"{API}/booster")
        j = response.json()
        if j.get("active"):
            yes_percent = j.get("yes_percent", 50)
            no_percent = j.get("no_percent", 50)
            yes_votes = j.get("yes_votes", 0)
            no_votes = j.get("no_votes", 0)
            
            return (f"{yes_percent:.0f}% YES ({yes_votes} votes)", 
                   f"{no_percent:.0f}% NO ({no_votes} votes)", 
                   yes_percent)
        else:
            return "No Active Prediction", "Start a booster to see votes", 50
    except:
        return "Bot Offline", "Check connection", 50

def update_affiliates(positive_links, negative_links, neutral_links):
    affiliates = {
        "positive": positive_links.splitlines() if positive_links else [],
        "negative": negative_links.splitlines() if negative_links else [],
        "neutral": neutral_links.splitlines() if neutral_links else []
    }
    try:
        response = requests.post(f"{API}/affiliates", json=affiliates)
        return response.json().get("status", "Error")
    except:
        return "Bot offline."

def get_stats():
    try:
        response = requests.get(f"{API}/mood")
        j = response.json()
        platforms = ", ".join(j.get('platforms', [])).upper()
        ad_status = "PAUSED" if j.get('ad_paused', False) else "ACTIVE"
        return (f"Platforms: {platforms} | Ads: {ad_status}\n"
                f"Mood: {j['recent_mood']}, Messages: {j['count']}\n"
                f"Ad: {j['ad']}\n"
                f"Meters: Hype={j['meters']['positive']}/10, "
                f"Rage={j['meters']['negative']}/10, Chill={j['meters']['neutral']}/10")
    except:
        return "Bot offline."

def upload_ad_files(positive_file, negative_file, neutral_file):
    os.makedirs("frontend/ads", exist_ok=True)
    
    uploaded = []
    
    if positive_file:
        try:
            ext = os.path.splitext(positive_file.name)[1]
            shutil.copy(positive_file.name, f"frontend/ads/hype_slots{ext}")
            uploaded.append(f"Positive ad: hype_slots{ext}")
        except Exception as e:
            return f"Error uploading positive file: {e}"
    
    if negative_file:
        try:
            ext = os.path.splitext(negative_file.name)[1]
            shutil.copy(negative_file.name, f"frontend/ads/rage_mode{ext}")
            uploaded.append(f"Negative ad: rage_mode{ext}")
        except Exception as e:
            return f"Error uploading negative file: {e}"
    
    if neutral_file:
        try:
            ext = os.path.splitext(neutral_file.name)[1]
            shutil.copy(neutral_file.name, f"frontend/ads/mobilegame{ext}")
            uploaded.append(f"Neutral ad: mobilegame{ext}")
        except Exception as e:
            return f"Error uploading neutral file: {e}"
    
    if uploaded:
        return "✅ Uploaded:\n" + "\n".join(uploaded)
    else:
        return "No files selected"

def check_existing_ads():
    ads_dir = "frontend/ads"
    if not os.path.exists(ads_dir):
        return "No ads folder found"
    
    files = os.listdir(ads_dir)
    existing = []
    
    for file in files:
        if "hype" in file.lower() or "positive" in file.lower():
            existing.append(f"✅ Positive: {file}")
        elif "rage" in file.lower() or "negative" in file.lower():
            existing.append(f"✅ Negative: {file}")
        elif "mobile" in file.lower() or "neutral" in file.lower() or "chill" in file.lower():
            existing.append(f"✅ Neutral: {file}")
        else:
            existing.append(f"❓ Other: {file}")
    
    return "\n".join(existing) if existing else "No ad files found"

with gr.Blocks(title="MoodMint Dashboard", theme=gr.themes.Soft()) as demo:
    gr.Markdown("# 🎮 MoodMint Dashboard")
    gr.Markdown("Control your mood-based ad system with real-time prediction meters!")

    with gr.Tab("⚙️ Bot Settings"):
        gr.Markdown("### Trigger Configuration")
        mode = gr.Dropdown(["time", "messages"], label="Trigger Mode", value="time")
        value = gr.Slider(10, 60, step=1, label="Trigger Value", value=30)
        set_mode_output = gr.Textbox(label="Configuration Status")
        set_mode_btn = gr.Button("Set Trigger Mode")
        set_mode_btn.click(set_mode, inputs=[mode, value], outputs=set_mode_output)

        gr.Markdown("### OBS Configuration")
        port = gr.Textbox(label="OBS WebSocket Port", value="4455")
        set_port_output = gr.Textbox(label="Port Status")
        set_port_btn = gr.Button("Set OBS Port")
        set_port_btn.click(set_port, inputs=port, outputs=set_port_output)

    with gr.Tab("🎰 Mood Booster & Prediction Meter"):
        gr.Markdown("### Timer-Based Chaos Engine")
        gr.Markdown("Start predictions and watch the live meter!")
        
        with gr.Row():
            booster_mood = gr.Dropdown(["hype", "rage", "chill"], label="Target Mood", value="hype")
            booster_minutes = gr.Slider(0.5, 4, step=0.5, label="Timer (minutes)", value=2)
        
        start_booster_output = gr.Textbox(label="Booster Status")
        start_booster_btn = gr.Button("🚨 START BOOSTER", variant="primary")
        start_booster_btn.click(start_booster, inputs=[booster_mood, booster_minutes], outputs=start_booster_output)
        
        gr.Markdown("### 📊 Live Prediction Meter")
        gr.Markdown("Real-time voting results - like your screenshot!")
        
        with gr.Row():
            with gr.Column():
                yes_display = gr.Textbox(label="🔵 YES Votes", value="50% YES (0 votes)", interactive=False)
            with gr.Column():
                no_display = gr.Textbox(label="🔴 NO Votes", value="50% NO (0 votes)", interactive=False)
        
        # Visual progress bar (blue to red like your image)
        prediction_progress = gr.Slider(
            0, 100, 
            value=50, 
            label="Prediction Split: Blue ← YES | NO → Red", 
            interactive=False,
            info="Drag shows the split percentage"
        )
        
        def update_meter():
            yes_text, no_text, yes_percent = get_prediction_meter()
            return yes_text, no_text, yes_percent
        
        with gr.Row():
            update_meter_btn = gr.Button("🔄 Refresh Meter", variant="secondary")
            auto_refresh = gr.Checkbox(label="Auto-refresh every 3s", value=False)
        
        update_meter_btn.click(update_meter, outputs=[yes_display, no_display, prediction_progress])
        
        gr.Markdown("### Auto Loser Rewards")
        with gr.Row():
            loser_rewards_enabled = gr.Checkbox(label="Enable Auto Loser Rewards", value=False)
            loser_points = gr.Slider(1, 10, label="Points per Loser", value=5)
            min_bets = gr.Slider(1, 5, label="Min Bets Required", value=3)
        
        loser_rewards_output = gr.Textbox(label="Loser Rewards Status")
        set_loser_btn = gr.Button("Set Loser Rewards")
        set_loser_btn.click(set_loser_rewards, 
                           inputs=[loser_rewards_enabled, loser_points, min_bets], 
                           outputs=loser_rewards_output)
        
        gr.Markdown("### Current Booster Status")
        booster_status_output = gr.Textbox(label="Active Booster", lines=3)
        check_booster_btn = gr.Button("Check Booster Status")
        check_booster_btn.click(get_booster_status, outputs=booster_status_output)

    with gr.Tab("📁 Upload Ads"):
        gr.Markdown("### Upload Your Ad Files")
        
        with gr.Row():
            with gr.Column():
                gr.Markdown("**Positive/Hype Ads** 🔥")
                positive_upload = gr.File(label="Upload Positive Ad", file_types=["video", "image"])
                
            with gr.Column():
                gr.Markdown("**Negative/Rage Ads** 😡")
                negative_upload = gr.File(label="Upload Negative Ad", file_types=["video", "image"])
                
            with gr.Column():
                gr.Markdown("**Neutral/Chill Ads** 😌")
                neutral_upload = gr.File(label="Upload Neutral Ad", file_types=["video", "image"])
        
        upload_status = gr.Textbox(label="Upload Status", lines=4)
        upload_btn = gr.Button("Upload Ad Files", variant="primary")
        upload_btn.click(upload_ad_files, 
                        inputs=[positive_upload, negative_upload, neutral_upload], 
                        outputs=upload_status)
        
        existing_ads_output = gr.Textbox(label="Current Ad Files", lines=6)
        check_ads_btn = gr.Button("Check Existing Ads")
        check_ads_btn.click(check_existing_ads, outputs=existing_ads_output)

    with gr.Tab("🔗 Affiliate Links"):
        gr.Markdown("### Manage Your Affiliate Links")
        positive_links = gr.Textbox(lines=3, label="Positive Mood Links", 
                                   placeholder="https://amazon.com/gaming-keyboard")
        negative_links = gr.Textbox(lines=3, label="Negative Mood Links", 
                                   placeholder="https://stressrelief.com")
        neutral_links = gr.Textbox(lines=3, label="Neutral Mood Links", 
                                  placeholder="https://mobile-game.app")
        update_affiliates_output = gr.Textbox(label="Affiliate Status")
        update_affiliates_btn = gr.Button("Save Affiliate Links")
        update_affiliates_btn.click(update_affiliates, 
                                   inputs=[positive_links, negative_links, neutral_links], 
                                   outputs=update_affiliates_output)

    with gr.Tab("📊 Live Stats"):
        gr.Markdown("### Real-Time Mood & Performance")
        mood_stats_output = gr.Textbox(label="Current Status", lines=6)
        check_stats_btn = gr.Button("Refresh Stats", variant="secondary")
        check_stats_btn.click(get_stats, outputs=mood_stats_output)

    with gr.Tab("❓ Help"):
        gr.Markdown("""
        ### MoodMint with Prediction Meter
        
        **How the Meter Works:**
        - Start a booster: `!startbooster hype 2`
        - Chat votes: `!hype` = YES vote, other commands = NO vote
        - Watch the meter: 50% Yes | 50% No (like your image!)
        - Blue section grows with YES votes
        - Red section grows with NO votes
        - Updates in real-time during predictions
        
        **Commands:**
        - `!startbooster hype 2` - Start 2-minute hype booster
        - `!hype` - Vote YES for hype booster
        - `!rage` - Vote YES for rage booster  
        - `!chill` - Vote YES for chill booster
        - `!points` - Check MoodMint points
        
        **For OBS Overlay:**
        Save the prediction_meter.html file and add as Browser Source
        """)

demo.launch()

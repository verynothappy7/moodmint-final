from twitchio.ext import commands
from nltk.sentiment.vader import SentimentIntensityAnalyzer
from flask import Flask, request, jsonify
import nltk
import asyncio
import time
import websocket
import json
import os
import random
import qrcode
import threading
from dotenv import load_dotenv
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError

load_dotenv()

if os.name == 'nt':  # Windows
    asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())

app = Flask(__name__)
nltk.download('vader_lexicon', quiet=True)
sid = SentimentIntensityAnalyzer()

VADER_LEXICON = {
    "pog": 0.7, "poggers": 0.8, "kappa": 0.0, "pepehands": -0.7,
    "feelsbadman": -0.7, "let's goooo": 0.8, "rage quit incoming": -0.8,
    "this is boring af": -0.6, "omg this game is lit": 0.8,
    "😂😂😂 that was hilarious": 0.7, "I hate this level so much": -0.8,
    "best stream ever": 0.8, "wholesome content": 0.7, "omg noob player": -0.6,
    "I'm so tired rn": -0.5, "Why is my build lagging so hard??": -0.7,
    "HELLO EVERYONE???": 0.0, "!ban troll123": 0.0, "🔥": 0.7, "😭": -0.6
}
sid.lexicon.update(VADER_LEXICON)

FALLBACK_ADS = {
    "positive": [("frontend/ads/hype_slots.mp4", "https://redbull.com/gaming?utm_source=moodmint")],
    "negative": [("frontend/ads/rage_mode.png", "https://stressrelief.com?utm_source=moodmint")],
    "neutral": [("frontend/ads/mobilegame.gif", "https://mobile-game.app?utm_source=moodmint")]
}

AFFILIATES_FILE = os.path.join(os.getcwd(), "streamer_affiliates.json")
POINTS_FILE = os.path.join(os.getcwd(), "viewer_points.json")
METERS_FILE = os.path.join(os.getcwd(), "mood_meters.json")
STREAMER_CONFIG_FILE = os.path.join(os.getcwd(), "streamer_config.json")
OBS_PORT = "4455"

YOUTUBE_API_SERVICE_NAME = "youtube"
YOUTUBE_API_VERSION = "v3"

def check_twitch_connection():
    """Check if Twitch credentials are available and valid"""
    token = os.getenv("TWITCH_OAUTH_TOKEN")
    channel = os.getenv("TWITCH_CHANNEL")
    if not token or not channel or token == "your_token_here":
        return False
    return True

def check_youtube_connection():
    """Check if YouTube API is available"""
    api_key = os.getenv("YOUTUBE_API_KEY")
    if not api_key or api_key == "your_youtube_api_key_here":
        return False
    try:
        service = build(YOUTUBE_API_SERVICE_NAME, YOUTUBE_API_VERSION, developerKey=api_key)
        service.search().list(part="snippet", q="test", maxResults=1).execute()
        return True
    except Exception as e:
        print(f"YouTube API test failed: {e}")
        return False

def get_available_platforms():
    """Determine which platforms are available"""
    platforms = []
    
    if check_twitch_connection():
        platforms.append("twitch")
        print("✅ Twitch: Available")
    else:
        print("❌ Twitch: Not configured or invalid credentials")
    
    if check_youtube_connection():
        platforms.append("youtube")
        print("✅ YouTube: Available")
    else:
        print("❌ YouTube: Not configured or invalid API key")
    
    return platforms

def load_json(path, default):
    try:
        with open(path, 'r') as f:
            return json.load(f)
    except:
        return default

def save_json(path, data):
    with open(path, 'w') as f:
        json.dump(data, f)

def generate_qr_code(url, filename):
    qr = qrcode.QRCode(version=1, box_size=10, border=4)
    qr.add_data(url)
    qr.make(fit=True)
    img = qr.make_image(fill_color="black", back_color="white")
    img.save(filename)

class MoodMintBot(commands.Bot):
    def __init__(self):
        # Check available platforms first
        self.available_platforms = get_available_platforms()
        
        if not self.available_platforms:
            print("❌ No platforms available! Check your .env file.")
            self.nick = "MoodMintBot"
        elif "twitch" in self.available_platforms:
            super().__init__(
                token=os.getenv("TWITCH_OAUTH_TOKEN"), 
                prefix='!', 
                initial_channels=[os.getenv("TWITCH_CHANNEL")]
            )
            print("🎮 Twitch bot initialized")
        else:
            self.nick = "MoodMintBot"
        
        # Enhanced config with booster features
        self.config = load_json(STREAMER_CONFIG_FILE, {
            "mode": "time", "value": 30, "cooldown": 15, "obs_port": OBS_PORT,
            "loser_rewards": False, "loser_points": 5, "min_bets": 3
        })
        
        self.messages = []
        self.message_count = 0
        self.last_ad_time = time.time()
        self.last_ad_trigger = 0
        self.points = load_json(POINTS_FILE, {})
        self.mood_meters = load_json(METERS_FILE, {"positive": 0, "negative": 0, "neutral": 0})
        
        # Booster system with prediction tracking
        self.active_booster = None
        self.ad_paused = False
        self.prediction_votes = {"yes": 0, "no": 0, "voters": []}
        
        self.ws = websocket.WebSocket()
        self.connect_obs()
        
        # Initialize YouTube if available
        self.youtube_service = None
        self.youtube_poll_task = None
        if "youtube" in self.available_platforms:
            self.youtube_service = self.build_youtube_service()
            if self.youtube_service:
                print("🔴 YouTube service initialized")

    def build_youtube_service(self):
        try:
            api_key = os.getenv("YOUTUBE_API_KEY")
            if not api_key:
                return None
            return build(YOUTUBE_API_SERVICE_NAME, YOUTUBE_API_VERSION, developerKey=api_key)
        except Exception as e:
            print(f"YouTube service failed: {e}")
            return None

    async def start_youtube_polling(self):
        if self.youtube_service:
            self.youtube_poll_task = asyncio.create_task(self.poll_youtube_chat())
            print("🔄 YouTube chat polling started")

    async def poll_youtube_chat(self):
        if not self.youtube_service:
            return
            
        live_chat_id = os.getenv("YOUTUBE_LIVE_CHAT_ID")
        if not live_chat_id or live_chat_id == "your_live_chat_id":
            print("❌ YouTube Live Chat ID not set in .env file")
            return
            
        while True:
            try:
                response = self.youtube_service.liveChatMessages().list(
                    liveChatId=live_chat_id,
                    part="snippet"
                ).execute()
                
                for item in response["items"]:
                    message_text = item["snippet"]["displayMessage"]
                    scores = sid.polarity_scores(message_text)
                    self.messages.append((message_text, scores['compound']))
                    self.message_count += 1
                    
                    user = item["snippet"]["authorDisplayName"]
                    if user not in self.points:
                        self.points[user] = {"points": 0, "predictions": []}
                    self.points[user]["points"] += 1
                    save_json(POINTS_FILE, self.points)
                    
                    # Track prediction votes for YouTube
                    if self.active_booster:
                        self.track_prediction_vote(user, message_text)
                    
                    current_time = time.time()
                    if (current_time - self.last_ad_trigger) < self.config["cooldown"]:
                        continue
                    
                    # Skip regular triggers during booster
                    if self.ad_paused:
                        continue
                        
                    if self.config["mode"] == "time" and current_time - self.last_ad_time >= self.config["value"]:
                        await self.process_moods(None)
                    elif self.config["mode"] == "messages" and self.message_count >= self.config["value"]:
                        await self.process_moods(None)
                
                await asyncio.sleep(5)
                
            except HttpError as e:
                print(f"YouTube API error: {e}")
                await asyncio.sleep(10)
            except Exception as e:
                print(f"YouTube polling error: {e}")
                await asyncio.sleep(10)

    def track_prediction_vote(self, user, message_text):
        """Track prediction votes based on user messages"""
        if not self.active_booster or user in self.prediction_votes["voters"]:
            return
        
        # Determine vote based on message content and booster mood
        target_mood = self.active_booster["mood"]
        message_lower = message_text.lower()
        
        # YES vote criteria
        yes_vote = False
        if target_mood == "positive" and any(cmd in message_lower for cmd in ["!hype", "pog", "let's go", "🔥"]):
            yes_vote = True
        elif target_mood == "negative" and any(cmd in message_lower for cmd in ["!rage", "pepehands", "mad", "angry"]):
            yes_vote = True
        elif target_mood == "neutral" and any(cmd in message_lower for cmd in ["!chill", "calm", "okay", "meh"]):
            yes_vote = True
        
        # Record the vote
        if yes_vote:
            self.prediction_votes["yes"] += 1
        else:
            self.prediction_votes["no"] += 1
        
        self.prediction_votes["voters"].append(user)

    def connect_obs(self):
        for attempt in range(5):
            try:
                self.ws.connect(f"ws://localhost:{self.config['obs_port']}", timeout=5)
                print(f"✅ Connected to OBS WebSocket on port {self.config['obs_port']}")
                threading.Thread(target=self.keep_alive, daemon=True).start()
                return True
            except Exception as e:
                print(f"OBS WebSocket connect attempt {attempt + 1} failed: {e}")
                time.sleep(1)
        print("❌ OBS WebSocket connection failed after 5 attempts. Overlays disabled.")
        return False

    def keep_alive(self):
        while self.ws.connected:
            try:
                self.ws.ping()
                time.sleep(3)
            except:
                print("Keep-alive ping failed, attempting reconnect")
                self.ws.close()
                self.connect_obs()

    async def event_ready(self):
        print(f'🚀 Connected as {self.nick}')
        if "youtube" in self.available_platforms:
            await self.start_youtube_polling()

    async def event_message(self, message):
        if message.echo:
            return
        
        # Check if booster ended
        if self.active_booster and time.time() >= self.active_booster["end_time"]:
            await self.end_booster(message.channel)
        
        scores = sid.polarity_scores(message.content)
        self.messages.append((message.content, scores['compound']))
        self.message_count += 1
        
        user = message.author.name
        if user not in self.points:
            self.points[user] = {"points": 0, "predictions": []}
        self.points[user]["points"] += 1
        save_json(POINTS_FILE, self.points)
        
        # Track prediction votes for Twitch
        if self.active_booster:
            self.track_prediction_vote(user, message.content)
        
        current_time = time.time()
        if (current_time - self.last_ad_trigger) < self.config["cooldown"]:
            return
        
        # Skip regular ad triggers during booster
        if self.ad_paused:
            return
            
        if self.config["mode"] == "time" and current_time - self.last_ad_time >= self.config["value"]:
            await self.process_moods(message.channel)
        elif self.config["mode"] == "messages" and self.message_count >= self.config["value"]:
            await self.process_moods(message.channel)

    async def end_booster(self, channel):
        """End booster and handle loser rewards"""
        if not self.active_booster:
            return
            
        mood = self.active_booster["mood"]
        meter_value = self.mood_meters.get(mood, 0)
        meter_filled = meter_value >= 10
        
        # Calculate final vote percentages
        total_votes = self.prediction_votes["yes"] + self.prediction_votes["no"]
        if total_votes > 0:
            yes_percent = (self.prediction_votes["yes"] / total_votes) * 100
            no_percent = (self.prediction_votes["no"] / total_votes) * 100
        else:
            yes_percent = no_percent = 50
        
        winning_outcome = "Yes" if meter_filled else "No"
        
        # Auto loser rewards
        if self.config.get("loser_rewards", False):
            losers_rewarded = 0
            for user, data in self.points.items():
                user_predictions = len(data.get("predictions", []))
                if user_predictions >= self.config["min_bets"]:
                    # Determine if user was on losing side
                    user_voted_yes = user in [v for v in self.prediction_votes["voters"] 
                                            if self.user_voted_yes(user)]
                    user_bet = "Yes" if user_voted_yes else "No"
                    
                    if user_bet != winning_outcome:
                        data["points"] += self.config["loser_points"]
                        losers_rewarded += 1
            
            save_json(POINTS_FILE, self.points)
            
            if losers_rewarded > 0 and channel:
                await channel.send(f"🎁 Auto-rewarded {losers_rewarded} losers with {self.config['loser_points']} points each!")
        
        # Trigger ad if meter filled
        if meter_filled:
            await self.process_moods(channel, forced_mood=mood)
        
        # Show final results
        if channel:
            await channel.send(f"🎰 Booster ended! Final: {yes_percent:.0f}% Yes, {no_percent:.0f}% No | {mood.upper()} meter: {meter_value}/10")
        
        # Reset booster state
        self.ad_paused = False
        self.active_booster = None
        self.prediction_votes = {"yes": 0, "no": 0, "voters": []}
        
        print(f"🎯 ADS RESUMED - Booster complete, meter: {meter_value}/10")

    def user_voted_yes(self, user):
        """Check if a user voted yes based on their messages during booster"""
        # This is a simplified check - in reality you'd track individual votes
        return user in self.active_booster.get("participants", [])

    async def process_moods(self, channel, forced_mood=None):
        # PAUSE ADS DURING BOOSTER
        if self.ad_paused:
            print("🚨 Ad paused during mood booster - flood in progress")
            return
            
        total = len(self.messages)
        if total == 0 and not forced_mood:
            return
        
        dominant_mood = forced_mood or ("neutral" if total < 10 and abs(sum(s for _, s in self.messages)/total) < 0.3 else
                                       "positive" if sum(s for _, s in self.messages)/total > 0.05 else
                                       "negative" if sum(s for _, s in self.messages)/total < -0.05 else "neutral")
        
        affiliates = load_json(AFFILIATES_FILE, {"positive": [], "negative": [], "neutral": []})
        ad_list = affiliates.get(dominant_mood, []) or [ad[1] for ad in FALLBACK_ADS[dominant_mood]]
        ad_url = random.choice(ad_list)
        ad_file = FALLBACK_ADS[dominant_mood][0][0] if not affiliates.get(dominant_mood) else f"frontend/ads/{dominant_mood}_qr.png"
        
        if affiliates.get(dominant_mood):
            generate_qr_code(ad_url, ad_file)
        
        if self.push_ad_to_obs(ad_file):
            if channel:
                await channel.send(f"💰 Mood minted! {ad_url} | !points to redeem")
            else:
                print(f"📺 YouTube: Would show ad - {ad_url}")
        
        print(f"🎯 MOOD ANALYSIS ({self.config['mode'].upper()}-BASED):\n"
              f"   Messages: {total}, Mood: {dominant_mood}, Ad: {ad_url}\n"
              f"   Meters: {self.mood_meters}")
        
        self.messages.clear()
        self.message_count = 0
        self.last_ad_time = time.time()
        self.last_ad_trigger = time.time()

    def push_ad_to_obs(self, ad_file):
        if not self.ws.connected:
            if not self.connect_obs():
                print("Skipping overlay: OBS not connected")
                return False
        try:
            ad_path = os.path.abspath(ad_file)
            if not os.path.exists(ad_path):
                print(f"Error: {ad_path} not found")
                return False
            
            self.ws.send(json.dumps({
                "op": 6,
                "d": {
                    "requestType": "SetSourceSettings",
                    "requestId": "ad-update",
                    "requestData": {
                        "sourceName": "MoodMintAd",
                        "sourceSettings": {"file": ad_path}
                    }
                }
            }))
            
            response = json.loads(self.ws.recv())
            if response.get("d", {}).get("requestStatus", {}).get("result", False):
                print(f"✅ Pushed overlay: {ad_file}")
            else:
                print(f"❌ Failed to push overlay: {response}")
                return False
            
            time.sleep(5)
            
            self.ws.send(json.dumps({
                "op": 6,
                "d": {
                    "requestType": "SetSourceVisibility",
                    "requestId": "ad-hide",
                    "requestData": {
                        "sourceName": "MoodMintAd",
                        "sourceVisible": False
                    }
                }
            }))
            
            print("✅ Overlay hidden")
            return True
            
        except Exception as e:
            print(f"❌ OBS WebSocket error: {e}")
            if "10053" in str(e):
                print("Connection aborted by host, likely firewall/antivirus. Reconnecting...")
            self.ws.close()
            self.connect_obs()
            return False

    @commands.command(name="startbooster")
    async def start_booster(self, ctx, mood: str, minutes: float):
        """Start timer-based mood booster with predictions"""
        if mood not in ["hype", "rage", "chill"]:
            await ctx.send("Use: !startbooster hype|rage|chill <0.5-4 minutes>")
            return
        
        if not 0.5 <= minutes <= 4:
            await ctx.send("Timer must be 0.5-4 minutes for optimal chaos")
            return
            
        if self.active_booster:
            await ctx.send("Booster already running! Wait for it to end.")
            return

        try:
            # Map mood names
            mood_map = {"hype": "positive", "rage": "negative", "chill": "neutral"}
            target_mood = mood_map[mood]
            
            # Create prediction ID (would use real Twitch API)
            prediction_id = f"pred_{int(time.time())}"
            
            # Track booster state
            self.active_booster = {
                "id": prediction_id,
                "mood": target_mood,
                "end_time": time.time() + (minutes * 60),
                "participants": []
            }
            self.ad_paused = True
            self.prediction_votes = {"yes": 0, "no": 0, "voters": []}
            
            # Reset target meter
            self.mood_meters[target_mood] = 0
            save_json(METERS_FILE, self.mood_meters)
            
            await ctx.send(f"🚨 MOOD BOOSTER STARTED! 🚨\n"
                          f"Prediction: Will {mood.upper()} meter hit 10 in {minutes} mins?\n"
                          f"SPAM !{mood} FOR YES! Other commands for NO!\n"
                          f"Watch the meter: 50% Yes | 50% No\n"
                          f"ADS PAUSED - Let the chaos begin!")
            
            print(f"🎰 Booster started: {mood} for {minutes} mins - ADS PAUSED")
            
        except Exception as e:
            await ctx.send(f"Failed to start booster: {e}")
            print(f"Booster error: {e}")

    @commands.command(name="hype")
    async def hype_vote(self, ctx):
        user = ctx.author.name
        if user not in self.points:
            self.points[user] = {"points": 0, "predictions": []}
        
        self.points[user]["points"] += 1
        self.mood_meters["positive"] = self.mood_meters.get("positive", 0) + 1
        save_json(POINTS_FILE, self.points)
        save_json(METERS_FILE, self.mood_meters)
        
        # Track as YES vote if hype booster is active
        if self.active_booster and self.active_booster["mood"] == "positive":
            if user not in self.prediction_votes["voters"]:
                self.prediction_votes["yes"] += 1
                self.prediction_votes["voters"].append(user)
                
                total_votes = self.prediction_votes["yes"] + self.prediction_votes["no"]
                yes_percent = (self.prediction_votes["yes"] / total_votes * 100) if total_votes > 0 else 50
                no_percent = 100 - yes_percent
                
                await ctx.send(f"🔥 {user} voted YES! Prediction: {yes_percent:.0f}% Yes | {no_percent:.0f}% No")
                return
        
        if self.mood_meters["positive"] >= 10 and not self.ad_paused:
            await self.process_moods(ctx.channel, forced_mood="positive")
            self.mood_meters["positive"] = 0
            save_json(METERS_FILE, self.mood_meters)
        
        meter_display = f"Meter: {self.mood_meters['positive']}/10"
        if self.active_booster and self.active_booster["mood"] == "positive":
            remaining = max(0, self.active_booster["end_time"] - time.time())
            meter_display += f" | BOOSTER: {remaining:.0f}s left!"
        
        await ctx.send(f"{user} voted hype! {meter_display}")

    @commands.command(name="rage")
    async def rage_vote(self, ctx):
        user = ctx.author.name
        if user not in self.points:
            self.points[user] = {"points": 0, "predictions": []}
        
        self.points[user]["points"] += 1
        self.mood_meters["negative"] = self.mood_meters.get("negative", 0) + 1
        save_json(POINTS_FILE, self.points)
        save_json(METERS_FILE, self.mood_meters)
        
        # Track as YES vote if rage booster is active
        if self.active_booster and self.active_booster["mood"] == "negative":
            if user not in self.prediction_votes["voters"]:
                self.prediction_votes["yes"] += 1
                self.prediction_votes["voters"].append(user)
                
                total_votes = self.prediction_votes["yes"] + self.prediction_votes["no"]
                yes_percent = (self.prediction_votes["yes"] / total_votes * 100) if total_votes > 0 else 50
                no_percent = 100 - yes_percent
                
                await ctx.send(f"😡 {user} voted YES! Prediction: {yes_percent:.0f}% Yes | {no_percent:.0f}% No")
                return
        
        if self.mood_meters["negative"] >= 10 and not self.ad_paused:
            await self.process_moods(ctx.channel, forced_mood="negative")
            self.mood_meters["negative"] = 0
            save_json(METERS_FILE, self.mood_meters)
        
        meter_display = f"Meter: {self.mood_meters['negative']}/10"
        if self.active_booster and self.active_booster["mood"] == "negative":
            remaining = max(0, self.active_booster["end_time"] - time.time())
            meter_display += f" | BOOSTER: {remaining:.0f}s left!"
        
        await ctx.send(f"{user} voted rage! {meter_display}")

    @commands.command(name="chill")
    async def chill_vote(self, ctx):
        user = ctx.author.name
        if user not in self.points:
            self.points[user] = {"points": 0, "predictions": []}
        
        self.points[user]["points"] += 1
        self.mood_meters["neutral"] = self.mood_meters.get("neutral", 0) + 1
        save_json(POINTS_FILE, self.points)
        save_json(METERS_FILE, self.mood_meters)
        
        # Track as YES vote if chill booster is active
        if self.active_booster and self.active_booster["mood"] == "neutral":
            if user not in self.prediction_votes["voters"]:
                self.prediction_votes["yes"] += 1
                self.prediction_votes["voters"].append(user)
                
                total_votes = self.prediction_votes["yes"] + self.prediction_votes["no"]
                yes_percent = (self.prediction_votes["yes"] / total_votes * 100) if total_votes > 0 else 50
                no_percent = 100 - yes_percent
                
                await ctx.send(f"😌 {user} voted YES! Prediction: {yes_percent:.0f}% Yes | {no_percent:.0f}% No")
                return
        
        if self.mood_meters["neutral"] >= 10 and not self.ad_paused:
            await self.process_moods(ctx.channel, forced_mood="neutral")
            self.mood_meters["neutral"] = 0
            save_json(METERS_FILE, self.mood_meters)
        
        meter_display = f"Meter: {self.mood_meters['neutral']}/10"
        if self.active_booster and self.active_booster["mood"] == "neutral":
            remaining = max(0, self.active_booster["end_time"] - time.time())
            meter_display += f" | BOOSTER: {remaining:.0f}s left!"
        
        await ctx.send(f"{user} voted chill! {meter_display}")

    @commands.command(name="points")
    async def check_points(self, ctx):
        user = ctx.author.name
        if user not in self.points:
            self.points[user] = {"points": 0, "predictions": []}
        
        points = self.points[user]["points"]
        await ctx.send(f"{user}, you have {points} MoodMint points!")

    @commands.command(name="moodprompt")
    async def mood_prompt(self, ctx, mood: str):
        if mood not in ["positive", "negative", "neutral"]:
            await ctx.send("Use: !moodprompt positive|negative|neutral")
            return
        prompts = {
            "positive": "Chat, what's your hype moment in this game?",
            "negative": "What's got you raging right now?",
            "neutral": "What's a chill game you'd recommend?"
        }
        await ctx.send(prompts[mood])

# Flask API Routes
@app.route('/setconfig', methods=['POST'])
def set_config_api():
    data = request.json
    
    if 'mode' in data and 'value' in data:
        mode, value = data['mode'], data['value']
        if mode not in ['time', 'messages'] or (mode == 'time' and not 10 <= value <= 60) or (mode == 'messages' and not 20 <= value <= 50):
            return jsonify({"status": "Invalid mode/value"}), 400
        bot.config.update({"mode": mode, "value": value})
    
    if 'loser_rewards' in data:
        bot.config['loser_rewards'] = data['loser_rewards']
    if 'loser_points' in data:
        bot.config['loser_points'] = data['loser_points']
    if 'min_bets' in data:
        bot.config['min_bets'] = data['min_bets']
    
    save_json(STREAMER_CONFIG_FILE, bot.config)
    return jsonify({"status": f"Config updated: loser rewards {bot.config.get('loser_rewards', False)}"})

@app.route('/startbooster', methods=['POST'])
def start_booster_api():
    data = request.json
    mood = data.get('mood', 'hype')
    minutes = data.get('minutes', 2)
    
    bot.pending_booster = {"mood": mood, "minutes": minutes}
    return jsonify({"status": f"Booster queued: {mood} for {minutes} mins"})

@app.route('/booster', methods=['GET'])
def get_booster_status():
    if bot.active_booster:
        remaining = max(0, bot.active_booster["end_time"] - time.time())
        total_votes = bot.prediction_votes["yes"] + bot.prediction_votes["no"]
        
        return jsonify({
            "active": True,
            "mood": bot.active_booster["mood"],
            "remaining": remaining,
            "participants": len(bot.active_booster.get("participants", [])),
            "yes_votes": bot.prediction_votes["yes"],
            "no_votes": bot.prediction_votes["no"],
            "total_votes": total_votes,
            "yes_percent": (bot.prediction_votes["yes"] / total_votes * 100) if total_votes > 0 else 50,
            "no_percent": (bot.prediction_votes["no"] / total_votes * 100) if total_votes > 0 else 50
        })
    else:
        return jsonify({"active": False, "yes_percent": 50, "no_percent": 50})

@app.route('/setport', methods=['POST'])
def set_port_api():
    data = request.json
    port = data.get('port', OBS_PORT)
    bot.config["obs_port"] = port
    save_json(STREAMER_CONFIG_FILE, bot.config)
    bot.ws.close()
    bot.connect_obs()
    return jsonify({"status": f"OBS port set to {port}"})

@app.route('/mood', methods=['GET'])
def get_mood_api():
    mood = "neutral" if not bot.messages else (
        "positive" if sum(s for _, s in bot.messages)/len(bot.messages) > 0.05 else
        "negative" if sum(s for _, s in bot.messages)/len(bot.messages) < -0.05 else "neutral"
    )
    affiliates = load_json(AFFILIATES_FILE, {"positive": [], "negative": [], "neutral": []})
    ad_url = random.choice(affiliates.get(mood, []) or [ad[1] for ad in FALLBACK_ADS[mood]])
    return jsonify({
        "recent_mood": mood, 
        "count": len(bot.messages), 
        "ad": ad_url, 
        "meters": bot.mood_meters,
        "platforms": bot.available_platforms,
        "ad_paused": bot.ad_paused
    })

@app.route('/affiliates', methods=['POST'])
def set_affiliates_api():
    data = request.json
    affiliates = {
        "positive": data.get("positive", []),
        "negative": data.get("negative", []),
        "neutral": data.get("neutral", [])
    }
    save_json(AFFILIATES_FILE, affiliates)
    return jsonify({"status": "Affiliates updated"})

# Main execution
if __name__ == "__main__":
    print("🚀 Starting MoodMint Bot...")
    
    bot = MoodMintBot()
    
    if not bot.available_platforms:
        print("❌ Cannot start: No platforms configured")
        print("💡 Check your .env file and add:")
        print("   - TWITCH_OAUTH_TOKEN and TWITCH_CHANNEL for Twitch")
        print("   - YOUTUBE_API_KEY for YouTube")
        print("   - YOUTUBE_LIVE_CHAT_ID for YouTube (during live stream)")
        exit(1)
    
    print(f"🎯 Running on: {', '.join(bot.available_platforms).upper()}")
    
    # Start Flask API
    def run_flask():
        app.run(port=5000, debug=False)
    
    threading.Thread(target=run_flask, daemon=True).start()
    
    # Run bot
    if "twitch" in bot.available_platforms:
        bot.run()
    else:
        print("🔄 Running YouTube-only mode...")
        try:
            import asyncio
            loop = asyncio.new_event_loop()
            asyncio.set_event_loop(loop)
            loop.run_until_complete(bot.start_youtube_polling())
            loop.run_forever()
        except KeyboardInterrupt:
            print("👋 Bot stopped")

class MoodMintBot(commands.Bot):
    def __init__(self):
        # Check available platforms first
        self.available_platforms = get_available_platforms()
        
        if not self.available_platforms:
            print("❌ No platforms available! Check your .env file.")
            return
        
        # Initialize Twitch if available
        if "twitch" in self.available_platforms:
            super().__init__(
                token=os.getenv("TWITCH_OAUTH_TOKEN"), 
                prefix='!', 
                initial_channels=[os.getenv("TWITCH_CHANNEL")]
            )
            print("🎮 Twitch bot initialized")
        else:
            # Create dummy bot if no Twitch
            self.nick = "MoodMintBot"
        
        self.config = {"mode": "time", "value": 30, "cooldown": 15, "obs_port": OBS_PORT}
        self.messages = []
        self.message_count = 0
        self.last_ad_time = time.time()
        self.last_ad_trigger = 0
        self.points = load_points()
        self.mood_meters = load_meters()
        self.ws = websocket.WebSocket()
        self.connect_obs()
        
        # Initialize YouTube if available
        if "youtube" in self.available_platforms:
            self.youtube_service = self.build_youtube_service()
            if self.youtube_service:
                self.youtube_poll_task = asyncio.get_event_loop().create_task(self.poll_youtube_chat())
                print("🔴 YouTube chat polling started")
        else:
            self.youtube_service = None
            print("🔴 YouTube not available")

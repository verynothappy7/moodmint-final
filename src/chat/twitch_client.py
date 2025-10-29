# File: src/chat/twitch_client.py

import sys
import asyncio
# Use the SelectorEventLoop on Windows to satisfy aiodns requirements
if sys.platform.startswith("win"):
    asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())

import os
import signal
from dotenv import load_dotenv
from twitchio.ext import commands

from src.mood.collective_analyzer import ConfigurableMoodAnalyzer

load_dotenv()

TOKEN   = os.getenv("TWITCH_OAUTH_TOKEN")
NICK    = os.getenv("TWITCH_BOT_NICK")
CHANNEL = os.getenv("TWITCH_CHANNEL")

TRIGGER_MODE  = os.getenv("TRIGGER_MODE", "time")
TRIGGER_VALUE = int(os.getenv("TRIGGER_VALUE", "30"))
COOLDOWN_SEC  = int(os.getenv("COOLDOWN_SEC", "15"))

analyzer = ConfigurableMoodAnalyzer(
    mode=TRIGGER_MODE,
    value=TRIGGER_VALUE,
    cooldown=COOLDOWN_SEC
)

class ChatBot(commands.Bot):
    def __init__(self):
        super().__init__(
            token=TOKEN,
            prefix="!",
            initial_channels=[CHANNEL]
        )
        signal.signal(signal.SIGINT, lambda *_: asyncio.get_event_loop().stop())

    async def event_ready(self):
        print(f"🚀 Connected as {self.nick} to {CHANNEL}")

    async def event_message(self, message):
        if message.echo:
            return
        analyzer.process(message.content)

if __name__ == "__main__":
    bot = ChatBot()
    bot.run()

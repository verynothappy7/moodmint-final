# File: tests/configurable_simulator.py

import asyncio
import json
import random
import signal
import sys
import time
from collections import deque
from pathlib import Path
from typing import Dict, List

from src.nlp.vader_analyzer import VaderAnalyzer
from src.ads.ad_mapper import AdMapper

# Optional: load Ollama-generated chat log; fall back to built-in pool if missing
CHAT_LOG = Path(__file__).parent / "fixtures" / "chaotic_chat.jsonl"
try:
    with open(CHAT_LOG, encoding="utf-8") as f:
        CHAT_POOL = [json.loads(line)["message"] for line in f]
except FileNotFoundError:
    CHAT_POOL = [
        "POGGERS", "KEKW", "5Head", "pepehands", "MonkaS", "LETS GOOO",
        "this is insane!", "boring...", "HYPE HYPE", "feelsbadman",
        "EZ Clap", "WeirdChamp", "actually good", "terrible play",
        "PepeLaugh", "sadge", "Kreygasm", "ResidentSleeper"
    ]


class ConfigurableMoodAnalyzer:
    def __init__(self, mode: str, value: int, cooldown: int):
        """
        mode: "time" or "messages"
        value: seconds (if mode=="time") or message count (if mode=="messages")
        cooldown: minimum seconds between ad triggers
        """
        self.mode = mode
        self.value = value
        self.cooldown = cooldown

        self.sid = VaderAnalyzer()
        self.mapper = AdMapper()

        self.buffer = deque()
        self.last_trigger = 0
        self.count_since_last = 0

    def process(self, message: str) -> None:
        now = time.time()
        # Analyze sentiment
        score = self.sid.analyze(message)["compound"]
        self.buffer.append((now, score))
        self.count_since_last += 1

        # Clean old entries (keep last 5 min)
        cutoff = now - 300
        while self.buffer and self.buffer[0][0] < cutoff:
            self.buffer.popleft()

        # Check if cooldown allows new trigger
        if now - self.last_trigger < self.cooldown:
            return

        # Determine if trigger condition met
        if self.mode == "time":
            if now - self.last_trigger < self.value:
                return
            recent = [s for t, s in self.buffer if t >= now - self.value]
        else:  # messages
            if self.count_since_last < self.value:
                return
            recent = [s for _, s in list(self.buffer)[-self.value:]]

        if len(recent) < 5:
            return

        # Balanced analysis
        avg = sum(recent) / len(recent)
        if avg > 0.05:
            mood = "positive"
        elif avg < -0.05:
            mood = "negative"
        else:
            mood = "neutral"

        ads = self.mapper.get_ads(mood)
        self._report(now, len(recent), avg, mood, ads)

        # Reset
        self.last_trigger = now
        self.count_since_last = 0

    def _report(self, now, n, avg, mood, ads):
        print(f"\n🎯 BALANCED MOOD ANALYSIS ({self.mode.upper()}-BASED):")
        print(f"   Trigger every {self.value} {'seconds' if self.mode=='time' else 'messages'}")
        print(f"   Messages analyzed: {n}")
        print(f"   Average sentiment: {avg:.3f} (±0.05 threshold)")
        print(f"   Final mood: {mood} → Ads: {ads}")
        print("=" * 60)


async def main(mode: str, value: int, cooldown: int):
    analyzer = ConfigurableMoodAnalyzer(mode, value, cooldown)
    keep_running = True

    def stop(*_):
        nonlocal keep_running
        keep_running = False

    signal.signal(signal.SIGINT, stop)

    count = 0
    print(f"Starting simulator: mode={mode}, value={value}, cooldown={cooldown}")
    while keep_running:
        burst = random.randint(1, 8)
        for _ in range(burst):
            if not keep_running:
                break
            msg = random.choice(CHAT_POOL)
            count += 1
            analyzer.process(msg)
            print(f"[{count:4d}] {msg}")
            await asyncio.sleep(random.uniform(0.05, 0.3))
        await asyncio.sleep(random.uniform(0.1, 2.0))

    print(f"\nSimulator stopped after {count} messages.")


if __name__ == "__main__":
    # Usage examples:
    #   python -m tests.configurable_simulator mode=time value=30 cooldown=15
    #   python -m tests.configurable_simulator mode=messages value=50 cooldown=15
    args = {k: v for arg in sys.argv[1:] for k, v in [arg.split("=", 1)]}
    mode = args.get("mode", "time")
    value = int(args.get("value", 30 if mode == "time" else 50))
    cooldown = int(args.get("cooldown", 15))
    asyncio.run(main(mode, value, cooldown))

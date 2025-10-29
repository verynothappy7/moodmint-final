import asyncio
import json
import random
import signal
import sys
from pathlib import Path
from typing import List, Dict
from collections import deque
import time

from src.nlp.vader_analyzer import VaderAnalyzer
from src.ads.ad_mapper import AdMapper

CHAT_LOG = Path(__file__).parent / "fixtures" / "chaotic_chat.jsonl"

class CollectiveMoodAnalyzer:
    def __init__(self, window_seconds=30, min_messages=20):
        self.analyzer = VaderAnalyzer()
        self.ad_mapper = AdMapper()
        self.window_seconds = window_seconds
        self.min_messages = min_messages
        
        # Store messages with timestamps
        self.message_buffer = deque()
        self.last_ad_trigger = 0
        
    def process_message(self, message: str) -> bool:
        """Process a single message and return True if ads should be triggered"""
        now = time.time()
        
        # Add message to buffer with timestamp
        scores = self.analyzer.analyze(message)
        self.message_buffer.append({
            'timestamp': now,
            'compound': scores['compound'],
            'message': message
        })
        
        # Remove old messages outside window
        cutoff = now - self.window_seconds
        while self.message_buffer and self.message_buffer[0]['timestamp'] < cutoff:
            self.message_buffer.popleft()
            
        # Check if we should trigger ads
        if len(self.message_buffer) >= self.min_messages:
            return self._analyze_collective_mood(now)
        
        return False
    
    def _analyze_collective_mood(self, now: float) -> bool:
        """Analyze collective mood and decide if ads should be triggered"""
        # Don't trigger ads too frequently
        if now - self.last_ad_trigger < 15:  # Wait at least 15 seconds between ad triggers
            return False
            
        compounds = [msg['compound'] for msg in self.message_buffer]
        avg_compound = sum(compounds) / len(compounds)
        
        # Determine collective mood
        if avg_compound > 0.1:
            mood = "positive"
        elif avg_compound < -0.1:
            mood = "negative"
        else:
            mood = "neutral"
            
        # Get ads for the collective mood
        ads = self.ad_mapper.get_ads(mood)
        
        print(f"\n🎯 COLLECTIVE MOOD ANALYSIS:")
        print(f"   Window: {len(self.message_buffer)} messages over {self.window_seconds}s")
        print(f"   Average sentiment: {avg_compound:.3f} → {mood}")
        print(f"   Triggered ads: {ads}")
        print(f"   " + "="*50)
        
        self.last_ad_trigger = now
        return True

async def run_chaotic_simulator():
    """Generate truly chaotic chat patterns and analyze collective sentiment"""
    
    # Load diverse chat patterns (you'll generate these with Ollama)
    try:
        with open(CHAT_LOG, encoding="utf-8") as f:
            chat_pool = [json.loads(line)["message"] for line in f]
    except FileNotFoundError:
        # Fallback chaotic patterns if file doesn't exist
        chat_pool = [
            "omg this is insane!", "wtf just happened", "POGGERS", "ResidentSleeper",
            "this stream is lit", "boring...", "KEKW", "5Head play", "pepehands",
            "LETS GOOO", "MonkaS", "EZ Clap", "sadge", "Kreygasm", "4Head",
            "actually good", "terrible rng", "unlucky", "based", "cringe",
            "PepeLaugh", "WeirdChamp", "no cap", "fr fr", "skill issue"
        ]
    
    mood_analyzer = CollectiveMoodAnalyzer(window_seconds=30, min_messages=25)
    keep_running = True
    
    def shutdown():
        nonlocal keep_running
        keep_running = False
        
    signal.signal(signal.SIGINT, lambda *_: shutdown())
    
    print("🚀 Starting chaotic chat simulator with collective mood analysis...")
    print("   Press Ctrl+C to stop\n")
    
    message_count = 0
    while keep_running:
        # Generate truly random chat bursts (mimics real Twitch chaos)
        burst_size = random.randint(1, 8)  # Random burst of 1-8 messages
        burst_delay = random.uniform(0.1, 2.0)  # Random delays between bursts
        
        for _ in range(burst_size):
            if not keep_running:
                break
                
            message = random.choice(chat_pool)
            message_count += 1
            
            # Process message and check if ads should trigger
            should_trigger_ads = mood_analyzer.process_message(message)
            
            print(f"[{message_count:4d}] {message}")
            
            # Small delay between messages in a burst
            await asyncio.sleep(random.uniform(0.05, 0.3))
        
        # Wait between bursts
        await asyncio.sleep(burst_delay)
    
    print(f"\nSimulator stopped after {message_count} messages.")

if __name__ == "__main__":
    asyncio.run(run_chaotic_simulator())

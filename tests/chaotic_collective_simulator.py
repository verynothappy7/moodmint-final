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

class ConfigurableMoodAnalyzer:
    def __init__(self, trigger_mode="time", trigger_value=30, cooldown_sec=15):
        """
        trigger_mode: "time" or "messages"
        trigger_value: seconds (for time) or message count (for messages)
        """
        self.analyzer = VaderAnalyzer()
        self.ad_mapper = AdMapper()
        self.trigger_mode = trigger_mode
        self.trigger_value = trigger_value
        self.cooldown_sec = cooldown_sec
        
        # Enhanced sentiment thresholds
        self.positive_threshold = 0.1
        self.negative_threshold = -0.1
        
        # Message buffer with timestamps
        self.message_buffer = deque()
        self.last_ad_trigger = 0
        self.messages_since_last_ad = 0
        
    def process_message(self, message: str) -> bool:
        """Process message and return True if ads should be triggered"""
        now = time.time()
        
        # Analyze sentiment
        scores = self.analyzer.analyze(message)
        compound = scores['compound']
        
        # Add to buffer
        self.message_buffer.append({
            'timestamp': now,
            'compound': compound,
            'message': message
        })
        
        self.messages_since_last_ad += 1
        
        # Clean old messages (keep last 5 minutes max)
        cutoff = now - 300  # 5 minutes
        while self.message_buffer and self.message_buffer[0]['timestamp'] < cutoff:
            self.message_buffer.popleft()
        
        # Check trigger conditions
        return self._should_trigger_ads(now)
    
    def _should_trigger_ads(self, now: float) -> bool:
        """Check if ads should be triggered based on streamer's settings"""
        
        # Cooldown check
        if now - self.last_ad_trigger < self.cooldown_sec:
            return False
        
        # Check trigger condition
        should_trigger = False
        
        if self.trigger_mode == "time":
            # Time-based: trigger every X seconds
            if now - self.last_ad_trigger >= self.trigger_value:
                should_trigger = True
                
        elif self.trigger_mode == "messages":
            # Message-based: trigger every X messages
            if self.messages_since_last_ad >= self.trigger_value:
                should_trigger = True
        
        if should_trigger and len(self.message_buffer) >= 5:  # Minimum 5 messages
            return self._analyze_and_trigger_ads(now)
        
        return False
    
    def _analyze_and_trigger_ads(self, now: float) -> bool:
        """Analyze collective mood with enhanced detection"""
        
        # Get recent messages based on trigger mode
        if self.trigger_mode == "time":
            # Use messages from the trigger window
            cutoff = now - self.trigger_value
            recent_messages = [msg for msg in self.message_buffer if msg['timestamp'] >= cutoff]
        else:
            # Use last N messages
            recent_messages = list(self.message_buffer)[-self.trigger_value:]
        
        if len(recent_messages) < 5:
            return False
        
        compounds = [msg['compound'] for msg in recent_messages]
        
        # Enhanced mood detection
        avg_compound = sum(compounds) / len(compounds)
        
        # Count strong sentiments
        strong_positive = sum(1 for c in compounds if c > 0.5)
        strong_negative = sum(1 for c in compounds if c < -0.5)
        positive_msgs = sum(1 for c in compounds if c > 0.1)
        negative_msgs = sum(1 for c in compounds if c < -0.1)
        
        total_msgs = len(compounds)
        positive_ratio = positive_msgs / total_msgs
        negative_ratio = negative_msgs / total_msgs
        
        # Determine mood with enhanced logic
        if strong_positive >= 3 or positive_ratio > 0.6 or avg_compound > self.positive_threshold:
            mood = "positive"
        elif strong_negative >= 3 or negative_ratio > 0.6 or avg_compound < self.negative_threshold:
            mood = "negative"
        else:
            mood = "neutral"
        
        # Get ads
        ads = self.ad_mapper.get_ads(mood)
        
        # Display analysis
        print(f"\n🎯 COLLECTIVE MOOD ANALYSIS ({self.trigger_mode.upper()}-BASED):")
        print(f"   Trigger: Every {self.trigger_value} {'seconds' if self.trigger_mode == 'time' else 'messages'}")
        print(f"   Analyzed: {len(recent_messages)} messages")
        print(f"   Average sentiment: {avg_compound:.3f}")
        print(f"   Strong positive: {strong_positive}, Strong negative: {strong_negative}")
        print(f"   Positive ratio: {positive_ratio:.1%}, Negative ratio: {negative_ratio:.1%}")
        print(f"   Final mood: {mood} → Ads: {ads}")
        print(f"   " + "="*60)
        
        # Reset counters
        self.last_ad_trigger = now
        self.messages_since_last_ad = 0
        
        return True

async def run_configurable_simulator(trigger_mode="time", trigger_value=30, cooldown=15):
    """Run simulator with configurable trigger settings"""
    
    # Load chaotic chat patterns
    try:
        with open(CHAT_LOG, encoding="utf-8") as f:
            chat_pool = [json.loads(line)["message"] for line in f]
    except FileNotFoundError:
        chat_pool = [
            "POGGERS", "KEKW", "5Head", "pepehands", "MonkaS", "LETS GOOO",
            "this is insane!", "boring...", "HYPE HYPE", "feelsbadman",
            "EZ Clap", "WeirdChamp", "actually good", "terrible play",
            "PepeLaugh", "sadge", "Kreygasm", "ResidentSleeper"
        ]
    
    mood_analyzer = ConfigurableMoodAnalyzer(
        trigger_mode=trigger_mode, 
        trigger_value=trigger_value, 
        cooldown_sec=cooldown
    )
    
    keep_running = True
    signal.signal(signal.SIGINT, lambda *_: setattr(locals(), 'keep_running', False))
    
    print(f"🚀 Starting configurable mood simulator:")
    print(f"   Mode: {trigger_mode.upper()}-based triggers")
    print(f"   Frequency: Every {trigger_value} {'seconds' if trigger_mode == 'time' else 'messages'}")
    print(f"   Cooldown: {cooldown} seconds")
    print(f"   Press Ctrl+C to stop\n")
    
    message_count = 0
    while keep_running:
        # Generate chaotic bursts
        burst_size = random.randint(1, 8)
        burst_delay = random.uniform(0.1, 2.0)
        
        for _ in range(burst_size):
            if not keep_running:
                break
            
            message = random.choice(chat_pool)
            message_count += 1
            
            # Process message
            mood_analyzer.process_message(message)
            print(f"[{message_count:4d}] {message}")
            
            await asyncio.sleep(random.uniform(0.05, 0.3))
        
        await asyncio.sleep(burst_delay)
    
    print(f"\nSimulator stopped after {message_count} messages.")

if __name__ == "__main__":
    # Parse command line arguments
    # Usage: python configurable_simulator.py mode=time value=20 cooldown=10
    # Usage: python configurable_simulator.py mode=messages value=50 cooldown=15
    
    args = {}
    for arg in sys.argv[1:]:
        if "=" in arg:
            key, val = arg.split("=", 1)
            if key in ["value", "cooldown"]:
                args[key] = int(val)
            else:
                args[key] = val
    
    trigger_mode = args.get("mode", "time")
    trigger_value = args.get("value", 30 if trigger_mode == "time" else 50)
    cooldown = args.get("cooldown", 15)
    
    asyncio.run(run_configurable_simulator(trigger_mode, trigger_value, cooldown))

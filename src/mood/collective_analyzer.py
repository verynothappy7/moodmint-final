import time
from collections import deque
from typing import Deque, Tuple
from src.nlp.vader_analyzer import VaderAnalyzer
from src.ads.ad_mapper import AdMapper

class ConfigurableMoodAnalyzer:
    def __init__(self, mode: str, value: int, cooldown: int):
        self.mode = mode
        self.value = value
        self.cooldown = cooldown
        self.sid = VaderAnalyzer()
        self.mapper = AdMapper()
        self.buffer: Deque[Tuple[float, float]] = deque()
        self.last_trigger = 0.0
        self.count_since_last = 0

    def process(self, message: str) -> None:
        now = time.time()
        score = self.sid.analyze(message)["compound"]
        self.buffer.append((now, score))
        self.count_since_last += 1
        cutoff = now - 300
        while self.buffer and self.buffer[0][0] < cutoff:
            self.buffer.popleft()
        if now - self.last_trigger < self.cooldown:
            return
        if self.mode == "time":
            if now - self.last_trigger < self.value:
                return
            recent = [s for t, s in self.buffer if t >= now - self.value]
        else:
            if self.count_since_last < self.value:
                return
            recent = [s for _, s in list(self.buffer)[-self.value:]]
        if len(recent) < 5:
            return
        avg = sum(recent) / len(recent)
        mood = "positive" if avg > 0.05 else "negative" if avg < -0.05 else "neutral"
        ads = self.mapper.get_ads(mood)
        self._report(mood, len(recent), avg, ads)
        self.last_trigger = now
        self.count_since_last = 0

    def _report(self, mood: str, n: int, avg: float, ads: list) -> None:
        print(f"\n🎯 BALANCED MOOD ANALYSIS ({self.mode.upper()}-BASED):")
        print(f"   Trigger every {self.value} "
              f"{'seconds' if self.mode=='time' else 'messages'}")
        print(f"   Messages analyzed: {n}")
        print(f"   Average sentiment: {avg:.3f} (±0.05 threshold)")
        print(f"   Final mood: {mood} → Ads: {ads}")
        print("=" * 60)

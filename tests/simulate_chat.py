import asyncio
import json
import random
import time
from pathlib import Path

from src.nlp.vader_analyzer import VaderAnalyzer
from src.ads.ad_mapper import AdMapper

CHAT_LOG = Path(__file__).parent / "fixtures" / "chaotic_chat.jsonl"

async def stream_chat(rate_per_sec: float, duration_sec: float):
    """
    Simulate streaming chat messages at given average rate for a duration.
    """
    analyzer = VaderAnalyzer()
    ad_mapper = AdMapper()
    start = time.time()
    msgs_processed = 0
    batch = []

    async def process_batch(batch_msgs):
        # Aggregate sentiments for the batch
        scores = [analyzer.analyze(m)["compound"] for m in batch_msgs]
        avg_compound = sum(scores) / len(scores)
        if avg_compound > 0.05:
            mood = "positive"
        elif avg_compound < -0.05:
            mood = "negative"
        else:
            mood = "neutral"
        ads = ad_mapper.get_ads(mood)
        print(f"[Batch {int(time.time()-start)}s] count={len(batch_msgs)} avg={avg_compound:.2f} mood={mood} ads={ads}")

    with open(CHAT_LOG, "r", encoding="utf-8") as f:
        lines = f.readlines()

    interval = 1.0 / rate_per_sec  # seconds between messages
    for line in lines:
        if time.time() - start > duration_sec:
            break
        data = json.loads(line)
        msg = data["message"]
        # Simulate chaotic timing
        await asyncio.sleep(interval * random.uniform(0.5, 1.5))
        batch.append(msg)
        msgs_processed += 1

        # Process batch every 10 messages
        if len(batch) >= 10:
            await process_batch(batch)
            batch.clear()

    # Process any remaining messages
    if batch:
        await process_batch(batch)

    print(f"Simulation complete: processed {msgs_processed} messages.")

if __name__ == "__main__":
    # Simulate ~2 messages/sec for 60 seconds
    asyncio.run(stream_chat(rate_per_sec=2.0, duration_sec=60.0))

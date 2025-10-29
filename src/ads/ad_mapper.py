import json
from pathlib import Path
from typing import List

RULES_FILE = Path(__file__).parent / "ad_rules.json"

class AdMapper:
    def __init__(self):
        with open(RULES_FILE, "r") as f:
            self.rules = json.load(f)

    def get_ads(self, sentiment: str) -> List[str]:
        return self.rules.get(sentiment, [])

# Usage
if __name__ == "__main__":
    mapper = AdMapper()
    ads = mapper.get_ads("positive")
    print("Ads for positive sentiment:", ads)

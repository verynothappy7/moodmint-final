import json
import pytest

from src.nlp.vader_analyzer import VaderAnalyzer
from src.ads.ad_mapper import AdMapper

# Load test cases
with open("tests/fixtures/sample_chats.json", "r") as f:
    TEST_CASES = json.load(f)

analyzer = VaderAnalyzer()
ad_mapper = AdMapper()

@pytest.mark.parametrize("case", TEST_CASES)
def test_sentiment_and_ad_mapping(case):
    text = case["message"]
    expected_mood = case["expected_mood"]

    # 1) Analyze sentiment
    scores = analyzer.analyze(text)
    compound = scores["compound"]
    if compound > 0.05:
        mood = "positive"
    elif compound < -0.05:
        mood = "negative"
    else:
        mood = "neutral"

    # Verify mood matches expectation
    assert mood == expected_mood, f"Expected mood {expected_mood} but got {mood} for '{text}'"

    # 2) Verify ads exist for that mood
    ads = ad_mapper.get_ads(mood)
    assert isinstance(ads, list) and len(ads) > 0, f"No ads mapped for mood '{mood}'"

    # Optionally: check ad URLs have valid format
    for url in ads:
        assert url.startswith("http"), f"Invalid URL '{url}'"


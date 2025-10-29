import nltk
from nltk.sentiment.vader import SentimentIntensityAnalyzer

# Download VADER lexicon for sentiment analysis (run once)
nltk.download("vader_lexicon", quiet=True)

class VaderAnalyzer:
    def __init__(self):
        self.sid = SentimentIntensityAnalyzer()

    def analyze(self, text: str) -> dict:
        """
        Analyze the sentiment of the given text and return a score dictionary.
        """
        return self.sid.polarity_scores(text)

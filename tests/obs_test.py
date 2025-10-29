import time
import os
import websocket
import json

TEST_AD = os.path.abspath("frontend/ads/hype_slots.mp4")
WS_URL = "ws://localhost:4455"

def test_obs_overlay():
    ws = websocket.WebSocket()
    ws.connect(WS_URL)
    ws.send(json.dumps({
        "op": 6, "d": {
            "requestType": "SetSourceSettings",
            "requestId": "test-ad-settings",
            "requestData": {
                "sourceName": "MoodMintAd",
                "sourceSettings": {"local_file": TEST_AD}
            }
        }
    }))
    ws.send(json.dumps({
        "op": 6, "d": {
            "requestType": "SetSourceVisibility",
            "requestId": "test-ad-show",
            "requestData": {"sourceName": "MoodMintAd", "sourceVisible": True}
        }
    }))
    print("▶️ Showing test ad overlay for 5s")
    time.sleep(5)
    ws.send(json.dumps({
        "op": 6, "d": {
            "requestType": "SetSourceVisibility",
            "requestId": "test-ad-hide",
            "requestData": {"sourceName": "MoodMintAd", "sourceVisible": False}
        }
    }))
    print("✅ Test complete, overlay hidden")
    ws.close()

if __name__ == "__main__":
    test_obs_overlay()

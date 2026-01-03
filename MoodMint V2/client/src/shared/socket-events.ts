// strictly typed Source of Truth

/**
 * Mood update payload sent from server to client.
 */
export interface MoodUpdate {
  event: "mood_update";
  data: {
    /**
     * Current mood score from 0 (Extremely Negative/Toxic) to 100 (Extremely Positive/Hype).
     */
    score: number;
    /**
     * Direction of the mood change.
     */
    trend: "rising" | "falling" | "stable";
    /**
     * Most frequent emote or sentiment keyword in the current window.
     */
    dominant_emote: string;
    /**
     * True if chaos threshold is breached (e.g. chat moving too fast / high volume of negative sentiment).
     */
    chaos_trigger: boolean;
  };
}

/**
 * Alert sent when specific conditions are met requiring broadcaster attention.
 */
export interface InterventionAlert {
  event: "intervention_alert";
  data: {
    /**
     * Suggested action for the streamer.
     */
    suggestion: string;
  };
}

export type ServerToClientEvents =
  | MoodUpdate
  | InterventionAlert
  | PredictionSuggestion;

export interface PredictionSuggestion {
  event: "prediction_suggestion";
  data: {
    title: string;
    outcomes: string[];
    duration: number;
    type: 'hype' | 'doubt';
  };
}

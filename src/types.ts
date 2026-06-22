export interface PlantAnalysis {
  plantName: string;
  confidence: string;
  wateringNeeds: string;
  sunlightRequirements: string;
  careInstructions: string[];
  interestingFact: string;
}

export interface ScanHistoryItem {
  id: string;
  timestamp: string;
  image: string; // Base64 data URL
  result: PlantAnalysis;
}

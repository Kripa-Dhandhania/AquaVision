const API_BASE_URL = "http://localhost:5000/api";

export interface UserProfile {
  user_id: number;
  full_name: string;
  email: string;
  phone?: string;
}

export interface AuthResponse {
  status: string;
  user: UserProfile;
  token: string;
}

export interface WaterFeatures {
  particle_count: number;
  turbidity: number;
  brightness: number;
  color_variance: number;
  suspended_solids: number;
}

export interface LabTest {
  test_name: string;
  purpose: string;
  priority: string;
}

export interface PredictionResult {
  score: number;
  classification: string;
  confidence: number;
  tds_min: number;
  tds_max: number;
  tds_category: string;
  tds_remarks: string;
  recommendations: string[];
  lab_tests: LabTest[];
}

export interface AnalysisResponse {
  analysis_id: number;
  analysed_at?: string;
  image_name?: string;
  image_url: string;
  features: WaterFeatures;
  prediction: PredictionResult;
  lab_tests?: LabTest[];
}

export interface HistoryItem {
  id: number;
  image_name: string;
  image_url: string;
  quality_score: number;
  classification: string;
  confidence: number;
  turbidity: number;
  particles: number;
  analysed_at: string;
}

// User Session Storage Helpers
export function getStoredUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem("aquavision_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredUser(user: UserProfile, token?: string) {
  localStorage.setItem("aquavision_user", JSON.stringify(user));
  if (token) {
    localStorage.setItem("aquavision_token", token);
  }
}

export function clearStoredUser() {
  localStorage.removeItem("aquavision_user");
  localStorage.removeItem("aquavision_token");
}

/**
 * Registers a new user account with SQLite backend.
 */
export async function signupUser(name: string, email: string, password: string, phone?: string): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password, phone }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Failed to create account.");
  }

  setStoredUser(data.user, data.token);
  return data;
}

/**
 * Authenticates user credentials against SQLite backend.
 */
export async function loginUser(email: string, password: string): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Invalid email or password.");
  }

  setStoredUser(data.user, data.token);
  return data;
}

/**
 * Uploads water sample image to Python Flask API for CV and ML analysis.
 */
export async function analyzeWaterSample(file: File): Promise<AnalysisResponse> {
  const user = getStoredUser();
  const formData = new FormData();
  formData.append("file", file);
  formData.append("user_id", user ? String(user.user_id) : "1");

  const response = await fetch(`${API_BASE_URL}/analyze`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to analyze water sample image.");
  }

  return response.json();
}

/**
 * Fetches analysis report details by analysis ID.
 */
export async function getAnalysisResult(analysisId: string | number): Promise<AnalysisResponse> {
  const response = await fetch(`${API_BASE_URL}/results/${analysisId}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch analysis result for ID: ${analysisId}`);
  }
  return response.json();
}

/**
 * Fetches list of all historical water quality analyses.
 */
export async function getAnalysisHistory(): Promise<HistoryItem[]> {
  const user = getStoredUser();
  const userIdQuery = user ? `?user_id=${user.user_id}` : "";
  const response = await fetch(`${API_BASE_URL}/history${userIdQuery}`);
  if (!response.ok) {
    throw new Error("Failed to fetch analysis history.");
  }
  return response.json();
}

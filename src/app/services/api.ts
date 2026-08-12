const API_BASE_URL = "http://localhost:5000/api";

export interface UserProfile {
  user_id: number;
  full_name: string;
  email: string;
  phone?: string;
  notifications_enabled?: boolean;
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
  purity_score?: number;
  purity_category?: string;
  classification: string;
  confidence: number;
  ph?: number;
  ph_status?: string;
  tds?: number;
  tds_status?: string;
  temperature?: number;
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
  latitude?: number;
  longitude?: number;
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
  latitude?: number;
  longitude?: number;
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

export async function updateUserProfile(userId: number, fullName: string, email: string, phone?: string): Promise<{status: string, user: UserProfile}> {
  const response = await fetch(`${API_BASE_URL}/user/profile`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id: userId, full_name: fullName, email, phone }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Failed to update profile.");
  }

  setStoredUser(data.user);
  return data;
}

export async function updateUserPassword(userId: number, newPassword: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/user/password`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id: userId, new_password: newPassword }),
  });

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.error || "Failed to update password.");
  }
}

export async function updateUserNotifications(userId: number, enabled: boolean): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/user/notifications`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id: userId, notifications_enabled: enabled }),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || "Failed to update notifications.");
  }
}

export async function analyzeWaterSample(file: File, coords?: {lat: number, lng: number}): Promise<AnalysisResponse> {
  const user = getStoredUser();
  const formData = new FormData();
  formData.append("file", file);
  formData.append("user_id", user ? String(user.user_id) : "1");
  
  if (coords) {
    formData.append("latitude", String(coords.lat));
    formData.append("longitude", String(coords.lng));
  }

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

export async function getAnalysisResult(analysisId: string | number): Promise<AnalysisResponse> {
  const response = await fetch(`${API_BASE_URL}/results/${analysisId}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch analysis result for ID: ${analysisId}`);
  }
  return response.json();
}

export async function getAnalysisHistory(): Promise<HistoryItem[]> {
  const user = getStoredUser();
  const userIdQuery = user ? `?user_id=${user.user_id}` : "";
  const response = await fetch(`${API_BASE_URL}/history${userIdQuery}`);
  if (!response.ok) {
    throw new Error("Failed to fetch analysis history.");
  }
  return response.json();
}

export async function deleteAnalysis(analysisId: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/results/${analysisId}`, {
    method: "DELETE"
  });
  if (!response.ok) {
    throw new Error(`Failed to delete analysis ID: ${analysisId}`);
  }
}

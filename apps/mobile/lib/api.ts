const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001';

export interface CVFormData {
  name: string;
  jobTitle: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  portfolio: string;
  summary: string;
  skills: string;
  certifications: string;
  experience: ExperienceEntry[];
  education: EducationEntry[];
  targetCountry: string;
  language: string;
  template: string;
}

export interface ExperienceEntry {
  id: string;
  company: string;
  position: string;
  period: string;
  description: string;
}

export interface EducationEntry {
  id: string;
  school: string;
  degree: string;
  year: string;
}

export interface CVResponse {
  html: string;
  style: string;
}

export async function generateCV(data: CVFormData): Promise<CVResponse> {
  const res = await fetch(`${API_URL}/generate-cv`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(err.error || 'Failed to generate CV');
  }
  return res.json();
}

export async function extractCV(file: {
  uri: string;
  name: string;
  type: string;
}): Promise<Partial<CVFormData>> {
  const formData = new FormData();
  formData.append('cv', {
    uri: file.uri,
    name: file.name,
    type: file.type,
  } as unknown as Blob);

  const res = await fetch(`${API_URL}/extract-cv`, {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(err.error || 'Failed to extract CV');
  }
  return res.json();
}

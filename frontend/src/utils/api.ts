// Define the base path for API calls. Since Vite proxy is configured, we use relative path.
const BASE_URL = '/fruit';

export interface Fruit {
  name: string;
  colors: Array<string>;
  in_season: boolean;
}

// Helper to handle standard API response structure
async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown Error' }));
    throw new Error(error.error || response.statusText);
  }
  const data = await response.json();
  return data.value as T;
}

// 1. GET /fruit (All fruits with filters)
interface GetAllFruitsParams {
  color?: string;
  in_season?: boolean;
  name?: string;
}

export async function getAllFruits(params: GetAllFruitsParams): Promise<Array<Fruit>> {
  const query = new URLSearchParams();
  if (params.color) query.append('color', params.color);
  if (params.in_season !== undefined) query.append('in_season', String(params.in_season));
  if (params.name) query.append('name', params.name);

  const url = `${BASE_URL}?${query.toString()}`;
  const response = await fetch(url);
  return handleResponse<Array<Fruit>>(response);
}

// 2. GET /fruit/:name (Single fruit)
export async function getFruitByName(name: string): Promise<Fruit> {
  const url = `${BASE_URL}/${encodeURIComponent(name)}`;
  const response = await fetch(url);
  return handleResponse<Fruit>(response);
}

// 3. POST /fruit (Create fruit)
export async function createFruit(fruit: Fruit): Promise<Fruit> {
  const response = await fetch(BASE_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(fruit),
  });
  return handleResponse<Fruit>(response);
}

// 4. PUT /fruit/:name (Update fruit)
export async function updateFruit(name: string, fruit: Fruit): Promise<Fruit> {
  const url = `${BASE_URL}/${encodeURIComponent(name)}`;
  const response = await fetch(url, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(fruit),
  });
  return handleResponse<Fruit>(response);
}
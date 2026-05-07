export async function getErrorMessage(response, fallback) {
  try {
    const data = await response.json();

    if (data?.message) {
      return data.message;
    }

    return fallback;
  } catch {
    return fallback;
  }
}
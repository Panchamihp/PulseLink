// Turns any axios error into a clear message for the user.
export function getErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  if (err?.response?.data?.message) return err.response.data.message;
  if (err?.request && !err.response) {
    return 'Cannot connect to the server. Please make sure the backend is running (npm start) and try again.';
  }
  return fallback;
}

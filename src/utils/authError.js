export default function authError(error) {
  const messages = {
    'auth/email-already-in-use': 'An account already exists for this email. Sign in instead.',
    'auth/invalid-credential': 'Email or password is incorrect.',
    'auth/weak-password': 'Use a password with at least 6 characters.',
    'auth/invalid-email': 'Enter a valid email address.',
    'auth/too-many-requests': 'Too many attempts. Wait a moment, then try again.',
    'permission-denied': 'Firebase denied this action. Check the deployed Firestore security rules.',
  };
  return messages[error.code] || error.message || 'Something went wrong. Please try again.';
}

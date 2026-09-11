// Mock Firebase stub — replace with real Firebase SDK credentials when ready.
// All functions return resolved promises to simulate async auth behavior.

export interface FirebaseUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

let _currentUser: FirebaseUser | null = null;

export const auth = {
  get currentUser() {
    return _currentUser;
  },
};

export async function signInWithEmail(email: string, _password: string): Promise<FirebaseUser> {
  const user: FirebaseUser = {
    uid: "mock-uid-" + Date.now(),
    email,
    displayName: email.split("@")[0],
    photoURL: null,
  };
  _currentUser = user;
  return user;
}

export async function signUpWithEmail(
  email: string,
  _password: string,
  displayName: string,
): Promise<FirebaseUser> {
  const user: FirebaseUser = {
    uid: "mock-uid-" + Date.now(),
    email,
    displayName,
    photoURL: null,
  };
  _currentUser = user;
  return user;
}

export async function signInWithGoogle(): Promise<FirebaseUser> {
  const user: FirebaseUser = {
    uid: "google-uid-" + Date.now(),
    email: "google-user@gmail.com",
    displayName: "Google Пользователь",
    photoURL: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop",
  };
  _currentUser = user;
  return user;
}

export async function sendPasswordReset(_email: string): Promise<void> {
  await new Promise(r => setTimeout(r, 600));
}

export async function signOut(): Promise<void> {
  _currentUser = null;
}

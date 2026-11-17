import firebase from 'firebase/app';
import db, { auth } from './firebase';

// Helpers for the signed-in user's "My List" (stored in users/<uid>.favourites).
const userDoc = () => db.collection('users').doc(auth.currentUser.uid);

export const isInList = (movie, myList) => myList.some((m) => m.id === movie.id);

// set(..., { merge: true }) also works if the user's document doesn't exist yet.
export const addToList = (movie, myList = []) => {
  if (isInList(movie, myList)) return Promise.resolve(); // already there, avoid duplicates
  return userDoc()
    .set({ favourites: firebase.firestore.FieldValue.arrayUnion(movie) }, { merge: true })
    .catch((err) => console.error('Could not add to My List:', err));
};

// Remove by id rather than with arrayRemove(movie): arrayRemove only matches an
// identical object, and TMDB data (popularity, vote counts) changes day to day,
// so the saved copy often wouldn't match the freshly loaded one.
export const removeFromList = (movie, myList) =>
  userDoc()
    .update({ favourites: myList.filter((m) => m.id !== movie.id) })
    .catch((err) => console.error('Could not remove from My List:', err));

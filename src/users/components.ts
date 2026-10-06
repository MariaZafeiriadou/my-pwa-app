import { useState } from 'react';

export function useUserManagement() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [disabledGenres, setDisabledGenres] = useState<string[]>([]);

  // Συνάρτηση εγγραφής νέου χρήστη (Sign Up)
  const handleSignUp = (username: string, role: 'admin' | 'user' = 'user') => {
    const newUser = { username, role, favorites: [], playlists: [] };
    setUsersList([...usersList, newUser]);
    setCurrentUser(newUser);
  };

  // Συνάρτηση διαχειριστή για απενεργοποίηση/ενεργοποίηση τραγουδιών ανά είδος
  const toggleGenreStatus = (genre: string) => {
    if (currentUser?.role !== 'admin') return;
    setDisabledGenres(prev => 
      prev.includes(genre) ? prev.filter(g => g !== genre) : [...prev, genre]
    );
  };

  return { currentUser, usersList, disabledGenres, handleSignUp, toggleGenreStatus };
}
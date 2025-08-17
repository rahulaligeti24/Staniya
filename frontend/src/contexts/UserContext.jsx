import { createContext, useState, useEffect } from 'react';

export const UserContext = createContext();

export function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [state, setState] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('userData');
    const savedState = localStorage.getItem('selectedState');

    if (token && userData) {
      const parsedUserData = JSON.parse(userData);
      setUser(parsedUserData);
      
      // Set state from: savedState > user's db state > empty
      if (savedState) {
        setState(savedState);
      } else if (parsedUserData.state) {
        setState(parsedUserData.state);
        localStorage.setItem('selectedState', parsedUserData.state);
      }
    } else if (savedState) {
      // If no user but saved state exists, use it
      setState(savedState);
    }

    setIsLoading(false);
  }, []);

  const handleUserLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('userData', JSON.stringify(userData));
    
    // Set user's state from database or keep current selected state
    const savedState = localStorage.getItem('selectedState');
    if (!savedState && userData.state) {
      setState(userData.state);
      localStorage.setItem('selectedState', userData.state);
    } else if (savedState) {
      setState(savedState);
    }
  };

  const handleUserLogout = () => {
    setUser(null);
    setState('');
    localStorage.removeItem('token');
    localStorage.removeItem('userData');
    localStorage.removeItem('selectedState');
  };

  const updateState = (newState) => {
    setState(newState);
    localStorage.setItem('selectedState', newState); 
  };

  return (
    <UserContext.Provider value={{ 
      user, 
      state, 
      updateState, 
      handleUserLogin, 
      handleUserLogout, 
      isLoading 
    }}>
      {children}
    </UserContext.Provider>
  );
}
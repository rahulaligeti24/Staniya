import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { GalleryWrapper } from "./Pages/responsive";
import { UserContext, UserProvider } from './contexts/UserContext';
import Header from './components/Header';
import Login from './components/Login';
import Register from './components/Register';
import Home from './components/Home';
import User from './components/User';
//import Dashboard from './components/Dashboard';
import './App.css';

function AppContent() {
  const { user, state, handleUserLogin, isLoading } = useContext(UserContext);

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading Sthaniya...</p>
      </div>
    );
  }

  return (
    <div className="App">
      <Header user={user} />
      <main className="app-main">
        <Routes>
          {/* Home/Login/Register */}
          <Route path="/" element={user ? <Navigate to={`/${state}`} /> : <Home />} />
          <Route path="/login" element={user ? <Navigate to={`/${state}`} /> : <Login onLogin={handleUserLogin} />} />
          <Route path="/register" element={user ? <Navigate to={`/${state}`} /> : <Register onRegister={handleUserLogin} />} />

          {/* All states page */}
          <Route
            path="/Allstates"
            element={
              <div className="desktop:h-[90vh] desktop:w-[100vw] bg-[#7A5CFA] mobile:h-[90vh] mobile:w-[100vw] desktop:pb-20 relative">
                <div className="flex items-center justify-center h-[10vh]">
                  <p className="font-[sans-serif] font-semibold text-white desktop:text-2xl text-center mobile:text-[14px] mobile:px-5">
                    Journey Through the Colors of Every State
                  </p>
                </div>
                <GalleryWrapper />
              </div>
            }
          />

          {/* Dynamic state route */}
          <Route
            path="/:state"
            element={
              user ? (
                state ? (
                  <User stateKey={state} />
                ) : (
                  <div className="text-red-500 mt-10 text-center">
                    <p>No state selected in context</p>
                  </div>
                )
              ) : (
                <Navigate to="/" />
              )
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to={user ? `/${state}` : "/"} />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <UserProvider>
      <Router>
        <AppContent />
      </Router>
    </UserProvider>
  );
}

export default App;

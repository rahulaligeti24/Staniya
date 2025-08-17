import React, { useContext } from 'react';
import { useParams } from "react-router-dom";
import User from '../components/User';
import { UserContext } from '../contexts/UserContext';

function toPascalCase(slug) {
  if (!slug) return "";
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("");
}

function toSlugCase(state) {
  if (!state) return "";
  return state
    .split(" ")
    .map(word => word.toLowerCase())
    .join("-");
}

export const StateGallery2 = ({ stateFromContext }) => {
  const { stateData } = useParams();
  const { state: contextState, user, updateState } = useContext(UserContext);
  
  // Debug logs
  console.log('StateGallery2 Debug:', {
    stateData,
    stateFromContext,
    contextState,
    userState: user?.state
  });
  
  // Priority: URL param > context state > user's db state
  let currentState = stateData || contextState || user?.state;
  
  // If we have stateFromContext prop, use it
  if (stateFromContext) {
    currentState = stateFromContext;
  }
  
  const stateKey = toPascalCase(currentState);
  
  // Update context state if we have a valid state and it's different
  if (stateKey && stateKey !== contextState) {
    updateState(stateKey);
  }
  
  if (!currentState) {
    return (
      <div className="text-red-500 mt-10 text-center">
        <p>No state available</p>
        <p className="text-sm mt-2">Debug: contextState={contextState}, userState={user?.state}</p>
      </div>
    );
  }
  
  if (!stateKey) {
    return <p className="text-center mt-10 text-red-500">Invalid state data: {currentState}</p>;
  }
  
  return (
    <>
      <User stateKey={stateKey} />
    </>
  );
};
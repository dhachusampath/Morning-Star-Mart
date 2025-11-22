// context/Store.js
import { createContext, useContext } from "react";

const Store = createContext();

export const StoreProvider = ({ children }) => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;


  const value = {
    API_BASE_URL,
  };

  return (
    <Store.Provider value={value}>
      {children}
    </Store.Provider>
  );
};

export const useStore = () => {
  const context = useContext(Store);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
import React, { createContext, useEffect, useState, useReducer } from 'react';

import { dataFetchReducer } from '../Reducers/reducer';
import { restoreSession } from '../Services/AuthService';
import { getToken } from '../util';

export const AuthContext = createContext();

export const AuthContextProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  // True until a stored token has been checked, so pages don't redirect early
  const [isCheckingAuth, setIsCheckingAuth] = useState(() =>
    Boolean(getToken('token')),
  );

  const initialState = {
    Loading: false,
    isError: null,
    user: null,
    users: [],
    feed: null, // the list in `articles`: 'newsfeeds' or 'following'
    feedStatus: 'loading', // or 'ready' or 'failed'
    articles: [],
    nextCursor: null, // the next page of articles, if there is one
    trending: [],
    topics: [],
    message: null,
  };

  const [store, dispatch] = useReducer(dataFetchReducer, initialState);

  useEffect(() => {
    const checkSession = async () => {
      if (getToken('token')) {
        setIsAuthenticated(await restoreSession(dispatch));
      }
      setIsCheckingAuth(false);
    };
    checkSession();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        setIsAuthenticated,
        isCheckingAuth,
        dispatch,
        store,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

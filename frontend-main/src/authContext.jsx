import React, {createContext, useState, useContext} from 'react';

const AuthContext = createContext();

export const useAuth = ()=>{
    return useContext(AuthContext);
}

function readStoredUserId() {
    const userId = localStorage.getItem("userId");
    const token = localStorage.getItem("token");
    return userId && token ? userId : null;
}

export const AuthProvider = ({children})=>{
    const [currentUser, setCurrentUser] = useState(() => readStoredUserId());

    const value = {
        currentUser, setCurrentUser
    }

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
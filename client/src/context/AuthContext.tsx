import { createContext, useContext, useEffect, useState } from "react";
import type { IUser } from "../assets/assets";
import api from "../configs/api";
import { toast } from "react-hot-toast";
/* this is the context you know how it works, basically define states and func so they become accessible in no matter what file */

interface AuthContextProps{
    isLoggedIn: boolean;
    setIsLoggedIn: (isLoggedIn: boolean) => void;
    user: IUser | null;
    setUser: (user: IUser | null) => void;  
    login: (user: { email: string; password: string }) => Promise<void>;
    signUp: (user: { name: string; email: string; password: string }) => Promise<void>;
    logout: () => void;
}



/* provide intial values */
const AuthContext = createContext<AuthContextProps>({
    isLoggedIn: false,
    setIsLoggedIn: () => {},
    user: null,
    setUser: () => {},
    login: async () => {},
    signUp: async () => {},
    logout: async() => {}
});




/* creating the authentication context & authentication provider */
export const AuthProvider = ({ children }:{children: React.ReactNode}) => {
    const [user, setUser] = useState<IUser | null>(null);
    const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
   
    const signUp = async ({name, email, password}: { name: string; email: string; password: string }) => {
        try {
            const {data} = await api.post("/api/auth/register", { name, email, password });
            if (data.user) {/* check if we have a user proprety */
                setUser(data.user as IUser);
                setIsLoggedIn(true);
            }
            toast.success(data.message); /* display the message we get from the api, toast is a ui notification component*/
        } catch (error) { 
            console.error("Error during sign up:", error);
            toast.error("Failed to sign up");/* not in y_t */
        }
    };
    
    const login = async ({email, password}: { email: string; password: string }) => {
        try {
            const {data} = await api.post("/api/auth/login", { email, password });
            if (data.user) {/* check if we have a user proprety */
                setUser(data.user as IUser);
                setIsLoggedIn(true);
            }
            toast.success(data.message); /* display the message we get from the api, toast is a ui notification component*/
        } catch (error) { 
            console.error("Error during login:", error);
            toast.error("Failed to login");/* not in y_t */
        }
    }
    
    const logout = async () => {
        try {
            const {data} = await api.post("/api/auth/logout");
            setUser(null);
            setIsLoggedIn(false);
            toast.success(data.message); /* display the message we get from the api, toast is a ui notification component*/
        } catch (error) { 
            console.error("Error during logout:", error);
            toast.error("Failed to logout");/* not in y_t */
        }
    }
    
    /* fetch user will be executed here only we will not pass it anywhere */
    /* fetch the user data once he logged in */
    const fetchUser = async () => {
        try {
            const {data} = await api.get("/api/auth/verify");
            if(data.user){
                setUser(data.user as IUser);
                setIsLoggedIn(true);
            }
        } catch (error) { 
            console.error("Error during logout:", error);
        }
    }
    /* executed by useEffect of course */
    useEffect(() => {
        (async () => {await fetchUser();})();
    }, [])
    
    const value = {
        user, setUser, isLoggedIn, setIsLoggedIn,
        signUp, login, logout
    }   
    return (<AuthContext.Provider value={value}>
            {/* children components will be wrapped by the provider */}
            {children}
        </AuthContext.Provider>
    );
}
/* to be accessible in no matter what component */
export const useAuth = () => useContext(AuthContext);
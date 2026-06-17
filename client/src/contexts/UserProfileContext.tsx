import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';

interface UserProfileContextType {
    customerId: string | null;
    myVehicles: any[];
    isSynced: boolean;
    setUserProfile: (customerId: string, vehicles: any[]) => void;
}

const UserProfileContext = createContext<UserProfileContextType>({
    customerId: null,
    myVehicles: [],
    isSynced: false,
    setUserProfile: () => {},
});

export const UserProfileProvider = ({ children }: { children: ReactNode }) => {
    const [customerId, setCustomerId] = useState<string | null>(null);
    const [myVehicles, setMyVehicles] = useState<any[]>([]);
    const [isSynced, setIsSynced] = useState(false);

    const setUserProfile = (id: string, vehicles: any[]) => {
        setCustomerId(id);
        setMyVehicles(vehicles);
        setIsSynced(true);
    };

    return (
        <UserProfileContext.Provider value={{ customerId, myVehicles, isSynced, setUserProfile }}>
            {children}
        </UserProfileContext.Provider>
    );
};

export const useUserProfile = () => useContext(UserProfileContext);

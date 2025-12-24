import { useUser, useAuth } from '@clerk/clerk-react';
import { useEffect } from 'react';
import axios from 'axios';
import { Loader } from './Loader';

const AuthSync = () => {
    const { user, isLoaded: isUserLoaded } = useUser();
    const { getToken, isLoaded: isAuthLoaded } = useAuth();

    // Use env variable or fallback
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

    useEffect(() => {
        const syncUser = async () => {
            if (isUserLoaded && isAuthLoaded && user) {
                try {
                    const token = await getToken();
                    // Preparing data from Clerk user object
                    const userData = {
                        clerkId: user.id,
                        email: user.primaryEmailAddress?.emailAddress,
                        firstName: user.firstName,
                        lastName: user.lastName,
                        phone: user.primaryPhoneNumber?.phoneNumber,
                    };

                    // Sync with backend (using specialized customers sync or employees sync if needed)
                    // The original intention seemed to be syncing customer data mainly
                    await axios.post(`${apiUrl}/customers`, userData, {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            'Content-Type': 'application/json'
                        }
                    });

                } catch (error) {
                    console.error("Failed to sync user:", error);
                }
            }
        };

        if (user) {
            syncUser();
        }
    }, [isUserLoaded, isAuthLoaded, user, getToken, apiUrl]);

    if (!isUserLoaded || !isAuthLoaded) {
        return <Loader />;
    }

    return null; // This component handles side effects only
};

export default AuthSync;

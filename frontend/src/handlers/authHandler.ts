export interface User {
    name: string;
    email: string;
    id: string;
    username?: string;
    bio ?: string;
    pronouns ?: string;
}


const authHandler = (): User|null => {
    // check if localhost consists of any token
    // if yes, then check for user and return both

    if(localStorage.getItem("token")){
        
        const rawUser = localStorage.getItem("user");

        if(rawUser){
            const user = JSON.parse(rawUser);
            return user;
        }

    }
    localStorage.clear();
    return null;

}

export default authHandler;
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
        
        const user = JSON.parse(localStorage.getItem("user") || "{}");

        if(user){
            return user;
        }
    }
    else {
        localStorage.clear();
        return null;
    }

    return null;

}

export default authHandler;
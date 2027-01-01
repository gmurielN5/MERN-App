export function setToken(key,value){
    return Promise.resolve()
        .then(()=>{
            localStorage.setItem(key,value);
        });
}

export function getToken(key){
    return localStorage.getItem(key);
}

export function removeToken(key){
    return localStorage.removeItem(key);
}

// error.response is missing when the server cannot be reached
export function getErrorMessage(error){
    return error.response?.data?.message || {
        msgBody: 'Something went wrong. Please try again.',
        msgError: true,
    };
}

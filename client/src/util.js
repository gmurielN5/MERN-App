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

// The types the server accepts, and the largest size
export const IMAGE_TYPES = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'image/avif',
];
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

// Why an image can't be uploaded, or '' when it can
export function getImageProblem(file){
    if (!IMAGE_TYPES.includes(file.type)) {
        return 'Choose a JPG, PNG, GIF, WebP or AVIF image.';
    }
    return file.size > MAX_IMAGE_SIZE
        ? 'The image must be smaller than 10 MB.'
        : '';
}

// The login page has its own message for a 401: a wrong password
export function isSessionExpired(error){
    return error.response?.status === 401 && !error.response.data?.message;
}

// error.response is missing when the server cannot be reached
export function getErrorMessage(error){
    if (isSessionExpired(error)) {
        return {
            msgBody: 'Your session has ended. Please log in again.',
            msgError: true,
            isExpired: true,
        };
    }
    return error.response?.data?.message || {
        msgBody: 'Something went wrong. Please try again.',
        msgError: true,
    };
}

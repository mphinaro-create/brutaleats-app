// TODO: write one function that all other services use, for example request(path, options).
// It must:
//  - add the base address from import.meta.env.VITE_API_URL
//  - send and read JSON
//  - not read a body when the status is 204
//  - throw an Error with the API's "error" message when the status is 400 or more
const BASE_URL = import.meta.env.VITE_API_URL;

export async function request(path, options = {}){
    const { method = 'GET', body } = options
    const config = {method}

    if(body !== undefined){
        config.headers = {'content-type' : 'application/json'}
        config.body = JSON.stringify(body)
    }

    const response = await fetch(BASE_URL + path, config)

    if (response.status === 204){
        return null
    }
    const result = await response.json()

    if (response.status >= 400){
        throw new Error(result.error)
    }
    return result
}
// In-memory access-token store. The token deliberately never touches
// localStorage/sessionStorage — XSS can read those; it cannot read a module
// variable it doesn't know about, and the refresh token stays in an httpOnly
// cookie the browser manages on /token/* requests.
let accessToken = null

export const getAccessToken = () => accessToken

export const setAccessToken = (token) => {
  accessToken = token
}

export const clearAccessToken = () => {
  accessToken = null
}

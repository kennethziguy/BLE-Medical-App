const BASE_URL = "https://api.numberone.ai/";
const LOGIN_ENDPOINT = "auth/login";
const SESSION_CHECK_ENDPOINT = "auth/check_session"
const LOGOUT_ENDPOINT = "auth/logout";
const AUTH_REGISTER = "auth/register";
import {update_auth_state} from '../redux/actions/AuthActions/authActions'

export const login = (loginInput = {username:"",password:""}) => {
    console.log(loginInput)
   // don't forget to use dispatch here!
      return fetch(BASE_URL + LOGIN_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
          // 'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: JSON.stringify(loginInput),
      }).then((response) => response.json())
        .then((json) => {
          console.log("login",json)
          if (json.auth_status === 'passed' ) { // response success checking logic could differ
            update_auth_state(true,json.session_token); // our action is called here
          }
        })
        .catch((err) => {
          // Alert.alert('Login Failed', 'Some error occured, please retry');
          console.log(err);
        });
    
  };

  //Use this method when logged in only to check the validity of the session
  export const check_token_session = (session_token={session_token:""}) => {
    console.log("Check Token session",session_token)
     // don't forget to use dispatch here!
      return fetch(BASE_URL + SESSION_CHECK_ENDPOINT, {
        method: 'POST',
        headers: {  // these could be different for your API call
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(session_token),
      })
        .then((response) => response.json())
        .then((json) => {
          console.log("son response",json)
            if (json.response_status === 'error') { // response success checking logic could differ
              
                update_auth_state(false,json.session_token);
              }
        })
        .catch((err) => {
          // Alert.alert('Login Failed', 'Some error occured, please retry');
          console.log(err);
        });
    
  };

  export const logout = (logoutInput={session_token:""}) => {
      // don't forget to use dispatch here!
      return fetch(BASE_URL + LOGOUT_ENDPOINT, {
        method: 'POST',
        headers: {  // these could be different for your API call
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(logoutInput),
      })
        .then((response) => response.json())
        .then((json) => {
           // response success checking logic could differ
              if(json.response_status === "ok")
                    update_auth_state(false,logoutInput.session_token);
              
        })
        .catch((err) => {
          // Alert.alert('Login Failed', 'Some error occured, please retry');
          console.log(err);
        });
    
  };

  export const register = (registrationInfo = {username:"",password:"",invite_token:"my health is numberone"}) => {
    const { session_token } = loginResponse;
      // don't forget to use dispatch here!
      return fetch(BASE_URL + AUTH_REGISTER, {
        method: 'POST',
        headers: {  // these could be different for your API call
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(registrationInfo),
      })
        .then((response) => response.json())
        .then((json) => {
            if (json.reg_status === 'passed') { // response success checking logic could differ
                update_auth_state(true,""); // our action is called here
              } else {
                update_auth_state(false);
              }
        })
        .catch((err) => {
          // Alert.alert('Login Failed', 'Some error occured, please retry');
          console.log(err);
        });
    
  };
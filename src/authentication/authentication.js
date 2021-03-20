const BASE_URL = "https://api.numberone.ai/";
const LOGIN_ENDPOINT = "auth/login";
const SESSION_CHECK_ENDPOINT = "auth/check_session"
const LOGOUT_ENDPOINT = "auth/logout";
const AUTH_REGISTER = "auth/register";
const CHANGE_PASSWORD_ENDPOINT= "auth/update_password";
const USER_PROFILE_ENDPOINT = "user/profile/metadata";

import {update_auth_state} from '../redux/actions/AuthActions/authActions'
import {store_user_information} from '../redux/actions/UserDataStorageActions/actions'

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
          console.log("login response",json)
          if (json.auth_status === 'passed' ||  json.auth_status === 'ok') { // response success checking logic could differ
            console.log("login was successful")
            get_user_user_profile(json.session_token)
            
          }else if(json.auth_status === 'failed' ){
            if(json.reason === 'account_not_activated'){
              alert("This account is not yet activated !")
            }else if(json.reason === 'invalid_credentials'){
              alert("The credentials specified are invalid.")
            }
            return false;
          }
        })
        .catch((err) => {
          // Alert.alert('Login Failed', 'Some error occured, please retry');
          console.log(err);
        });
    
  };

  function get_user_user_profile(session_token= ""){
      return fetch(BASE_URL + USER_PROFILE_ENDPOINT, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'N1-Session-Token': session_token
        }   
      }).then((response) => {
          console.log("response",response)
          if(response.status === 400)
            return false;

        return response.json()
      })
        .then((json) => {
            if(json){
              console.log("user profile response",json)
              // response success checking logic could differ
                 store_user_information(json.user_profile,'initialization')
                 update_auth_state(true,session_token);
            }else{
              return false;
            }
        
        })
        .catch((err) => {
          // Alert.alert('Login Failed', 'Some error occured, please retry');
          console.log(err);
        });
  }

  //Use this method when logged in only to check the validity of the session
  export const check_token_session = (session_token={session_token:""}) => {
    console.log("Previous Token",session_token)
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
          console.log("check_token_session response",json)
            if (json.response_status === "error" || json.response_status === "unknown session") { // response success checking logic could differ
              
                update_auth_state(false,json.session_token);
              }
        })
        .catch((err) => {
          // Alert.alert('Login Failed', 'Some error occured, please retry');
          console.log(err);
        });
    
  };

  export const logout = (logoutInput={session_token:""}) => {
      console.log("logout token",logoutInput)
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
           console.log("logout response",json)
              if(json.response_status === "ok" || json.response_status === "unknown session")
                    update_auth_state(false,logoutInput.session_token);
              
        })
        .catch((err) => {
          // Alert.alert('Login Failed', 'Some error occured, please retry');
          console.log(err);
        });
    
  };

  export const register = (backendData = {username:"",
                                          password:"",
                                          invite_token:"my health is numberone",
                                          is_patient:true,
                                          is_provider:false,
                                          user_profile:{
                                            first_name:"",
                                            last_name:""
                                          }
                                        }
                      ,userType = "") => {
      // don't forget to use dispatch here!
      return fetch(BASE_URL + AUTH_REGISTER, {
        method: 'POST',
        headers: {  // these could be different for your API call
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(backendData),
      })
        .then((response) => response.json())
        .then((json) => {
          console.log("registration response",json)
            if (json.reg_status === 'passed' || json.reg_status === 'ok') { // response success checking logic could differ
                alert("The account registration was successful.Please login to continue.")
              }else if(json.reg_status === 'failed'){
                if(json.reason === 'invalid_invite_token'){
                  alert("Wrong registration code.Please,check with your provider and try again.")
                }else if(json.reason === 'user_exists'){
                  alert("This account already exists.")
                }else if(json.reason === "username_is_not_email"){
                  alert("Registration failed. This is not a valid email address.")
                }
                return false;
              }
        })
        .catch((err) => {
          // Alert.alert('Login Failed', 'Some error occured, please retry');
          console.log(err);
        });
    
  };

  export const changePassword = (logoutInput={username:"",password:"",new_password:""}) => {
    // don't forget to use dispatch here!
    return fetch(BASE_URL + CHANGE_PASSWORD_ENDPOINT, {
      method: 'POST',
      headers: {  // these could be different for your API call
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(logoutInput),
    })
      .then((response) => response.json())
      .then((json) => {
        console.log("change password response",json)
         // response success checking logic could differ
            if(json.password_update_status === "ok" || json.password_update_status === "passed"){
              alert("Password update is successful.")
            }else if(json.password_update_status === "failed"){
              alert("We could not update your password. Try again later.")
              return false;
            }
             
            
      })
      .catch((err) => {
        // Alert.alert('Login Failed', 'Some error occured, please retry');
        console.log(err);
      });
  
};
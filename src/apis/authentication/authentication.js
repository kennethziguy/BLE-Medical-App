import * as AuthEndpoints from './AuthEndpoints'
import {BASE_URL} from '../BaseUrls';
import {update_auth_state} from '../../redux/actions/AuthActions/authActions'
import { get_user_notifications } from '../userprofile/Profile';
import {} from '@react-native-community/netinfo'



export const login = (loginInput = {username:"",password:""}) => {
    console.log("Loging method response",loginInput)
   // don't forget to use dispatch here!
      return fetch(BASE_URL + AuthEndpoints.LOGIN_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
          // 'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: JSON.stringify(loginInput),
      }).then((response) => {
        console.log("loging response",response)
        return response.json()
      })
        .then((json) => {
          console.log("login response",json)
          if (json.auth_status === 'passed' ||  json.auth_status === 'ok') { // response success checking logic could differ
            console.log("login was successful",json.session_token)
            return {
                  login_succeeded:true,
                  session_token:json.session_token,
                  user_profile: json.user_profile
                  }
            
          }else if(json.auth_status === 'failed' ){
            if(json.reason === 'account_not_activated'){
              console.log("This account is not yet activated !")
            }else if(json.reason === 'invalid_credentials'){
              console.log("The credentials specified are invalid.")
            }
            return {
              login_succeeded:false,
              session_token:null,
              user_profile: null
              }
          }
        })
        .catch((err) => {
          // console.log.console.log('Login Failed', 'Some error occured, please retry');
          console.log('logging error',err);

          return {
            login_succeeded:false,
            session_token:null,
            user_profile: null
            }
        });
    
  };


  // /**
  //  * 
  //  * @param {*} session_token 
  //  * @returns true if the session token is still valid and false otherwise
  //  */
  // export const check_token_session = (session_token={session_token:""}) => {
  //   console.log("Previous Token",session_token)
  //    // don't forget to use dispatch here!
  //     return fetch(BASE_URL + AuthEndpoints.SESSION_CHECK_ENDPOINT, {
  //       method: 'POST',
  //       headers: {  // these could be different for your API call
  //         Accept: 'application/json',
  //         'Content-Type': 'application/json',
  //       },
  //       body: JSON.stringify(session_token),
  //     })
  //       .then((response) => response.json())
  //       .then((json) => {
  //         console.log("check_token_session response",json)
  //           if (json.response_status === "error" || json.response_status === "unknown session") { // response success checking logic could differ
              
  //               return false; // Session token  invalid
  //             }else{
  //               return true
  //             }
  //       })
  //       .catch((err) => {
  //         // console.log.console.log('Login Failed', 'Some error occured, please retry');
  //         console.log(err);
  //         return true;
  //       });
    
  // };

  export const logout = (logoutInput={session_token:""}) => {
    if(logoutInput.session_token.length > 0){
      console.log("logout token",logoutInput)
      // don't forget to use dispatch here!
      return fetch(BASE_URL + AuthEndpoints.LOGOUT_ENDPOINT, {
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
              if(json.response_status === "ok" || json.response_status === "unknown session"){
                update_auth_state(false,"")
                return {logout_succeeded:true,previous_token:logoutInput.session_token}
              }
              else
                return {logout_succeeded:false,previous_token:logoutInput.session_token}
              
        })
        .catch((err) => {
          // console.log.console.log('Login Failed', 'Some error occured, please retry');
          console.log("logoing out failed::::::::::::::::::::::::::::");
          update_auth_state(false,"")
            return {logout_succeeded:false,previous_token:logoutInput.session_token}
        });
    }
     
    
  };

  export const register = (backendData = {username:"",
                                          password:"",
                                          invite_token:"my health is numberone",
                                          user_type: "",
                                          user_profile:{
                                            first_name:"",
                                            last_name:""
                                          }
                                        }) => {
      // don't forget to use dispatch here!
      return fetch(BASE_URL + AuthEndpoints.AUTH_REGISTER, {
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
              console.log("The account registration was successful.Please login to continue.");
                return true;
              }else if(json.reg_status === 'failed'){
                if(json.reason === 'invalid_invite_token'){
                  console.log("Wrong registration code.Please,check with your provider and try again.")
                }else if(json.reason === 'user_exists'){
                  console.log("This account already exists.")
                }else if(json.reason === "username_is_not_email"){
                  console.log("Registration failed. This is not a valid email address.")
                }
                return false;
              }
        })
        .catch((err) => {
          // console.log.console.log('Login Failed', 'Some error occured, please retry');
          console.log(err);
          return false;
        });
    
  };

  export const changePassword = (logoutInput={username:"",password:"",new_password:""}) => {
    // don't forget to use dispatch here!
    return fetch(BASE_URL + AuthEndpoints.CHANGE_PASSWORD_ENDPOINT, {
      method: 'POST',
      headers: {  // these could be different for your API call
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(logoutInput),
    })
      .then((response) => response.json())
      .then((json) => {
        console.log("change password response",json)
         // response success checking logic could differ
            if(json.password_update_status === "ok" || json.password_update_status === "passed"){
              console.log("Password update is successful.")
              return true;
            }else if(json.password_update_status === "failed"){
              console.log("We could not update your password. Try again later.")
              return false;
            }
             
            
      })
      .catch((err) => {
        // console.log.console.log('Login Failed', 'Some error occured, please retry');
        console.log(err);
        return false;
      });
  
};

export const get_invite_token = (invite_token_input={session_token:"",requested_user_type:""}) => {
  // don't forget to use dispatch here!
  if(invite_token_input.session_token.length > 0){
    return get_user_notifications(invite_token_input.session_token).then(()=>{
      return fetch(BASE_URL + AuthEndpoints.GET_INVITE_TOKEN, {
        method: 'POST',
        headers: {  // these could be different for your API call
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(invite_token_input)
      }).then((response) => {
        console.log("response",response)
       return response.json()
      })
        .then((json) => {
          console.log("get invite  response",json)
           // response success checking logic could differ
              if(json.invite_status === "ok" || json.invite_status === "passed"){
                
                return json.invite_token;
              }else if(json.invite_status === "failed"){
                console.log("No invite token available now. Try again later!.")
                return false;
              }
               
              
        })
        .catch((err) => {
          console.log(err);
          return false;
        });
    })
  }

};
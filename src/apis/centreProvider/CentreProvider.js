import * as CentreEndpoints from './CentreProviderEndpoints'
import {BASE_URL} from '../BaseUrls'
import { get_user_notifications } from '../userprofile/Profile';

export function get_patients_for_provider(session_token= ""){

 if(session_token.length > 0){
  return get_user_notifications(session_token).then(()=>{
    const resultEndpoint = {
      session_token: session_token
  }
  return fetch(BASE_URL + CentreEndpoints.GET_PROVIDER_PATIENT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'N1-Session-Token': session_token
    },
    body: JSON.stringify(resultEndpoint)   
  }).then((response) => {
  
    return response.json()
  }).then((json) => {
       console.log("Centre Provider API:get_patients_for_provider response",json)
    if(json.response === 'ok'){
      
        return json.patients;
    }else{
      return [];
    }
  }).catch((err) => {
      // console.log.console.log('Login Failed', 'Some error occured, please retry');
      console.log(err);
      return [];
    });
  })
 }
}

import * as CentreEndpoints from './CentrePatientEndpoint'
import {BASE_URL} from '../BaseUrls'

export function generate_sequence_id(session_token= ""){
 
 if(session_token.length > 0){
  const resultEndpoint = {
    session_token: session_token
}
return fetch(BASE_URL + CentreEndpoints.GENERATE_SEQUENCE_ID_ENDPOINT, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'N1-Session-Token': session_token
  },
  body: JSON.stringify(resultEndpoint)   
}).then((response) => {

  return response.json()
}).then((json) => {
     console.log("update_user_profile API response",json)
  if(json.response === 'ok'){
    return json.sequence_id;
  }else{
   
    return null;
  }
}).catch((err) => {
    // console.log.console.log('Login Failed', 'Some error occured, please retry');
    console.log(err);
    return null;
  });
 }
 
}


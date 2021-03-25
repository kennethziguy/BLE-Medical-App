import * as CentreEndpoints from './CentreProviderEndpoints'
import {BASE_URL} from '../BaseUrls'

export function get_patients_for_provider(session_token= ""){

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
        // Alert.alert('Login Failed', 'Some error occured, please retry');
        console.log(err);
        return [];
      });
}

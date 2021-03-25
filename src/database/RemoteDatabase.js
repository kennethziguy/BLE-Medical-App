import * as Endpoints from './remoteDatabaseEndpoints';

export default class RemoteDatabase{

    

    static save_batch(token = "",batch = {}){

        return fetch(Endpoints.BASE_URL + Endpoints.BATCH_ENDPOINT, {
          method: 'POST',
          headers: {  // these could be different for your API call
            'Content-Encoding':"gzip",
            'Content-Type': 'application/json',
            'N1-Session-Token':token,
            'Accept-Encoding':'gzip',
         
          },
          body: batch
        }).then((response) => {
            console.log("<<<<<<<<<<RemoteDatabase batch response headers",response.headers)
            return response.json();
        }).then((json) => {

          if(json.response_status === "warning"){
            console.warn("RemoteDatabase:",json.warning )
          }
            console.log("RemoteDatabase batch JSON",json)
          
                
          }).catch((err) => {
            // Alert.alert('Login Failed', 'Some error occured, please retry');
            console.log("RemoteDatabase error",err);
          });
    }


    /**
     * 
     * DEPRECATED
     */
    static save_user_profile(profile = {},userSettings = {},token = ""){

        const requestBody = {
            profile_metadata:{},
            session_token: token
        };

        for(const key in profile){
            requestBody.profile_metadata[`${key}`] = profile[`${key}`];
        } 
        requestBody.profile_metadata['userSettings'] = userSettings;
      
        return fetch(Endpoints.BASE_URL + Endpoints.USER_PROFILE_UPDATE_ENDPOINT, {
            method: 'POST',
            headers: {  // these could be different for your API call
              'Content-Type': 'application/json',
              'N1-Session-Token':token
            },
            body: JSON.stringify(requestBody),
          }).then((response) => {
              console.log("save_user_profile response",response)
              return response.json();
          })
            .then((json) => {
              console.log("save_user_profile json",json)
            
                  
            })
            .catch((err) => {
              // Alert.alert('Login Failed', 'Some error occured, please retry');
              console.log("RemoteDatabase error",err);
            });
    }

   
}


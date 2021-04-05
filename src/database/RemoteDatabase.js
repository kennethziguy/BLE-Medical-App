import { get_user_notifications } from '../apis/userprofile/Profile';
import * as Endpoints from './remoteDatabaseEndpoints';

export default class RemoteDatabase{

    

    static save_batch(token = "",batch = {}){

        return get_user_notifications(token).then(()=>{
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
              // console.log.console.log('Login Failed', 'Some error occured, please retry');
              console.log("RemoteDatabase error",err);
            });
        })
    }


  }

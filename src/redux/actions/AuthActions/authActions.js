import {store} from '../../index';
import * as actions from "./type";


export const update_auth_state = (auth_state,session_token = "")=>{

    console.log("-------------------------Redux: update_auth_state----------------------------",auth_state)
    console.log("----------------------------------Redux: session_token----------------------------",session_token)
    
   

        store.dispatch({
            type: actions.AUTH_STATE,
            token : session_token,
            auth_state:auth_state
        })
        
}








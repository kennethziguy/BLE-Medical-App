import {store} from '../../index';
import * as actions from "./type";

export const get_remote_user_data = (secondary_user_profile = {}) => {
   
        store.dispatch({
            type: actions.REMOTE_USER_DATA,
            remoteUserData:secondary_user_profile
        })
   

}


import { FirebasePushNotificationSingleton } from '../../../model/Notifications/FirebasePushNotifications';
import {store} from '../../index';
import * as actions from "./type";


export const update_auth_state = (auth_state,session_token = "")=>{
        store.dispatch({
            type: actions.AUTH_STATE,
            token : session_token,
            auth_state:auth_state
        })
        
}








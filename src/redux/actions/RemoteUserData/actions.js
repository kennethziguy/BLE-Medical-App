import {store} from '../../index';
import * as actions from "./type";

export const get_remote_user_data = (secondary_user_profile = {}) => {
   
        store.dispatch({
            type: actions.REMOTE_USER_DATA,
            currentRemoteUser:secondary_user_profile
        })
   

}

export const provider_change_liveview = (hasChanged = false) => {
   
    store.dispatch({
        type: actions.PROVIDER_CHANGE_LIVEVIEW,
        differentLiveView:hasChanged
    })


}


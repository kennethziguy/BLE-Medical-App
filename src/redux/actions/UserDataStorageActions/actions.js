import {store} from '../../index';
import * as actions from "./type";

export const store_user_information = (user_profile = {}) => {
   
        store.dispatch({
            type: actions.USER_INFO_STORAGE,
            userProfile:user_profile
        })
    

}

export const updateUserSettings = (newUserSettings = [])=>{
    store.dispatch({
        type: actions.UPDATE_USER_SETTINGS,
        newUserSettings:newUserSettings
    })
}
import {store} from '../../index';
import * as actions from "./type";

export const store_user_information = (user_profile = {}) => {
   
        store.dispatch({
            type: actions.SET_USER_PROFILE,
            userProfile:user_profile
        })
    

}

export const updateUserSettings = (newUserSettings = [])=>{
    store.dispatch({
        type: actions.UPDATE_USER_SETTINGS,
        newUserSettings:newUserSettings
    })
}

export const store_profile_picture = (profile_pic = "") => {
   
    store.dispatch({
        type: actions.PROFILE_PICTURE,
        picture:profile_pic
    })


}

export const update_device_information = (info = {})=>{
    store.dispatch({
        type:actions.SET_DEVICE_INFORMATION,
        deviceInformation:info
    })
}

export const set_selected_provider = (provider = {})=>{
    store.dispatch({
        type:actions.SET_SELECTED_PROVIDER,
        provider:provider
    })
}
export const set_selected_provider_img = (providerImg = "")=>{
    store.dispatch({
        type:actions.SET_SELECTED_PROVIDER_IMG,
        providerIMG:providerImg
    })
}

export const has_accepted_p_request = (hasAccepted) => {
  
    store.dispatch({
        type: actions.ACCEPTS_PATIENT_REQUEST,
        hasPatient:hasAccepted
    })
}

export const has_data_upload_ceased_due_internet = (dataUploadCeased) => {
  
    store.dispatch({
        type: actions.DATA_UPLOAD_CEASED_DUE_INTERNET,
        hasDataUploadCeased:dataUploadCeased
    })


}


import {store} from '../../index';
import * as actions from "./type";

export const set_push_notification_data = (action,userprofile) => {
   
    store.dispatch({
        type: actions.SET_PUSHNOTIFICATION_DATA,
        push_notification_action:action,
        push_notification_user_profile:userprofile
    })


}

export const reinitialize_push_notification_data = ()=>{
    set_push_notification_data(null,"")
}

export const add_patient_recording_associationID = (ass_id) => {
   
    store.dispatch({
        type: actions.ADD_PROVIDER_PATIENT_RECORDING,
        ass_id:ass_id,
    })


}

export const remove_patient_recording_associationID = (ass_id) => {
   
    store.dispatch({
        type: actions.REMOVE_PROVIDER_PATIENT_RECORDING,
        ass_id:ass_id,
    })


}

export const update_notification_state = (hasNotificationPermission) => {
   
    store.dispatch({
        type: actions.ACTIVATE_NOTIFICATION_PERMISSION,
        hasNotificationPermission:hasNotificationPermission,
    })


}



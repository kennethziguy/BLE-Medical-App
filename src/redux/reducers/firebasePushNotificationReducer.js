import * as type from '../actions/firebasePushNotificationsActions/type'

const stateObject = {
    push_notification_action:null,
    push_notification_user_profile:"",
    provider_patient_recording_list:[],
    deviceToken:''

}

export  const firebasePushNotificationReducer = (state = stateObject,action)=>{
    switch(action.type){
        
        case type.SET_PUSHNOTIFICATION_DATA:
            const currentState = {
                push_notification_action: action.push_notification_action,
                push_notification_user_profile:action.push_notification_user_profile,
                provider_patient_recording_list:state.provider_patient_recording_list,
                deviceToken:state.deviceToken
            }
            state = currentState;
            break;
        case type.ADD_PROVIDER_PATIENT_RECORDING:
            const list = []
            list.push(state.provider_patient_recording_list)
            list.push(action.ass_id)
            const addPatientState = {
                push_notification_action: state.push_notification_action,
                push_notification_user_profile:state.push_notification_user_profile,
                provider_patient_recording_list:list,
                deviceToken:state.deviceToken
            }
                state = addPatientState;
                break;
            case type.REMOVE_PROVIDER_PATIENT_RECORDING:
                const patientList = []
                patientList.push(state.provider_patient_recording_list);
                const index = patientList.indexOf(action.ass_id);

                if(index !== -1)patientList.splice(index,1)

                const removePatientState = {
                    push_notification_action: state.push_notification_action,
                    push_notification_user_profile:state.push_notification_user_profile,
                    provider_patient_recording_list:patientList,
                    deviceToken:state.deviceToken
                }
                state = removePatientState;
                break;
            case type.DEVICE_PUSH_NOTIFICATION_TOKEN:
                const deviceTokenState = {
                    push_notification_action: state.push_notification_action,
                    push_notification_user_profile:state.push_notification_user_profile,
                    provider_patient_recording_list:state.provider_patient_recording_list,
                    deviceToken:action.deviceToken
                }
                state = deviceTokenState;
            break;
        default:
            return state;
    }

    return state;
}

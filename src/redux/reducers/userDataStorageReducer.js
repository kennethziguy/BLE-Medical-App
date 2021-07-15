import * as type from '../actions/UserDataStorageActions/type'
import {EventEmitter} from 'events'

const stateObject = {
   userProfile:{
       emergencyInformation:{},
       areaOfServices:[]
   },
   userSettings:[
    {type:"Heart Rate",selected:true,color:"#8DC9AA",defaultColor:"#43464B"},
    {type:"HRV",selected:true,color:"#E3A69F",defaultColor:"#43464B"},
    {type:"Movement",selected:true,color:"#9C92B0",defaultColor:"#43464B"},
    {type:"Blood Pressure",selected:false,color:"#00A1E0",defaultColor:"#43464B"},
    {type:"Respiration",selected:false,color:"#00A1E0",defaultColor:"#43464B"},
    {type:"Pulse Wave Velocity",selected:false,color:"#00A1E0",defaultColor:"#43464B"},
    {type:"Activity",selected:false,color:"#00A1E0",defaultColor:"#43464B"},
    {type:"Oxygen",selected:true,color:"#00A1E0",defaultColor:"#43464B"}
    ],
    profilePicture:"",
    deviceInformation: {
        firmware:"unknown",
        hardware:"unknown",
        manufacturer:"NUMBERONE AI"
    },
    appVersion:"0.1.0-alpha05",
    selectedProvider:{},
    dataUploadCeased:false
}

export  const userDataReducer = (state = stateObject,action)=>{
    // console.log("userDataReducer: Selected Provider ",state.selectedProvider)
    switch(action.type){
        case type.SET_USER_PROFILE:
            const currentState = {
                userProfile: action.userProfile,
                userSettings:state.userSettings,
                profilePicture: state.profilePicture,
                deviceInformation:state.deviceInformation,
                appVersion:state.appVersion,
                selectedProvider:state.selectedProvider,
                dataUploadCeased:state.dataUploadCeased
            }
            state = currentState;
            break;
        case type.UPDATE_USER_SETTINGS:
            let newState = {};
            if(action.newUserSettings.length > 0){
                newState = {
                    userProfile: state.userProfile,
                    userSettings:action.newUserSettings,
                    profilePicture: state.profilePicture,
                    deviceInformation:state.deviceInformation,
                    appVersion:state.appVersion,
                    selectedProvider:state.selectedProvider,
                    dataUploadCeased:state.dataUploadCeased
                }
            }else{
                newState = {
                    userProfile: state.userProfile,
                    userSettings:state.userSettings,
                    profilePicture: state.profilePicture,
                    deviceInformation:state.deviceInformation,
                    appVersion:state.appVersion,
                    selectedProvider:state.selectedProvider,
                    dataUploadCeased:state.dataUploadCeased
                }  
            }
            
            state = newState;
            break;
        case type.PROFILE_PICTURE:
            const pictureState = {
                userProfile: state.userProfile,
                userSettings:state.userSettings,
                profilePicture:action.picture,
                deviceInformation:state.deviceInformation,
                appVersion:state.appVersion,
                selectedProvider:state.selectedProvider,
                dataUploadCeased:state.dataUploadCeased 
            }
           
            state = pictureState;
            break;
        case type.SET_DEVICE_INFORMATION:
                const deviceInfoState = {
                    userProfile: state.userProfile,
                    userSettings:state.userSettings,
                    profilePicture:state.profilePicture,
                    deviceInformation:action.deviceInformation,
                    appVersion:state.appVersion,
                    selectedProvider:state.selectedProvider,
                    dataUploadCeased:state.dataUploadCeased
                }
               
                state = deviceInfoState;
                break;
            case type.SET_SELECTED_PROVIDER:
                    const providerInfoState = {
                        userProfile: state.userProfile,
                        userSettings:state.userSettings,
                        profilePicture:state.profilePicture,
                        deviceInformation:state.deviceInformation,
                        appVersion:state.appVersion,
                        selectedProvider:action.provider,
                        dataUploadCeased:state.dataUploadCeased
                    }
                   
                    state = providerInfoState;
                    break;
                case type.DATA_UPLOAD_CEASED_DUE_INTERNET:
                        const data_upload_ceased_due_internet = {
                            userProfile: state.userProfile,
                            userSettings:state.userSettings,
                            profilePicture:state.profilePicture,
                            deviceInformation:state.deviceInformation,
                            appVersion:state.appVersion,
                            selectedProvider:state.selectedProvider,
                            dataUploadCeased:action.hasDataUploadCeased
                        }
                       
                        state = data_upload_ceased_due_internet;
                        break;
            
       
        default:
            return state;
    }
    
    return state;
}

const providerObject = {
    selectedProviderImg:"",
    acceptRequestEvent: new EventEmitter()

} 
export const providerReducer = (state = providerObject,action)=>{

    switch(action.type){
        case type.SET_SELECTED_PROVIDER_IMG:
                    const selectedProviderState = {
                        selectedProviderImg:action.providerIMG,
                        acceptRequestEvent:state.acceptRequestEvent
                    }
                     

                    state = selectedProviderState;
                    break;
        default:
            return state;
    }
    return state;
}
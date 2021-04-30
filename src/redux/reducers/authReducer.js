import * as authActionTypes from "../actions/AuthActions/type";


const stateObject = {
    auth_state:false,
    token:"",
    hasUpdatedUserCloudProfile:null
}

export  const authReducer = (state = stateObject,action)=>{

    switch(action.type){
        case authActionTypes.AUTH_STATE:
            const currentState = {
            auth_state:action.auth_state,
            token:action.token
            }
            
            //Save the session token locally using async storage first
            state = currentState;
            break;
        case authActionTypes.UPDATE_PROFILE_AFTER_REGISTRATION:
                            const updateProfileAfterRegistration = {
                                auth_state:state.auth_state,
                                token:state.token,
                                hasUpdatedUserCloudProfile:action.updatedProfileAfterRegistration
                            }
                            
                            //Save the session token locally using async storage first
                            state = updateProfileAfterRegistration;
                            break;
        default:
            return state;
    }

    return state;
}
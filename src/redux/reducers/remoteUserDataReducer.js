import * as type from '../actions/RemoteUserData/type'

const stateObject = {
  currentRemoteUser:{}

}

export  const remoteUserDataReducer = (state = stateObject,action)=>{
    switch(action.type){
        
        case type.REMOTE_USER_DATA:
            const currentState = {
                currentRemoteUser: action.remoteUserData,
            }
            //Save the session token locally using async storage first
            state = currentState;
            break;
        default:
            return state;
    }

    return state;
}
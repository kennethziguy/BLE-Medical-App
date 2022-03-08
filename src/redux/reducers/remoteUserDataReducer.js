import * as type from '../actions/RemoteUserData/type'

const stateObject = {
  currentRemoteUser:{},
  differentLiveView:false

}

export  const remoteUserDataReducer = (state = stateObject,action)=>{
    switch(action.type){
        
        case type.REMOTE_USER_DATA:
            const currentState = {
                currentRemoteUser: action.currentRemoteUser,
                differentLiveView:state.differentLiveView
            }
            //Save the session token locally using async storage first
            state = currentState;
            break;
        case type.PROVIDER_CHANGE_LIVEVIEW:
                const liveViewState = {
                    currentRemoteUser: state.currentRemoteUser,
                    differentLiveView:action.differentLiveView
                }
                //Save the session token locally using async storage first
                state = liveViewState;
                break;
        default:
            return state;
    }

    return state;
}
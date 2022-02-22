import * as signalComputationActionTypes from "../actions/SignalComputation/type";

const stateObject = {
    signalType:0,
    newECGRecording:false

}

export  const signalcomputationReducer = (state = stateObject,action)=>{

    switch(action.type){
        case signalComputationActionTypes.CHOOSE_SIGNAL_COMPUTATION:
            const currentState = {
                signalType:action.signalType,
                newECGRecording:state.newECGRecording

            }
            
            state = currentState;
            break;
        case signalComputationActionTypes.HAS_RECORDED_NEW_ECG_DATA:
                const updatedState = {
                    signalType:state.signalType,
                    newECGRecording:!state.newECGRecording

                }
                
                state = updatedState;
                break;
        default:
            return state;
    }

    return state;
}
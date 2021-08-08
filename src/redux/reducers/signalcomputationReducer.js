import * as signalComputationActionTypes from "../actions/SignalComputation/type";


const stateObject = {
    signalType:0,
}

export  const signalcomputationReducer = (state = stateObject,action)=>{

    switch(action.type){
        case signalComputationActionTypes.CHOOSE_SIGNAL_COMPUTATION:
            const currentState = {
                signalType:action.signalType,
            }
            
            state = currentState;
            break;
        default:
            return state;
    }

    return state;
}
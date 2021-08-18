import {store} from '../../index';
import * as actions from "./type";

export const chooseSignalComputation = (position = 0) => {
   
        store.dispatch({
            type: actions.CHOOSE_SIGNAL_COMPUTATION,
            signalType:position
        })
   

}

export const hasRecordedNewECGData = () => {
   
    store.dispatch({
        type: actions.HAS_RECORDED_NEW_ECG_DATA
    })


}



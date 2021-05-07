import {store} from '../../index';
import * as actions from "./type";

export const update_internet_state = (isConnected) => {
  
        store.dispatch({
            type: actions.UPDATE_INTERNET_STATE,
            hasInternet:isConnected
        })
    

}


import * as actions from './types';
import {store} from '../../index';

export const setUserConnectionIDSocket = (newConnectionID)=>{

    store.dispatch({
        type: actions.SET_USER_CONNECTION_ID_SOCKET,
        newConnectionID : newConnectionID
        
    }) 
}







